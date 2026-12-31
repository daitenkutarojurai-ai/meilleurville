/**
 * Standalone API Worker for the static-first deployment.
 *
 * Static pages live in Cloudflare Workers Static Assets (out/, served directly
 * by the edge). This Worker is only invoked for non-asset paths — the dynamic
 * API surface that used to be Next.js route handlers — plus the two cron
 * triggers. Auth is Worker-native magic-link (D1 + HS256 JWT in localStorage,
 * see lib/auth-*.ts) — no Supabase, no cookies here.
 *
 * Env vars (wrangler [vars] + secrets) are exposed to the shared lib code via
 * process.env (nodejs_compat populates it); the D1 binding is injected with
 * setDB(env.DB) at the top of every invocation.
 */
import { z } from "zod";
import { setDB, type D1Database } from "@/lib/db";
import { addComment, listComments, countComments } from "@/lib/comments-store";
import { addContactMessage, maybeForwardEmail } from "@/lib/contact-store";
import { addPageFeedback, maybeForwardFeedback } from "@/lib/feedback-store";
import { addCityRating, cityRatingSummary, allCityRatingSummaries, RATING_RELATIONS } from "@/lib/city-ratings-store";
import {
  addSubscriber,
  maybeSyncList,
  maybeSendWelcome,
  findByConfirmToken as findSubscriberByConfirmToken,
  confirmSubscriber,
  isPendingExpired as isSubscriberPendingExpired,
  purgePendingSubscribers,
} from "@/lib/newsletter-store";
import {
  addAlerte,
  findActiveByEmailAndCity,
  findAllByEmail,
  findByUnsubscribeToken,
  deactivateAlerte,
  findByConfirmToken as findAlerteByConfirmToken,
  confirmAlerte,
  isPendingExpired as isAlertePendingExpired,
  purgePendingAlertes,
} from "@/lib/alertes-store";
import { sendBrevoEmail } from "@/lib/brevo";
import { rateLimit, rateLimitD1, refundRateLimitD1, getClientIp } from "@/lib/rate-limit";
import { checkContent } from "@/lib/spam-filter";
import { CITIES_SEED } from "@/data/cities-seed";
import { FR_TO_EN_CITY_SUB, hreflangLanguagesEn } from "@/lib/i18n";
import { guideDuelSlug } from "@/lib/comparer-pairs";
import { isEnNoindexPath } from "@/lib/en-index-policy";
import { isFrNoindexPath } from "@/lib/fr-index-policy";
import {
  signSession,
  verifySession,
  generateLoginToken,
  hashToken,
} from "@/lib/auth-tokens";
import {
  findOrCreateUser,
  findUserById,
  createLoginToken,
  consumeLoginToken,
  markLogin,
  purgeStaleLoginTokens,
  setHandle,
  type User,
} from "@/lib/auth-store";
import { listFavorites, addFavorite, removeFavorite, mergeFavorites } from "@/lib/favorites-store";
import {
  listProjections,
  addProjection,
  removeProjection,
} from "@/lib/projections-store";
import {
  listUserContributions,
  countUserContributions,
  addUserComment,
} from "@/lib/contributions-store";
import { runCronNewsletter, runCronAlertes } from "./crons";
import {
  handleQuiz,
  handleCopilot,
  handleCitySummary,
  handleWidgetEmbed,
} from "./compute";

export interface Env {
  DB: D1Database;
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  [key: string]: unknown;
}

const json = (data: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(data), {
    ...init,
    headers: { "content-type": "application/json; charset=utf-8", ...(init?.headers ?? {}) },
  });

const html = (body: string, init?: ResponseInit) =>
  new Response(body, {
    ...init,
    headers: { "content-type": "text/html; charset=utf-8", ...(init?.headers ?? {}) },
  });

