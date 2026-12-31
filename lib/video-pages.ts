/**
 * Texte et données des pages /videos/<id> (HQ-152, 2026-12-31) : une page par vidéo en ligne, pour que
 * Google l'indexe comme vidéo (`VideoObject`, sitemap vidéo).
 *
 * Rien n'est écrit à la main ici. La description se compose de ce que le site sait vraiment :
 * le sujet, les villes ou le classement dont la vidéo parle, leurs notes du jour, le chiffre de
 * l'article lié quand il existe, et la phrase `about` de social/site-shorts.json. Un chiffre cité
 * est celui du site à l'heure du build, annoncé comme tel : jamais celui que la vidéo affichait le
 * jour de son montage, qui a pu bouger depuis.
 *
 * Module serveur (seed, classements, articles) : un composant client ne l'importe pas.
 */
import { CITIES_SEED } from "@/data/cities-seed";
import { HOUSING } from "@/data/housing";
import { RANKING_META, getRankedCities, type RankingSlug } from "@/lib/rankings";
import { getArticle } from "@/lib/articles";
import type { Article } from "@/lib/articles/types";
import { clampMeta } from "@/lib/brand";
import { SITE_URL } from "@/lib/jsonld";
import { inRegion, ofCity } from "@/lib/place-prep";
import { fr1, tieSafeHead } from "@/lib/serp-lead";
import { formatNumber, slugify } from "@/lib/utils";
import { VIDEO_PAGES_AT, type VideoDetail, type VideoTopic } from "@/lib/videos";

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

const cityBySlug = new Map(CITIES_SEED.map((c) => [c.slug, c]));

export const watchPath = (id: string) => `/videos/${id}`;
/** Page YouTube de la vidéo, pour le lien visible. */
export const youtubeUrl = (v: Pick<VideoDetail, "id" | "kind">) =>
  v.kind === "short" ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`;
/** Le lecteur que la page charge au clic : c'est lui que les données structurées déclarent. */
export const embedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;
/** Affiche servie par le site quand elle existe, sinon la vignette YouTube. Toujours absolue. */
export const thumbnailUrl = (v: Pick<VideoDetail, "id" | "poster">) =>
  v.poster ? `${SITE_URL}${v.poster}` : `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;

export const TOPIC_LABEL: Record<VideoTopic, string> = {
  debat: "Débat sur la carte",
  politique: "Présidentielle 2027",
  duel: "Duel de villes",
  classement: "Classement",
  region: "Top régional",
  ville: "Une ville en 5 chiffres",
  autre: "Vidéo",
};

export const TOPIC_EMOJI: Record<VideoTopic, string> = {
  debat: "🗺️",
  politique: "🗳️",
  duel: "🥊",
  classement: "🏆",
  region: "📍",
  ville: "🏙️",
  autre: "🎬",
};

/** `<title>` : le titre suivi de « (vidéo) » quand il tient en 60 caractères, sinon sa forme courte. */
export function videoMetaTitle(v: VideoDetail): string {
  const tag = " (vidéo)";
  const short = v.metaTitle ?? v.title.replace(/ : le top 5$/, "");
  for (const t of [v.title + tag, short + tag, v.title, short]) if (t.length <= TITLE_MAX) return t;
  return clampMeta(short, TITLE_MAX);
}

/** « 43 s », « 6 min 28 s ». */
export function durationLabel(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m === 0 ? `${s} s` : s === 0 ? `${m} min` : `${m} min ${s} s`;
}

/** ISO 8601 : « PT43S », « PT6M28S ». */
export function isoDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `PT${m > 0 ? `${m}M` : ""}${s > 0 || m === 0 ? `${s}S` : ""}`;
}

const DATE_FR = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
/** « 1er janvier 2027 », à l'heure de Paris. */
export const videoDate = (iso: string) => DATE_FR.format(new Date(iso)).replace(/^1 /, "1er ");

/** L'article de /actualites lié à la vidéo, s'il est déjà en ligne (sinon sa page n'existe pas). */
export function videoArticle(v: VideoDetail): Article | null {
  for (const p of v.pages) {
    const m = p.match(/^\/actualites\/([^/]+)$/);
    const a = m ? getArticle(m[1], Date.parse(VIDEO_PAGES_AT)) : null;
    if (a) return a;
  }
  return null;
}

const STATIC_PAGE_LABEL: Record<string, string> = {
  "/presidentielle-2027": "Présidentielle 2027 : sondages, dates et projection par ville",
  "/classements/villes-moins-cheres": "Le classement des villes les moins chères",
};

export type VideoLink = { href: string; label: string };

/** Les pages du site dont la vidéo parle, avec un libellé lisible. Une page inconnue est laissée de côté. */
export function videoLinks(v: VideoDetail): VideoLink[] {
  const links: VideoLink[] = [];
  const seen = new Set<string>();
  for (const href of v.pages) {
    if (seen.has(href)) continue;
    seen.add(href);
    let label: string | null = STATIC_PAGE_LABEL[href] ?? null;
    let m: RegExpMatchArray | null;
    if (label) {
      // libellé fixe
    } else if ((m = href.match(/^\/actualites\/([^/]+)$/))) {
      const a = getArticle(m[1], Date.parse(VIDEO_PAGES_AT));
      label = a ? `L'article : ${a.title}` : null;
    } else if ((m = href.match(/^\/villes\/([^/]+)$/))) {
      const c = cityBySlug.get(m[1]);
      label = c ? `La fiche ${ofCity(c.name)} : notes, loyers, avis` : null;
    } else if ((m = href.match(/^\/comparer\/([^/]+)$/))) {
      const [a, b] = m[1].split("-vs-").map((s) => cityBySlug.get(s));
      label = a && b ? `Le comparatif ${a.name} et ${b.name}, critère par critère` : null;
    } else if ((m = href.match(/^\/classements\/([^/]+)$/))) {
      const meta = (RANKING_META as Record<string, { headline: string }>)[m[1]];
      label = meta ? `Le classement complet : ${meta.headline}` : null;
    } else if ((m = href.match(/^\/regions\/([^/]+)$/))) {
      const region = CITIES_SEED.find((c) => slugify(c.region) === m![1])?.region;
      label = region ? `Les villes où vivre ${inRegion(region)}` : null;
    }
    if (label) links.push({ href, label });
  }
  return links;
}

const score1 = (n: number) => Number(n.toFixed(1));

function duelScores(v: VideoDetail): string | null {
  const [a, b] = v.cities.map((s) => cityBySlug.get(s));
  if (!a || !b) return null;
  const sa = score1(a.scores.global);
  const sb = score1(b.scores.global);
  return sa === sb
    ? `Sur le site, ${a.name} et ${b.name} ont la même note globale : ${fr1(sa)} sur 10.`
    : `Sur le site, ${a.name} a une note globale de ${fr1(sa)} sur 10 et ${b.name} de ${fr1(sb)} sur 10.`;
}

/**
 * La description de la vidéo, phrase par phrase (2 à 4). Chaque phrase tient debout seule : la page
 * les affiche en paragraphe, les données structurées et le sitemap les joignent.
 */