// Make wrangler vars/secrets visible to lib code that reads process.env.
function exposeEnv(env: Env): void {
  for (const [k, v] of Object.entries(env)) {
    if (typeof v === "string") {
      try {
        process.env[k] = v;
      } catch {
        /* process.env may be read-only in some runtimes — nodejs_compat is writable */
      }
    }
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY_MS = 24 * 60 * 60_000;

const BANNED_NAMES = new Set([
  "test", "tests", "testing", "user", "users", "utilisateur", "utilisateurs",
  "admin", "administrator", "administrateur", "moderator", "moderateur",
  "anonymous", "anonyme", "anon", "root", "guest", "invité", "invite",
  "bot", "robot", "ai", "ia", "null", "undefined", "none",
  "azerty", "qwerty", "asdf", "noname", "sansnom",
]);

const ContactSchema = z.object({
  topic: z.enum(["question", "red-flag", "evenement", "politique", "erreur", "ville", "presse", "suggestion", "autre"]),
  name: z.string().min(2).max(80).regex(/^[\p{L}0-9 .'_-]+$/u),
  email: z.string().email(),
  body: z.string().min(20).max(4000),
  locale: z.enum(["fr", "en"]).default("fr"),
  website: z.string().max(0).optional(),
});

const FeedbackSchema = z.object({
  path: z.string().min(1).max(300),
  sentiment: z.enum(["up", "down"]),
  comment: z.string().max(280).optional(),
  locale: z.enum(["fr", "en"]).default("fr"),
  website: z.string().max(0).optional(),
});

// Note rapide des habitants (lib/city-ratings-store.ts) : un tap, sans compte ni email.
const RatingSchema = z.object({
  city: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
  overall: z.number().int().min(1).max(5),
  relation: z.enum(RATING_RELATIONS),
  criteria: z
    .object({
      securite: z.number().int().min(1).max(5).optional(),
      transport: z.number().int().min(1).max(5).optional(),
      cout: z.number().int().min(1).max(5).optional(),
      ambiance: z.number().int().min(1).max(5).optional(),
    })
    .optional(),
  locale: z.enum(["fr", "en"]).default("fr"),
  website: z.string().max(200).optional(), // honeypot : rempli = réponse « ok » muette, rien d enregistré
  formStartedAt: z.number().int().optional(),
});
const CITY_SLUGS = new Set(CITIES_SEED.map((c) => c.slug));

const CommentSchema = z.object({
  topic: z.string().min(1).max(120).regex(/^[a-z0-9:_\-]+$/i),
  author: z.string().min(3).max(40).regex(/^[\p{L}0-9 .'_-]+$/u),
  email: z.string().min(5).max(120).regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/),
  body: z.string().min(8).max(2000),
  rating: z.number().int().min(1).max(5).optional(),
  categoryRatings: z.record(z.string().max(40), z.number().int().min(1).max(5)).optional(),
  type: z.enum(["comment", "question"]).optional().default("comment"),
  website: z.string().max(0).optional(),
  formStartedAt: z.number().int().optional(),
});

const NewsletterSchema = z.object({
  email: z.string().email().max(254),
  locale: z.enum(["fr", "en"]).default("fr"),
  website: z.string().optional(),
});

// ---- auth helpers ---------------------------------------------------------

const ORIGIN_BY_LOCALE = {
  fr: "https://www.mavilleideale.fr",
  en: "https://bestcitiesinfrance.com",
} as const;

function originFor(request: Request, fallbackLocale: string): string {
  const referer = request.headers.get("referer") ?? "";
  if (referer.includes("bestcitiesinfrance")) return ORIGIN_BY_LOCALE.en;
  if (referer.includes("mavilleideale")) return ORIGIN_BY_LOCALE.fr;
  return fallbackLocale === "en" ? ORIGIN_BY_LOCALE.en : ORIGIN_BY_LOCALE.fr;
}

/** Resolve the authenticated user from the Bearer JWT, or null. */
async function authedUser(request: Request): Promise<User | null> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;
  const header = request.headers.get("authorization") ?? "";
  const m = header.match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  const claims = await verifySession(m[1], secret);
  if (!claims) return null;
  return findUserById(claims.sub);
}

const PublicUser = (u: User) => ({ id: u.id, email: u.email, handle: u.handle });

// ---- auth handlers --------------------------------------------------------

async function handleAuthRequestLink(request: Request, fallbackLocale: string): Promise<Response> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return json({ error: "Auth non configurée." }, { status: 503 });

  const ip = getClientIp(request.headers);
  if (!rateLimit(`auth:req:m:${ip}`, 4, 60_000).allowed || !(await rateLimitD1(`auth:req:h:${ip}`, 15, 60 * 60_000)).allowed)
    return json({ error: "Trop de demandes de connexion. Réessayez plus tard." }, { status: 429 });

  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide." }, { status: 400 }); }
  const { email, website } = body as { email?: string; website?: string };
  if (website && website.length > 0) return json({ ok: true }); // honeypot
  if (!email || !EMAIL_RE.test(email) || email.length > 254)
    return json({ error: "Adresse email invalide." }, { status: 400 });

  // Per-email throttle so one address can't be link-bombed.
  if (!(await rateLimitD1(`auth:req:e:${email.toLowerCase()}`, 3, 10 * 60_000)).allowed)
    return json({ error: "Un lien a déjà été envoyé. Vérifiez vos emails." }, { status: 429 });

  const user = await findOrCreateUser(email);
  const token = generateLoginToken();
  await createLoginToken({ userId: user.id, tokenHash: await hashToken(token) });
  await purgeStaleLoginTokens();

  const origin = originFor(request, fallbackLocale);
  const locale: "fr" | "en" = origin === ORIGIN_BY_LOCALE.en ? "en" : "fr";
  const link = `${origin}/auth/callback?token=${token}`;
  const subject = locale === "fr" ? "Votre lien de connexion — MaVilleIdéale" : "Your sign-in link — Best Cities in France";
  const text = locale === "fr"
    ? `Bonjour,\n\nCliquez sur ce lien pour vous connecter à MaVilleIdéale :\n${link}\n\nCe lien expire dans 30 minutes et ne fonctionne qu'une fois. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.\n\n— L'équipe MaVilleIdéale`
    : `Hello,\n\nClick this link to sign in to Best Cities in France:\n${link}\n\nThe link expires in 30 minutes and works only once. If you didn't request it, ignore this email.\n\n— Best Cities in France`;
  const sent = await sendBrevoEmail({
    sender: { email: locale === "fr" ? "bonjour@mavilleideale.fr" : "hello@bestcitiesinfrance.com", name: locale === "fr" ? "MaVilleIdéale" : "Best Cities in France" },
    to: email, subject, text,
  });
  if (!sent) {
    await refundRateLimitD1(`auth:req:e:${email.toLowerCase()}`, 10 * 60_000);
    return emailFailed(locale);
  }

  return json({ ok: true });
}

async function handleAuthVerify(request: Request): Promise<Response> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return json({ error: "Auth non configurée." }, { status: 503 });

  const ip = getClientIp(request.headers);
  if (!rateLimit(`auth:vfy:${ip}`, 10, 60_000).allowed)
    return json({ error: "Trop de tentatives." }, { status: 429 });

  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide." }, { status: 400 }); }
  const { token } = body as { token?: string };
  if (!token || token.length < 16 || token.length > 200)
    return json({ error: "Lien invalide." }, { status: 400 });

  const userId = await consumeLoginToken(await hashToken(token));
  if (!userId) return json({ error: "Lien invalide ou expiré. Redemandez un lien de connexion." }, { status: 401 });

  const user = await findUserById(userId);
  if (!user) return json({ error: "Compte introuvable." }, { status: 401 });
  await markLogin(user.id);

  const jwt = await signSession({ sub: user.id, email: user.email }, secret);
  return json({ ok: true, token: jwt, user: PublicUser(user) });
}

async function handleAuthMe(request: Request): Promise<Response> {
  const user = await authedUser(request);
  if (!user) return json({ user: null });
  return json({ user: PublicUser(user) });
}

const HANDLE_RE = /^[\p{L}0-9 .'_-]{2,40}$/u;
async function handleAuthHandle(request: Request): Promise<Response> {
  const user = await authedUser(request);
  if (!user) return json({ error: "Non authentifié." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide." }, { status: 400 }); }
  const { handle } = body as { handle?: string };
  if (!handle || !HANDLE_RE.test(handle.trim()))
    return json({ error: "Pseudo invalide (2 à 40 caractères)." }, { status: 400 });
  await setHandle(user.id, handle.trim());
  return json({ ok: true, handle: handle.trim() });
}

// ---- account data handlers ------------------------------------------------

async function handleFavorites(request: Request): Promise<Response> {
  const user = await authedUser(request);
  if (!user) return json({ error: "Non authentifié." }, { status: 401 });
  const method = request.method;

  if (method === "GET") return json({ favorites: await listFavorites(user.id) });

  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide." }, { status: 400 }); }

  if (method === "POST") {
    const { slug, merge } = body as { slug?: string; merge?: string[] };
    if (Array.isArray(merge)) return json({ favorites: await mergeFavorites(user.id, merge) });
    if (!slug || !/^[a-z0-9-]{1,80}$/.test(slug)) return json({ error: "Ville invalide." }, { status: 400 });
    await addFavorite(user.id, slug);
    return json({ favorites: await listFavorites(user.id) });
  }
  if (method === "DELETE") {
    const { slug } = body as { slug?: string };
    if (!slug || !/^[a-z0-9-]{1,80}$/.test(slug)) return json({ error: "Ville invalide." }, { status: 400 });
    await removeFavorite(user.id, slug);
    return json({ favorites: await listFavorites(user.id) });
  }
  return json({ error: "Method not allowed" }, { status: 405 });
}

async function handleProjections(request: Request): Promise<Response> {
  const user = await authedUser(request);
  if (!user) return json({ error: "Non authentifié." }, { status: 401 });
  const method = request.method;

  if (method === "GET") return json({ projections: await listProjections(user.id) });

  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide." }, { status: 400 }); }

  if (method === "POST") {
    const { citySlug, cityName, label, payload } = body as {
      citySlug?: string; cityName?: string; label?: string; payload?: unknown;
    };
    if (!citySlug || !/^[a-z0-9-]{1,80}$/.test(citySlug)) return json({ error: "Ville invalide." }, { status: 400 });
    const serialized = JSON.stringify(payload ?? null);
    if (serialized.length > 20_000) return json({ error: "Projection trop volumineuse." }, { status: 413 });
    const proj = await addProjection({
      userId: user.id,
      citySlug,
      cityName: (cityName ?? citySlug).slice(0, 120),
      label: (label ?? "Projection").slice(0, 120),
      payload: payload ?? null,
    });
    return json({ ok: true, projection: proj }, { status: 201 });
  }
  if (method === "DELETE") {
    const { id } = body as { id?: string };
    if (!id) return json({ error: "id manquant." }, { status: 400 });
    await removeProjection(user.id, id);
    return json({ ok: true });
  }
  return json({ error: "Method not allowed" }, { status: 405 });
}

// Authenticated review/question submission — like /api/comments but identity-bound.
async function handleReviewsPost(request: Request): Promise<Response> {
  const user = await authedUser(request);
  if (!user) return json({ error: "Non authentifié." }, { status: 401 });

  const ip = getClientIp(request.headers);
  if (!rateLimit(`rev:m:${ip}`, 5, 60_000).allowed || !rateLimit(`rev:h:${user.id}`, 20, 60 * 60_000).allowed)
    return json({ error: "Trop de contributions. Réessayez plus tard." }, { status: 429 });

  let payload: unknown;
  try { payload = await request.json(); } catch { return json({ error: "JSON invalide." }, { status: 400 }); }
  const parsed = CommentSchema.safeParse(payload);
  if (!parsed.success) return json({ error: "Données invalides", issues: parsed.error.flatten().fieldErrors }, { status: 400 });

  const author = (user.handle ?? parsed.data.author).trim();
  const check = checkContent({ author, body: parsed.data.body });
  if (!check.ok) return json({ error: check.reason ?? "Contenu refusé" }, { status: 422 });

  let categoryRatings: Record<string, number> | undefined;
  if (parsed.data.categoryRatings) {
    const s: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed.data.categoryRatings))
      if (typeof v === "number" && v >= 1 && v <= 5 && /^[a-z0-9-]+$/i.test(k) && k.length <= 40) s[k] = Math.round(v);
    if (Object.keys(s).length > 0) categoryRatings = s;
  }

  const comment = await addUserComment({
    userId: user.id,
    topic: parsed.data.topic,
    author,
    body: parsed.data.body.trim(),
    rating: parsed.data.rating,
    categoryRatings,
    type: parsed.data.type,
  });
  return json({ ok: true, comment }, { status: 201 });
}

// Dashboard aggregate: everything /mes-villes needs in one authed round-trip.
async function handleAccount(request: Request): Promise<Response> {
  const user = await authedUser(request);
  if (!user) return json({ user: null }, { status: 401 });
  const [favorites, contributions, contributionCount, projections] = await Promise.all([
    listFavorites(user.id),
    listUserContributions(user.id),
    countUserContributions(user.id),
    listProjections(user.id),
  ]);
  const alertes = await findAllByEmail(user.email);
  return json({
    user: PublicUser(user),
    favorites,
    contributions,
    contributionCount,
    projections,
    alertes: alertes.map((a) => ({ citySlug: a.citySlug, cityName: a.cityName, types: a.types })),
  });
}

// ---- handlers -------------------------------------------------------------

async function handleCommentsGet(url: URL): Promise<Response> {
  const topic = url.searchParams.get("topic");
  if (!topic) return json({ error: "topic requis" }, { status: 400 });
  const [items, total] = await Promise.all([listComments(topic), countComments(topic)]);
  return json({ items, total });
}

async function handleCommentsPost(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  const minute = rateLimit(`cmt:m:${ip}`, 5, 60_000);
  if (!minute.allowed)
    return json({ error: `Trop de messages — réessayez dans ${minute.retryAfterSeconds}s.` }, { status: 429, headers: { "Retry-After": String(minute.retryAfterSeconds) } });
  const hour = rateLimit(`cmt:h:${ip}`, 30, 60 * 60_000);
  if (!hour.allowed)
    return json({ error: "Limite horaire atteinte. Revenez plus tard." }, { status: 429 });

  let payload: unknown;
  try { payload = await request.json(); } catch { return json({ error: "Body JSON invalide" }, { status: 400 }); }
  const parsed = CommentSchema.safeParse(payload);
  if (!parsed.success) return json({ error: "Données invalides", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  if (parsed.data.website && parsed.data.website.length > 0) return json({ ok: true, comment: null });
  if (parsed.data.formStartedAt && Date.now() - parsed.data.formStartedAt < 2_000)
    return json({ error: "Patientez quelques secondes avant de soumettre." }, { status: 429 });

  const authorClean = parsed.data.author.trim();
  const authorLc = authorClean.toLowerCase();
  if (BANNED_NAMES.has(authorLc) || /^(.)\1+$/.test(authorLc))
    return json({ error: "Merci d'utiliser un vrai prénom (pas \"test\", \"user\", etc.)" }, { status: 422 });

  const daily = await rateLimitD1(`cmt:d:${ip}:${parsed.data.topic}`, 1, DAY_MS);
  if (!daily.allowed) {
    const hours = Math.ceil(daily.retryAfterSeconds / 3600);
    return json({ error: `Vous avez déjà commenté cette page récemment. Réessayez dans ~${hours}h.` }, { status: 429 });
  }

  const check = checkContent({ author: authorClean, body: parsed.data.body });
  if (!check.ok) return json({ error: check.reason ?? "Contenu refusé" }, { status: 422 });

  let categoryRatings: Record<string, number> | undefined;
  if (parsed.data.categoryRatings) {
    const s: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed.data.categoryRatings))
      if (typeof v === "number" && v >= 1 && v <= 5 && /^[a-z0-9-]+$/i.test(k) && k.length <= 40) s[k] = Math.round(v);
    if (Object.keys(s).length > 0) categoryRatings = s;
  }

  const comment = await addComment({
    topic: parsed.data.topic,
    author: authorClean,
    body: parsed.data.body.trim(),
    rating: parsed.data.rating,
    categoryRatings,
    type: parsed.data.type,
  });
  return json({ ok: true, comment }, { status: 201 });
}

async function handleContact(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  const burst = rateLimit(`ctc:b:${ip}`, 3, 5 * 60_000);
  if (!burst.allowed) return json({ error: `Patientez ${burst.retryAfterSeconds}s avant un nouvel envoi.` }, { status: 429, headers: { "Retry-After": String(burst.retryAfterSeconds) } });
  const daily = rateLimit(`ctc:d:${ip}`, 10, 24 * 60 * 60_000);
  if (!daily.allowed) return json({ error: "Limite quotidienne atteinte." }, { status: 429 });

  let payload: unknown;
  try { payload = await request.json(); } catch { return json({ error: "Body JSON invalide" }, { status: 400 }); }
  const parsed = ContactSchema.safeParse(payload);
  if (!parsed.success) return json({ error: "Données invalides", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  if (parsed.data.website && parsed.data.website.length > 0) return json({ ok: true });

  const { topic, name, email, body, locale } = parsed.data;
  const stored = await addContactMessage({ topic, name, email, body, locale });
  const sent = await maybeForwardEmail(stored);
  return json({ ok: true, id: stored.id, emailDelivered: sent }, { status: 201 });
}

async function handleFeedback(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  if (!rateLimit(`fb:b:${ip}`, 6, 5 * 60_000).allowed) return json({ error: "Trop de votes — patientez un peu." }, { status: 429 });
  if (!rateLimit(`fb:d:${ip}`, 60, 24 * 60 * 60_000).allowed) return json({ error: "Limite quotidienne atteinte." }, { status: 429 });

  let payload: unknown;
  try { payload = await request.json(); } catch { return json({ error: "Body JSON invalide" }, { status: 400 }); }
  const parsed = FeedbackSchema.safeParse(payload);
  if (!parsed.success) return json({ error: "Données invalides", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  if (parsed.data.website && parsed.data.website.length > 0) return json({ ok: true }); // honeypot

  const { path, sentiment, comment, locale } = parsed.data;
  const stored = await addPageFeedback({ path, sentiment, comment, locale });
  const sent = process.env.FEEDBACK_EMAIL !== "off" ? await maybeForwardFeedback(stored) : false;
  return json({ ok: true, id: stored.id, emailDelivered: sent }, { status: 201 });
}

async function handleRatingPost(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  if (!rateLimit(`rt:b:${ip}`, 8, 5 * 60_000).allowed) return json({ error: "Trop de notes d'un coup — patientez un peu." }, { status: 429 });

  let payload: unknown;
  try { payload = await request.json(); } catch { return json({ error: "Body JSON invalide" }, { status: 400 }); }
  const parsed = RatingSchema.safeParse(payload);
  if (!parsed.success) return json({ error: "Données invalides", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  const { city, overall, relation, criteria, locale, website, formStartedAt } = parsed.data;
  if (website && website.length > 0) return json({ ok: true }); // honeypot
  if (!CITY_SLUGS.has(city)) return json({ error: "Ville inconnue" }, { status: 404 });
  if (formStartedAt && Date.now() - formStartedAt < 1_500) return json({ error: "Patientez une seconde avant d'envoyer." }, { status: 429 });

  // Une note par ville et par IP sur 30 jours, 25 villes par IP et par jour (D1, partagé entre colos).
  const perCity = await rateLimitD1(`rt:c:${ip}:${city}`, 1, 30 * DAY_MS);
  if (!perCity.allowed) return json({ error: "Vous avez déjà noté cette ville ce mois-ci. Merci !", already: true }, { status: 429 });
  const perDay = await rateLimitD1(`rt:d:${ip}`, 25, DAY_MS);
  if (!perDay.allowed) return json({ error: "Limite quotidienne atteinte." }, { status: 429 });

  const stored = await addCityRating({ city, overall, relation, criteria, locale });
  const summary = await cityRatingSummary(city);
  return json({ ok: true, id: stored.id, summary }, { status: 201 });
}

async function handleRatingGet(url: URL): Promise<Response> {
  const city = url.searchParams.get("city") ?? "";
  if (!CITY_SLUGS.has(city)) return json({ error: "Ville inconnue" }, { status: 404 });
  const summary = await cityRatingSummary(city);
  return json(summary, { headers: { "cache-control": "public, max-age=60" } });
}

async function handleRatingSummary(): Promise<Response> {
  const cities = await allCityRatingSummaries();
  return json({ cities, total: cities.reduce((s, c) => s + c.n, 0) }, { headers: { "cache-control": "public, max-age=300" } });
}

/** Nothing left Brevo: say so instead of « vérifiez votre boîte mail ». */
const emailFailed = (locale: "fr" | "en") =>
  json(
    {
      error: locale === "fr"
        ? "L'email n'a pas pu être envoyé. Réessayez dans quelques minutes."
        : "We couldn't send the email. Please try again in a few minutes.",
    },
    { status: 503 },
  );

async function handleNewsletter(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  const burst = rateLimit(`nl:${ip}`, 5, 10 * 60_000);
  if (!burst.allowed) return json({ error: "Trop de tentatives. Réessayez plus tard." }, { status: 429, headers: { "Retry-After": String(burst.retryAfterSeconds) } });

  let payload: unknown;
  try { payload = await request.json(); } catch { return json({ error: "Body JSON invalide" }, { status: 400 }); }
  const parsed = NewsletterSchema.safeParse(payload);
  if (!parsed.success) return json({ error: "Email invalide" }, { status: 400 });
  if (parsed.data.website && parsed.data.website.length > 0) return json({ success: true });
  if (!(await rateLimitD1(`nl:d:${ip}`, 20, DAY_MS)).allowed)
    return json({ error: "Limite quotidienne atteinte." }, { status: 429 });

  const email = parsed.data.email;
  // Per-target cap: each subscribe sends a confirmation email to the address.
  // Silent ok when capped — enumeration-safe, no oracle for "is X subscribed".
  if (!(await rateLimitD1(`nl:e:${email.toLowerCase()}`, 3, DAY_MS)).allowed)
    return json({ success: true }, { status: 201 });

  await purgePendingSubscribers();
  const { subscriber, alreadySubscribed } = await addSubscriber({ email, locale: parsed.data.locale });
  // Double opt-in: pending row only — Brevo sync + welcome happen on confirm.
  // Already-confirmed addresses get NO email (re-subscribe is not a mail vector).
  if (!alreadySubscribed && !(await sendNewsletterConfirmEmail(subscriber.email, parsed.data.locale, subscriber.confirmToken!))) {
    await refundRateLimitD1(`nl:e:${email.toLowerCase()}`, DAY_MS);
    return emailFailed(parsed.data.locale);
  }
  return json({ success: true, alreadySubscribed }, { status: 201 });
}

async function sendNewsletterConfirmEmail(email: string, locale: "fr" | "en", token: string, vacances = false): Promise<boolean> {
  const origin = ORIGIN_BY_LOCALE[locale];
  const link = `${origin}/api/newsletter/confirm?token=${token}`;
  const subject = locale === "fr"
    ? "Confirmez votre inscription — MaVilleIdéale"
    : "Confirm your subscription — Best Cities in France";
  const what = vacances ? "nos conseils vacances et la lettre MaVilleIdéale" : "la lettre du dimanche";
  const text = locale === "fr"
    ? `Bonjour,\n\nPour confirmer votre inscription à ${what}, cliquez sur ce lien :\n${link}\n\nCe lien expire dans 7 jours. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email — vous ne recevrez rien.\n\n— L'équipe MaVilleIdéale`
    : `Hello,\n\nTo confirm your subscription to the Best Cities in France newsletter, click this link:\n${link}\n\nThe link expires in 7 days. If you didn't request this, ignore this email — you won't receive anything.\n\n— Best Cities in France`;
  return sendBrevoEmail({
    sender: { email: locale === "fr" ? "bonjour@mavilleideale.fr" : "hello@bestcitiesinfrance.com", name: locale === "fr" ? "MaVilleIdéale" : "Best Cities in France" },
    to: email, subject, text,
  });
}

async function handleVacancesNewsletter(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  if (!rateLimit(`vacances-nl:${ip}`, 5, 60_000).allowed) return json({ error: "Trop de requêtes." }, { status: 429 });
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide." }, { status: 400 }); }
  const { email } = body as { email?: string };
  if (!email || !EMAIL_RE.test(email)) return json({ error: "Adresse email invalide." }, { status: 400 });
  // Per-target cap: each subscribe sends a confirmation email to the address.
  if (!(await rateLimitD1(`vnl:e:${email.toLowerCase()}`, 3, DAY_MS)).allowed)
    return json({ ok: true });

  // Same pending pipeline as /api/newsletter; listId 4 (Brevo vacances list)
  // is pinned on the row and honoured by maybeSyncList on confirm.
  await purgePendingSubscribers();
  const { subscriber, alreadySubscribed } = await addSubscriber({ email, locale: "fr", listId: 4 });
  if (!alreadySubscribed && !(await sendNewsletterConfirmEmail(subscriber.email, "fr", subscriber.confirmToken!, true))) {
    await refundRateLimitD1(`vnl:e:${email.toLowerCase()}`, DAY_MS);
    return emailFailed("fr");
  }
  return json({ ok: true });
}

async function handleNewsletterConfirm(url: URL): Promise<Response> {
  const token = url.searchParams.get("token");
  const invalid = html(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Lien invalide</title></head><body><p>Lien de confirmation invalide ou expiré. / Invalid or expired confirmation link.</p></body></html>`, { status: 400 });
  if (!token || token.length < 16 || token.length > 200) return invalid;

  const sub = await findSubscriberByConfirmToken(token);
  if (!sub) return invalid;
  const origin = ORIGIN_BY_LOCALE[sub.locale];
  if (sub.confirmedAt) {
    return html(sub.locale === "fr"
      ? `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Déjà confirmé</title></head><body><p>Votre inscription est déjà confirmée.</p><p><a href="${origin}">Retour à l'accueil</a></p></body></html>`
      : `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Already confirmed</title></head><body><p>Your subscription is already confirmed.</p><p><a href="${origin}">Back to the homepage</a></p></body></html>`);
  }
  if (isSubscriberPendingExpired(sub)) return invalid;

  const confirmed = await confirmSubscriber(token);
  if (!confirmed) return invalid;
  await maybeSyncList(confirmed);
  // The vacances funnel never had a welcome email — only locale-list subscribers get one.
  if (confirmed.listId === undefined) await maybeSendWelcome(confirmed);

  return html(confirmed.locale === "fr"
    ? `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="5;url=${origin}"><title>Inscription confirmée</title></head><body><p>Votre inscription est <strong>confirmée</strong>. À dimanche !</p><p>Redirection dans 5 secondes...</p><p><a href="${origin}">Retour à l'accueil</a></p></body></html>`
    : `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="5;url=${origin}"><title>Subscription confirmed</title></head><body><p>Your subscription is <strong>confirmed</strong>. See you Sunday!</p><p>Redirecting in 5 seconds...</p><p><a href="${origin}">Back to the homepage</a></p></body></html>`);
}

async function handleAlertesSubscribe(request: Request): Promise<Response> {
  const ip = getClientIp(request.headers);
  if (!rateLimit(`alerte:${ip}`, 5, 60_000).allowed) return json({ error: "Trop de requêtes, réessayez dans une minute." }, { status: 429 });

  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "JSON invalide." }, { status: 400 }); }
  const { email, citySlug, types, scoreThreshold, locale: asked } = body as { email?: string; citySlug?: string; types?: string[]; scoreThreshold?: number; locale?: string };
  if (!email || !EMAIL_RE.test(email)) return json({ error: "Adresse email invalide." }, { status: 400 });
  // Per-target cap — each subscribe sends a confirmation email to the address.
  if (!(await rateLimitD1(`al:e:${email.toLowerCase()}`, 4, DAY_MS)).allowed)
    return json({ error: "Trop de demandes pour cette adresse. Réessayez demain." }, { status: 429 });
  if (!citySlug) return json({ error: "Ville manquante." }, { status: 400 });
  const city = CITIES_SEED.find((c) => c.slug === citySlug);
  if (!city) return json({ error: "Ville introuvable." }, { status: 400 });

  const watchTypes = (types ?? ["score", "comments"]).filter((t): t is "score" | "comments" => t === "score" || t === "comments");
  if (watchTypes.length === 0) return json({ error: "Sélectionnez au moins un type d'alerte." }, { status: 400 });

  const comments = await listComments(`city:${citySlug}`);
  const referer = request.headers.get("referer") ?? "";
  // The form says which language it is in; the referer is only a fallback.
  const locale: "fr" | "en" =
    asked === "fr" || asked === "en" ? asked : referer.includes("bestcitiesinfrance") ? "en" : "fr";
  const baseUrl = locale === "fr" ? "https://www.mavilleideale.fr" : "https://bestcitiesinfrance.com";
  const sender = { email: locale === "fr" ? "bonjour@mavilleideale.fr" : "hello@bestcitiesinfrance.com", name: locale === "fr" ? "MaVilleIdéale" : "Best Cities in France" };

  await purgePendingAlertes();

  // Fast path: a Bearer JWT whose email matches already proved ownership via
  // magic link — skip double opt-in, activate immediately.
  const user = await authedUser(request);
  if (user && user.email.toLowerCase() === email.toLowerCase()) {
    const existing = await findActiveByEmailAndCity(email, citySlug);
    const alerte = await addAlerte({
      email, citySlug, cityName: city.name, types: watchTypes,
      scoreThreshold: scoreThreshold ?? undefined,
      currentScore: city.scores.global, currentCommentCount: comments.length, locale,
      confirmed: true,
    });
    const subject = locale === "fr" ? `Alerte activée pour ${city.name} — MaVilleIdéale` : `Alert set up for ${city.name} — Best Cities in France`;
    const unsubUrl = `${baseUrl}/api/alertes/unsubscribe?token=${alerte.unsubscribeToken}`;
    const text = locale === "fr"
      ? `Bonjour,\n\nVotre alerte pour ${city.name} est activée.\n\nVous serez notifié·e quand :\n${watchTypes.includes("score") ? `- Le score de ${city.name} change${scoreThreshold ? ` et atteint ${scoreThreshold}/10` : ""}\n` : ""}${watchTypes.includes("comments") ? `- De nouveaux commentaires sont postés sur ${city.name}\n` : ""}\nPour vous désabonner : ${unsubUrl}\n\n— L'équipe MaVilleIdéale`
      : `Hello,\n\nYour alert for ${city.name} is now active.\n\nYou'll be notified when:\n${watchTypes.includes("score") ? `- ${city.name}'s score changes${scoreThreshold ? ` and reaches ${scoreThreshold}/10` : ""}\n` : ""}${watchTypes.includes("comments") ? `- New comments are posted about ${city.name}\n` : ""}\nTo unsubscribe: ${unsubUrl}\n\n— Best Cities in France`;
    // The alert is active whether or not this courtesy email leaves.
    const sent = await sendBrevoEmail({ sender, to: email, subject, text });
    return json({
      ok: true, updated: !!existing,
      message: locale === "fr"
        ? (existing ? `Alerte mise à jour pour ${city.name}.` : `Alerte activée pour ${city.name}.${sent ? " Un email de confirmation vous a été envoyé." : ""}`)
        : (existing ? `Alert updated for ${city.name}.` : `Alert activated for ${city.name}.${sent ? " A confirmation email is on its way." : ""}`),
    });
  }

  // Double opt-in path. Same generic response whether the address is new,
  // pending or already subscribed — enumeration-safe.
  const okResponse = json({
    ok: true,
    message: locale === "fr"
      ? `Vérifiez votre boîte mail : un lien de confirmation pour ${city.name} vient de vous être envoyé.`
      : `Check your inbox: a confirmation link for ${city.name} has just been sent.`,
  });

  // Already active = ownership already proven once. No update, no email:
  // an unauthenticated request must not be able to alter someone's alerte
  // or trigger mail to an arbitrary confirmed address.
  const existingActive = await findActiveByEmailAndCity(email, citySlug);
  if (existingActive) return okResponse;

  const alerte = await addAlerte({
    email, citySlug, cityName: city.name, types: watchTypes,
    scoreThreshold: scoreThreshold ?? undefined,
    currentScore: city.scores.global, currentCommentCount: comments.length, locale,
    confirmed: false,
  });

  const confirmUrl = `${baseUrl}/api/alertes/confirm?token=${alerte.confirmToken}`;
  const subject = locale === "fr" ? `Confirmez votre alerte pour ${city.name} — MaVilleIdéale` : `Confirm your alert for ${city.name} — Best Cities in France`;
  const text = locale === "fr"
    ? `Bonjour,\n\nPour activer votre alerte pour ${city.name}, cliquez sur ce lien :\n${confirmUrl}\n\nVous serez ensuite notifié·e quand :\n${watchTypes.includes("score") ? `- Le score de ${city.name} change${scoreThreshold ? ` et atteint ${scoreThreshold}/10` : ""}\n` : ""}${watchTypes.includes("comments") ? `- De nouveaux commentaires sont postés sur ${city.name}\n` : ""}\nCe lien expire dans 7 jours. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email — l'alerte ne sera jamais activée.\n\n— L'équipe MaVilleIdéale`
    : `Hello,\n\nTo activate your alert for ${city.name}, click this link:\n${confirmUrl}\n\nYou'll then be notified when:\n${watchTypes.includes("score") ? `- ${city.name}'s score changes${scoreThreshold ? ` and reaches ${scoreThreshold}/10` : ""}\n` : ""}${watchTypes.includes("comments") ? `- New comments are posted about ${city.name}\n` : ""}\nThe link expires in 7 days. If you didn't request this, ignore this email — the alert will never be activated.\n\n— Best Cities in France`;
  if (!(await sendBrevoEmail({ sender, to: email, subject, text }))) {
    await refundRateLimitD1(`al:e:${email.toLowerCase()}`, DAY_MS);
    return emailFailed(locale);
  }

  return okResponse;
}

async function handleAlertesConfirm(url: URL): Promise<Response> {
  const token = url.searchParams.get("token");
  const invalid = html(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Lien invalide</title></head><body><p>Lien de confirmation invalide ou expiré. / Invalid or expired confirmation link.</p></body></html>`, { status: 400 });
  if (!token || token.length < 16 || token.length > 200) return invalid;

  const alerte = await findAlerteByConfirmToken(token);
  if (!alerte) return invalid;
  const origin = alerte.locale === "fr" ? "https://www.mavilleideale.fr" : "https://bestcitiesinfrance.com";
  const cityPath = alerte.locale === "fr" ? `/villes/${alerte.citySlug}` : `/cities/${alerte.citySlug}`;
  if (alerte.confirmedAt) {
    return html(alerte.locale === "fr"
      ? `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Déjà confirmée</title></head><body><p>Votre alerte pour <strong>${alerte.cityName}</strong> est déjà active.</p><p><a href="${origin}${cityPath}">Retour à la fiche de ${alerte.cityName}</a></p></body></html>`
      : `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Already confirmed</title></head><body><p>Your alert for <strong>${alerte.cityName}</strong> is already active.</p><p><a href="${origin}${cityPath}">Back to ${alerte.cityName}'s profile</a></p></body></html>`);
  }
  if (isAlertePendingExpired(alerte)) return invalid;

  const confirmed = await confirmAlerte(token);
  if (!confirmed) return invalid;

  return html(confirmed.locale === "fr"
    ? `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="5;url=${origin}${cityPath}"><title>Alerte activée</title></head><body><p>Votre alerte pour <strong>${confirmed.cityName}</strong> est <strong>activée</strong>.</p><p>Redirection dans 5 secondes...</p><p><a href="${origin}${cityPath}">Retour à la fiche de ${confirmed.cityName}</a></p></body></html>`
    : `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="5;url=${origin}${cityPath}"><title>Alert activated</title></head><body><p>Your alert for <strong>${confirmed.cityName}</strong> is now <strong>active</strong>.</p><p>Redirecting in 5 seconds...</p><p><a href="${origin}${cityPath}">Back to ${confirmed.cityName}'s profile</a></p></body></html>`);
}

async function handleAlertesUnsubscribe(url: URL): Promise<Response> {
  const token = url.searchParams.get("token");
  if (!token) return html(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Lien invalide</title></head><body><p>Lien de désabonnement invalide ou expiré. / Invalid or expired unsubscribe link.</p></body></html>`, { status: 400 });
  const alerte = await findByUnsubscribeToken(token);
  if (!alerte || !alerte.active)
    return html(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Déjà désabonné</title></head><body><p>Cette alerte est déjà désactivée ou le lien est invalide. / This alert is already off, or the link is invalid.</p></body></html>`);
  await deactivateAlerte(token);
  const cityPath = alerte.locale === "fr" ? `/villes/${alerte.citySlug}` : `/cities/${alerte.citySlug}`;
  const origin = alerte.locale === "fr" ? "https://www.mavilleideale.fr" : "https://bestcitiesinfrance.com";
  if (alerte.locale === "en")
    return html(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="4;url=${origin}${cityPath}"><title>Unsubscribed</title></head><body><p>You will no longer receive alerts for <strong>${alerte.cityName}</strong>.</p><p>Redirecting in 4 seconds...</p><p><a href="${origin}${cityPath}">Back to ${alerte.cityName}'s profile</a></p></body></html>`);
  return html(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="4;url=${origin}${cityPath}"><title>Désabonné</title></head><body><p>Vous avez été désabonné·e des alertes pour <strong>${alerte.cityName}</strong>.</p><p>Redirection dans 4 secondes...</p><p><a href="${origin}${cityPath}">Retour à la fiche de ${alerte.cityName}</a></p></body></html>`);
}

// Authenticated: returns the JWT owner's alertes. Tokens are included — they
// are the owner's own. Never expose this by bare email: anyone knowing an
// address could enumerate subscriptions and steal unsubscribe tokens.
async function handleAlertesList(request: Request): Promise<Response> {
  const user = await authedUser(request);
  if (!user) return json({ error: "Non authentifié." }, { status: 401 });
  const alertes = await findAllByEmail(user.email);
  return json({
    alertes: alertes.map((a) => ({
      id: a.id, citySlug: a.citySlug, cityName: a.cityName, types: a.types,
      scoreThreshold: a.scoreThreshold, subscribedAt: a.subscribedAt, unsubscribeToken: a.unsubscribeToken,
    })),
  });
}

function handleCitiesSearch(request: Request, url: URL): Response {
  const ip = getClientIp(request.headers);
  const throttle = rateLimit(`search:${ip}`, 30, 60_000);
  if (!throttle.allowed)
    return json({ error: "Trop de requêtes." }, { status: 429, headers: { "Retry-After": String(throttle.retryAfterSeconds) } });

  const q = url.searchParams.get("q")?.toLowerCase().trim() ?? "";
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "8"), 20);
  if (q.length < 1) return json({ results: [] });
  const results = CITIES_SEED.filter(
    (c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.department.toLowerCase().includes(q) || c.slug.includes(q),
  )
    .sort((a, b) => {
      const aStart = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStart = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStart !== bStart) return aStart - bStart;
      return b.scores.global - a.scores.global;
    })
    .slice(0, limit)
    .map((c) => ({ slug: c.slug, name: c.name, region: c.region, department: c.department, population: c.population, score: c.scores.global }));
  return json({ results }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}

// ---- FR paths served on the EN domain --------------------------------------

const EN_ORIGIN = "https://bestcitiesinfrance.com";
const FR_ORIGIN = "https://www.mavilleideale.fr";

/**
 * Segments de tête FR → leur équivalent EN.
 *
 * Uniquement ceux dont le nom FR **diffère** du nom EN : ce sont les seuls
 * qu'on peut reconnaître comme « chemin FR » sans ambiguïté. `guides`,
 * `regions`, `tags`, `red-flags`, `compare-regions` portent le même segment de
 * tête des deux côtés — un slug FR y est indiscernable d'un slug EN sans
 * charger les deux corpus dans le Worker, et une redirection à tort casserait
 * une vraie page EN. Ceux-là restent servis (ou 404) tels quels.
 */
const FR_HEAD_TO_EN: Record<string, string> = {
  villes: "cities",
  comparer: "compare",
  "comparer-departements": "compare-departments",
  classements: "rankings",
  departements: "departments",
  depuis: "weekend-getaways",
  vacances: "vacations",
};

/**
 * Têtes dont le slug de 2ᵉ niveau est **identique** des deux côtés, donc
 * traduisibles en confiance : slugs de ville (`cities/lyon`), paires
 * `a-vs-b`, slugs de classement (`rankings/securite`), codes de département.
 * Tout ce qui va plus profond, ou dont la tête n'est pas ici (`vacances`, dont
 * les sous-segments FR `profil`/`mois`/`activite` n'existent pas en EN), part
 * vers le site FR : la page y existe, alors qu'une URL EN devinée serait un
 * 301 vers un 404.
 */
const FR_HEAD_SLUG_SHARED = new Set([
  "villes",
  "comparer",
  "comparer-departements", // paires bâties avec le même deptToSlug des deux côtés
  "classements",
  "departements",
  "depuis",
]);

/**
 * Traduit un chemin FR reçu sur le domaine EN, ou null si ce n'est pas un
 * chemin FR connu (auquel cas on laisse l'asset server répondre normalement —
 * ce chemin est peut-être une vraie route EN).
 *
 * Deux niveaux de repli, jamais d'URL devinée :
 *  - tête FR + sous-segment ville connu → l'URL EN exacte ;
 *  - tête FR sans équivalent sûr → la page FR, qui elle existe.
 * Un 301 vers un 404 coûterait plus cher que le 404 qu'on remplace.
 */
function frPathToEn(pathname: string): string | null {
  const parts = pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  if (parts.length === 0) return null;
  const head = parts[0];
  const enHead = FR_HEAD_TO_EN[head];
  if (!enHead) return null;

  // /villes/[slug]/[sous-page] → /cities/[slug]/[sub-page]
  if (head === "villes" && parts.length === 3) {
    const enSub = FR_TO_EN_CITY_SUB[parts[2]];
    return enSub
      ? `${EN_ORIGIN}/cities/${parts[1]}/${enSub}`
      : `${FR_ORIGIN}${pathname}`;
  }
  // /comparer/<paire>/synthese → /compare/<paire>/synthesis. La jumelle EN
  // (livrée 05/08) est générée sur exactement le même jeu de paires que la FR,
  // donc une URL FR indexée a forcément sa page en face — pas d'URL devinée.
  if (head === "comparer" && parts.length === 3 && parts[2] === "synthese") {
    return `${EN_ORIGIN}/compare/${parts[1]}/synthesis`;
  }
  // /departements/<dept>/{fiscalite,synthese} → /departments/<dept>/{tax,synthesis}.
  // Jumelles livrées 06/08, générées depuis le même `getAllDepartments()` et le
  // même `deptToSlug` : le slug de département est identique des deux côtés,
  // donc la cible existe forcément — aucune URL devinée.
  if (head === "departements" && parts.length === 3) {
    const enSub = parts[2] === "fiscalite" ? "tax" : parts[2] === "synthese" ? "synthesis" : null;
    if (enSub) return `${EN_ORIGIN}/departments/${parts[1]}/${enSub}`;
  }
  if (parts.length === 1) return `${EN_ORIGIN}/${enHead}`;
  if (parts.length === 2 && FR_HEAD_SLUG_SHARED.has(head)) {
    return `${EN_ORIGIN}/${enHead}/${parts[1]}`;
  }
  return `${FR_ORIGIN}${pathname}`;
}

/**
 * Guides EN retirés lors des dédoublonnages du 2026-06-04 → leur canonique.
 *
 * Ces 301 existaient déjà dans `public/_redirects`, et **ne pouvaient pas
 * partir sur le domaine anglais** (trouvé à l'audit du 2026-08-23). Sur
 * bestcitiesinfrance.com le Worker réécrit `/guides/<slug>` en
 * `/en/guides/<slug>` *avant* de passer la main aux assets statiques : la règle
 * `_redirects`, écrite sur `/guides/<slug>`, ne rencontre jamais ce chemin. Les
 * URL visées étaient pourtant des URL **anglaises**, indexées sur le domaine
 * anglais — elles y répondaient donc 404, c'est-à-dire exactement ce que ces
 * redirections devaient éviter. (Côté FR, la même règle part mais vers un slug
 * anglais absent du corpus français : un 301 vers un 404.)
 *
 * On les traite donc ici, sur le domaine EN, vers l'URL propre — pas vers
 * `/en/guides/…`, qui est l'arbre d'assets interne et n'a pas à être exposé.
 * Toutes les sources listées sont des slugs supprimés : aucune ne sert
 * aujourd'hui une page, donc la règle ne peut pas masquer un contenu vivant.
 * En ajouter une = ajouter la ligne ici **et** dans `public/_redirects`.
 */
const RETIRED_EN_GUIDES: Record<string, string> = {
  "france-healthcare-how-it-works-for-expats-2026": "france-healthcare-guide-expats-2026",
  "france-healthcare-system-expat-guide-2026": "france-healthcare-guide-expats-2026",
  "french-healthcare-system-guide-expat-2026": "france-healthcare-guide-expats-2026",
  "healthcare-france-expats-practical-guide-2026": "france-healthcare-guide-expats-2026",
  "healthcare-in-france-newcomers-2026": "france-healthcare-guide-expats-2026",
  "france-banking-for-expats-guide-2026": "france-banking-guide-expats-2026",
  "french-driving-licence-guide-2026": "france-driving-licence-guide-expats-2026",
  "paying-taxes-in-france-expat-guide-2026": "french-income-tax-expats-2026",
  "france-social-security-expat-guide-2026": "french-social-security-expats-guide-2026",
  "best-french-cities-families-2026": "best-french-cities-for-families-2026",
  "best-french-cities-remote-work-2026": "best-french-cities-remote-workers-2026",
  "digital-nomads-best-cities-france-2026": "france-for-digital-nomads-2026",
  "best-french-cities-digital-nomads-updated-2026": "france-for-digital-nomads-2026",
  "moving-to-france-with-pets-2026": "moving-pets-to-france-complete-guide-2026",
  "french-property-purchase-guide-for-expats-2026": "buying-property-in-france-expat-guide-2026",
};

/**
 * `/compare/b-vs-a` quand seule `/compare/a-vs-b` existe (idem `/comparer/` en FR).
 *
 * Les paires sont générées dans un seul ordre, mais on les cherche dans les deux :
 * « grenoble vs lyon » et « lyon vs grenoble », « courbevoie nanterre » et
 * « nanterre courbevoie » figurent côte à côte dans la Search Console EN
 * (export du 2026-11-25), et l'URL inversée répondait 404. Le chemin rendu ici
 * n'est qu'un candidat : l'appelant ne redirige que si l'asset existe, jamais
 * de 301 vers un 404. Paires seulement : un trio n'a pas d'ordre « inverse ».
 */
function reversedPairPath(path: string, head: "compare" | "comparer"): string | null {
  const m = path.match(/^\/(compare|comparer)\/([a-z0-9-]+)(?:\/(synthesis|synthese))?$/);
  if (!m || m[1] !== head) return null;
  const halves = m[2].split("-vs-");
  if (halves.length !== 2 || !halves[0] || !halves[1]) return null;
  return `/${head}/${halves[1]}-vs-${halves[0]}${m[3] ? `/${m[3]}` : ""}`;
}

/**
 * Chemin EN reçu sur le domaine FR → le chemin de sa jumelle FR, ou null.
 *
 * La Search Console FR liste en 404 des `/cities/<ville>/…`,
 * `/household-cost/<ville>` et `/compare/<paire>` (2026-12-22). La traduction
 * vient des tables de `lib/i18n.ts` (`hreflangLanguagesEn`), jamais d'un slug
 * deviné. Le résultat n'est qu'un candidat : l'appelant vérifie que la page
 * existe avant de rediriger.
 */
function enPathToFr(path: string): string | null {
  const parts = path.split("/").filter(Boolean);
  const [head, slug, sub] = parts;
  if (head === "household-cost" && parts.length <= 2) return slug ? `/cout-menage/${slug}` : "/cout-menage";
  // Seule sous-page EN sans jumelle propre : sa version FR est la fiche ville.
  if (head === "cities" && parts.length === 3 && sub === "overview") return `/villes/${slug}`;
  if (head === "compare" && parts.length === 3) return sub === "synthesis" ? `/comparer/${slug}/synthese` : null;
  const fr = hreflangLanguagesEn(path)?.fr;
  if (!fr) return null;
  const target = new URL(fr).pathname;
  return target === path ? null : target; // `/regions/x`, `/quiz` : même chemin des deux côtés
}

/**
 * Où envoyer un chemin qui n'a pas de page sur le domaine FR : candidats dans
 * l'ordre, tous à vérifier contre les assets. Aucun candidat = vrai 404.
 */
export function frRedirectCandidates(path: string): string[] {
  const twin = enPathToFr(path);
  const base = twin ?? path;
  const out = twin ? [twin] : [];
  const reversed = reversedPairPath(base, "comparer");
  if (reversed) out.push(reversed);
  const pair = base.match(/^\/comparer\/([a-z0-9-]+?)-vs-([a-z0-9-]+)$/);
  const guide = pair ? guideDuelSlug(pair[1], pair[2]) : null;
  if (guide) out.push(`/guides/${guide}`);
  return out;
}

/**
 * `/guides/<slug>/opengraph-image` → `/guides/<slug>`, ou null.
 *
 * Ces images par guide ont disparu avec l'export statique, mais le JSON-LD des
 * guides les a annoncées jusqu'au 2026-12-22 : les deux tiers des 404 de la
 * Search Console. Si le guide existe, on répond par l'image du site, celle que
 * sa carte sociale déclare.
 */
function guideOfRetiredOgImage(path: string): string | null {
  return path.match(/^(\/guides\/[a-z0-9-]+)\/opengraph-image$/)?.[1] ?? null;
}

/** `/guides/<slug retiré>` sur le domaine EN → l'URL EN canonique, ou null. */
function retiredEnGuideTarget(pathname: string): string | null {
  const parts = pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  if (parts.length !== 2 || parts[0] !== "guides") return null;
  const target = RETIRED_EN_GUIDES[parts[1]];
  return target ? `${EN_ORIGIN}/guides/${target}` : null;
}

// ---- entrypoint -----------------------------------------------------------

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const locale = (env.NEXT_PUBLIC_DEFAULT_LOCALE as string) ?? "fr";

    // Scheme canonicalization. The apex→www rule below happened to 301 plain
    // HTTP on the apex, which hid the fact that http://www.<host>/… was served
    // 200 as-is: Google indexed 26 http:// URLs alongside their https twins
    // (1 387 impressions of split signal, GSC 2026-05→08). Redirect first, on
    // scheme alone, so every host reaches https before anything else runs.
    if (url.protocol === "http:") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    // Host canonicalization + locale isolation. _redirects can't match on host,
    // and static export can't rewrite, so the (deleted) proxy.ts logic lives
    // here. run_worker_first (wrangler.toml, scoped to exclude /_next/*) puts the
    // Worker ahead of asset serving, so this fires even for paths that exist as
    // static files. The export bakes BOTH page trees into out/ (FR at root, EN
    // under /en/*); each domain serves only its own locale.
    if (locale === "en") {
      // EN (bestcitiesinfrance.com): canonical host is the apex.
      if (url.hostname === "www.bestcitiesinfrance.com") {
        return Response.redirect(`https://bestcitiesinfrance.com${url.pathname}${url.search}`, 301);
      }
      // Le domaine EN a longtemps servi l'arbre FR entier : au 13/06/2026, GSC
      // comptait 187 URL en chemin FR sur `www.bestcitiesinfrance.com`, soit
      // 2 429 impressions et 90 des 165 clics du domaine. L'isolation de locale
      // a corrigé le fond — mais en 404, ce qui jette l'historique de ces URL.
      // On les redirige vers leur équivalent anglais quand il existe, vers la
      // page FR sinon. Un 301 vaut toujours mieux qu'un 404 sur une URL indexée.
      // Guides EN supprimés au dédoublonnage : leurs 301 vivent dans
      // `_redirects`, que la réécriture `/guides/x` → `/en/guides/x` ci-dessous
      // empêche de matcher. Même principe que la ligne suivante : un 301 vaut
      // mieux qu'un 404 sur une URL indexée.
      const retired = retiredEnGuideTarget(url.pathname);
      if (retired) return Response.redirect(`${retired}${url.search}`, 301);

      const frTarget = frPathToEn(url.pathname);
      if (frTarget) return Response.redirect(`${frTarget}${url.search}`, 301);

      // `/en/*` est l'arbre d'assets interne : servi tel quel, il doublait
      // chaque page (`/en/cities/lyon` répondait 200 à côté de `/cities/lyon`).
      // Les images OG (`/en/…/opengraph-image`) et les fichiers (RSC `.txt`)
      // y vivent pour de vrai et ne sont pas redirigés.
      const enTree = url.pathname.match(/^\/en(\/.*)?$/);
      if (
        enTree &&
        !/\.[a-z0-9]+$/i.test(url.pathname) &&
        !/-image\/?$/.test(url.pathname)
      ) {
        return Response.redirect(`${EN_ORIGIN}${enTree[1] ?? "/"}${url.search}`, 301);
      }
    } else {
      // FR (mavilleideale.fr): canonical host is www.
      if (url.hostname === "mavilleideale.fr") {
        return Response.redirect(`https://www.mavilleideale.fr${url.pathname}${url.search}`, 301);
      }
      // English pages live EXCLUSIVELY on bestcitiesinfrance.com. The FR export
      // still contains the /en/* tree — never serve it on the FR domain.
      const p = url.pathname.replace(/\/+$/, "");
      if (p === "/en" || p.startsWith("/en/")) {
        const nf = await env.ASSETS.fetch(new Request(new URL("/404.html", url)));
        return new Response(nf.body, { status: 404, headers: nf.headers });
      }
    }

    // Barre oblique finale. Le Worker ne redirigeait pas `/villes/lyon/` : c'est le service
    // d'assets de Cloudflare qui répondait 307 (temporaire) vers `/villes/lyon`, donc sans
    // transmettre le signal d'une redirection permanente (audit du 2026-12-31, HQ-153). Les
    // pages s'exportent en `<route>.html`, jamais en dossier : aucune URL de page ne finit par
    // une barre. Lecture seule (GET/HEAD) et hors `/api/`, où un POST ne doit pas être rejoué.
    if (
      (request.method === "GET" || request.method === "HEAD") &&
      url.pathname.length > 1 &&
      url.pathname.endsWith("/") &&
      !url.pathname.startsWith("/api/")
    ) {
      return Response.redirect(`${url.origin}${url.pathname.replace(/\/+$/, "")}${url.search}`, 301);
    }

    exposeEnv(env);
    setDB(env.DB);

    const path = url.pathname.replace(/\/+$/, "") || "/";
    const method = request.method;

    try {
      if (path === "/api/comments") {
        if (method === "GET") return await handleCommentsGet(url);
        if (method === "POST") return await handleCommentsPost(request);
      }
      if (path === "/api/contact" && method === "POST") return await handleContact(request);
      if (path === "/api/feedback" && method === "POST") return await handleFeedback(request);
      if (path === "/api/ratings" && method === "POST") return await handleRatingPost(request);
      if (path === "/api/ratings" && method === "GET") return await handleRatingGet(url);
      if (path === "/api/ratings/summary" && method === "GET") return await handleRatingSummary();
      if (path === "/api/newsletter" && method === "POST") return await handleNewsletter(request);
      if (path === "/api/newsletter/confirm" && method === "GET") return await handleNewsletterConfirm(url);
      if (path === "/api/vacances/newsletter" && method === "POST") return await handleVacancesNewsletter(request);
      if (path === "/api/alertes/subscribe" && method === "POST") return await handleAlertesSubscribe(request);
      if (path === "/api/alertes/confirm" && method === "GET") return await handleAlertesConfirm(url);
      if (path === "/api/alertes/unsubscribe" && method === "GET") return await handleAlertesUnsubscribe(url);
      if (path === "/api/alertes/list" && method === "GET") return await handleAlertesList(request);
      if (path === "/api/cities/search" && method === "GET") return handleCitiesSearch(request, url);

      // ── Accounts (Worker-native magic-link auth — R9.1) ──
      if (path === "/api/auth/request-link" && method === "POST") return await handleAuthRequestLink(request, locale);
      if (path === "/api/auth/verify" && method === "POST") return await handleAuthVerify(request);
      if (path === "/api/auth/me" && method === "GET") return await handleAuthMe(request);
      if (path === "/api/auth/handle" && method === "POST") return await handleAuthHandle(request);
      if (path === "/api/account" && method === "GET") return await handleAccount(request);
      if (path === "/api/favorites") return await handleFavorites(request);
      if (path === "/api/projections") return await handleProjections(request);
      if (path === "/api/reviews" && method === "POST") return await handleReviewsPost(request);

      // Pure compute, but unauthenticated and it scores all 540 cities per call —
      // the only public POST on the Worker that had no throttle. One legitimate
      // quiz submission is one request, and QuizFlow already falls back to its
      // demo results on a non-ok response, so a generous cap costs nobody.
      if (path === "/api/quiz" && method === "POST") {
        const ip = getClientIp(request.headers);
        const throttle = rateLimit(`quiz:${ip}`, 20, 60_000);
        if (!throttle.allowed)
          return json({ error: "Trop de requêtes." }, { status: 429, headers: { "Retry-After": String(throttle.retryAfterSeconds) } });
        return await handleQuiz(request);
      }
      if (path === "/widget/embed" && method === "GET") return handleWidgetEmbed(url);

      // AI endpoints call Anthropic — rate-limit per IP to cap spend exposure.
      // Minute caps stay in-memory (cheap); daily caps go through D1 so they
      // survive isolate recycling. Hard backstops: ai-budget + Anthropic Console cap.
      if (path === "/api/copilot" && method === "POST") {
        const ip = getClientIp(request.headers);
        if (!rateLimit(`ai:cop:m:${ip}`, 8, 60_000).allowed || !(await rateLimitD1(`ai:cop:d:${ip}`, 60, DAY_MS)).allowed)
          return json({ reply: "Trop de requêtes — patientez un peu avant de relancer le copilote.", rateLimited: true }, { status: 429 });
        return await handleCopilot(request, env);
      }

      const summaryMatch = path.match(/^\/api\/cities\/([^/]+)\/summary$/);
      if (summaryMatch && method === "GET") {
        const ip = getClientIp(request.headers);
        if (!rateLimit(`ai:sum:m:${ip}`, 20, 60_000).allowed || !(await rateLimitD1(`ai:sum:d:${ip}`, 200, DAY_MS)).allowed)
          return json({ error: "Trop de requêtes" }, { status: 429 });
        return await handleCitySummary(summaryMatch[1], env);
      }

      if (path.startsWith("/api/")) return json({ error: "Not found" }, { status: 404 });

      const serve404 = async () => {
        const nf = await env.ASSETS.fetch(new Request(new URL("/404.html", url)));
        return new Response(nf.body, { status: 404, headers: nf.headers });
      };

      // run_worker_first routes non-/_next/* requests through the Worker before
      // assets are served, so serve the matching static asset here.
      // On the EN domain, clean URLs (/cities/lyon) map to the /en/* asset tree
      // (replaces proxy.ts). The EN export also contains the FR page tree at
      // root — serve English only: fall through to a root path solely for static
      // infra files (extension or opengraph-image), never the extensionless FR
      // page routes (/villes/*, /classements/*, ...).
      if (locale === "en" && path !== "/en" && !path.startsWith("/en/")) {
        const enUrl = new URL(url);
        enUrl.pathname = `/en${path === "/" ? "" : path}`;
        const enAsset = await env.ASSETS.fetch(new Request(enUrl, request));
        // Pages gabarit gardées en ligne mais hors index (lib/en-index-policy.ts).
        if (
          enAsset.status === 200 &&
          isEnNoindexPath(path) &&
          (enAsset.headers.get("content-type") ?? "").includes("text/html")
        ) {
          const res = new Response(enAsset.body, enAsset);
          res.headers.set("X-Robots-Tag", "noindex, follow");
          return res;
        }
        if (enAsset.status !== 404) return enAsset;
        const isInfraFile =
          /\.[a-z0-9]+$/i.test(path) || path === "/opengraph-image" || path.endsWith("/opengraph-image");
        if (!isInfraFile) {
          const rev = reversedPairPath(path, "compare");
          if (rev) {
            const revAsset = await env.ASSETS.fetch(new Request(new URL(`/en${rev}`, url), request));
            if (revAsset.status !== 404) return Response.redirect(`${url.origin}${rev}${url.search}`, 301);
          }
          return serve404();
        }
      }

      const asset = await env.ASSETS.fetch(request);
      // Pages gabarit FR gardées en ligne mais hors index (lib/fr-index-policy.ts).
      if (
        locale !== "en" &&
        asset.status === 200 &&
        isFrNoindexPath(path) &&
        (asset.headers.get("content-type") ?? "").includes("text/html")
      ) {
        const res = new Response(asset.body, asset);
        res.headers.set("X-Robots-Tag", "noindex, follow");
        return res;
      }
      if (asset.status !== 404) return asset;
      const assetExists = async (p: string) =>
        (await env.ASSETS.fetch(new Request(new URL(p, url), request))).status !== 404;
      const ogGuide = guideOfRetiredOgImage(path);
      if (ogGuide && (await assetExists(locale === "en" ? `/en${ogGuide}` : ogGuide))) {
        return Response.redirect(`${url.origin}/opengraph-image`, 301);
      }
      if (locale !== "en") {
        for (const target of frRedirectCandidates(path)) {
          if (await assetExists(target)) return Response.redirect(`${url.origin}${target}${url.search}`, 301);
        }
      }
      return serve404();
    } catch (err) {
      // Never echo err.message — D1/SQL errors disclose internals.
      console.error("worker fetch error:", err);
      return json({ error: "Erreur interne" }, { status: 500 });
    }
  },

  async scheduled(event: { cron: string }, env: Env): Promise<void> {
    exposeEnv(env);
    setDB(env.DB);
    if (event.cron === "0 7 * * SUN") await runCronNewsletter();
    else if (event.cron === "0 8 * * MON") await runCronAlertes();
  },
};