export function videoSentences(v: VideoDetail): string[] {
  const what = v.kind === "short" ? "Ce Short" : "Cette vidéo";
  const out: string[] = [];

  if (v.topic === "duel") {
    const [a, b] = v.cities.map((s) => cityBySlug.get(s));
    if (a && b) {
      out.push(`${a.name} ou ${b.name} ? ${what} compare les deux villes en chiffres.`);
      const scores = duelScores(v);
      if (scores) out.push(scores);
      out.push(
        v.pages.some((p) => p.startsWith("/comparer/"))
          ? "Le comparatif complet (coût de la vie, transports, nature, sécurité, écoles) est sur la page du duel."
          : "Le détail par critère est sur la fiche de chaque ville."
      );
      return out;
    }
  }

  if (v.topic === "ville") {
    const c = cityBySlug.get(v.cities[0]);
    if (c) {
      const rent = HOUSING[c.slug]?.avgRentT2;
      out.push(`${c.name} (${c.department}, ${c.region}) compte ${formatNumber(c.population)} habitants.`);
      out.push(
        `Note globale sur le site : ${fr1(score1(c.scores.global))} sur 10${
          rent ? ` ; loyer repère d'un T2 : ${formatNumber(rent)} € par mois` : ""
        }.`
      );
      out.push(`${what} résume la ville en cinq chiffres ; le détail par critère est sur sa fiche.`);
      return out;
    }
  }

  if (v.topic === "classement" && v.ranking && v.ranking in RANKING_META) {
    const meta = RANKING_META[v.ranking as RankingSlug];
    out.push(`${meta.headline} : le top 5 en ${v.kind === "short" ? "Short" : "vidéo"}, du cinquième au premier.`);
    // Une tête ex æquo ne se départage pas : on ne nomme une première ville que si elle est seule.
    const [leader] = tieSafeHead(getRankedCities(v.ranking as RankingSlug), (r) => score1(r.score), 1);
    if (leader) out.push(`En tête aujourd'hui sur le site : ${leader.city.name}, avec ${fr1(score1(leader.score))} sur 10.`);
    out.push("La liste complète et la méthode de calcul sont sur la page du classement.");
    return out;
  }

  if (v.topic === "region" && v.region) {
    const cities = CITIES_SEED.filter((c) => slugify(c.region) === v.region).sort((x, y) => y.scores.global - x.scores.global);
    if (cities.length > 0) {
      const region = cities[0].region;
      out.push(`Le top 5 des villes où vivre ${inRegion(region)}, en ${v.kind === "short" ? "Short" : "vidéo"}.`);
      const [leader] = tieSafeHead(cities, (c) => score1(c.scores.global), 1);
      out.push(
        `Le site y note ${cities.length} ville${cities.length > 1 ? "s" : ""}${
          leader ? ` ; la mieux notée aujourd'hui est ${leader.name}, avec ${fr1(score1(leader.scores.global))} sur 10` : ""
        }.`
      );
      out.push("Le classement complet de la région est sur sa page.");
      return out;
    }
  }

  // Débats, présidentielle et le reste : la phrase écrite pour la vidéo, puis ce que le site a autour.
  const article = videoArticle(v);
  if (v.topic === "politique") {
    out.push(v.about ?? `« ${v.title} » : ${v.kind === "short" ? "un Short" : "une vidéo"} de la série « La présidentielle 2027 en chiffres », sans pronostic.`);
    if (article) out.push(`Le chiffre de l'article du site : ${article.figure.value}, ${article.figure.label}.`);
    if (v.pages.includes("/presidentielle-2027"))
      out.push("Les sondages, les dates et la projection de chaque ville sont sur la page Présidentielle 2027 du site.");
    else out.push(`${what} fait partie de la série sur la présidentielle 2027 vue des villes.`);
    return out;
  }

  if (v.topic === "debat") {
    out.push(v.about ?? `« ${v.title} » : une question qui divise, posée sur la carte de France.`);
    const scores = v.cities.length === 2 ? duelScores(v) : null;
    if (scores) out.push(scores);
    if (article) out.push(`Le chiffre de l'article du site : ${article.figure.value}, ${article.figure.label}.`);
    out.push(`${what} fait partie de la série des grands débats sur la carte de France.`);
    return out;
  }

  out.push(v.about ?? `« ${v.title} » : une vidéo de MaVilleIdéale sur les villes françaises.`);
  if (article) out.push(`Le chiffre de l'article du site : ${article.figure.value}, ${article.figure.label}.`);
  out.push("Les chiffres viennent des données publiques réunies sur le site.");
  return out;
}

export const videoDescription = (v: VideoDetail) => videoSentences(v).join(" ");
/** Meta description : des phrases entières tant qu'elles tiennent en 160 caractères. */
export function videoMetaDescription(v: VideoDetail): string {
  const [first, ...rest] = videoSentences(v);
  let out = first;
  for (const s of rest) {
    if (out.length + 1 + s.length > DESCRIPTION_MAX) break;
    out += ` ${s}`;
  }
  return out.length <= DESCRIPTION_MAX ? out : clampMeta(out, DESCRIPTION_MAX);
}

export function videoObjectJsonLd(v: VideoDetail) {
  const url = `${SITE_URL}${watchPath(v.id)}`;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${url}#video`,
    name: v.title,
    description: videoDescription(v),
    thumbnailUrl: [thumbnailUrl(v)],
    uploadDate: v.live,
    ...(v.duration ? { duration: isoDuration(v.duration) } : {}),
    embedUrl: embedUrl(v.id),
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    inLanguage: "fr-FR",
    publisher: {
      "@type": "Organization",
      name: "MaVilleIdéale",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
    },
  };
}

/** Texte prêt pour le XML du sitemap : Next n'échappe pas les champs `videos`. */
export const xmlText = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
