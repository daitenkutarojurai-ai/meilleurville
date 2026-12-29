/**
 * Publie les vidéos rendues par scripts/shorts-video.ts en Reels sur la page Facebook et le compte Instagram
 * (mêmes secrets que social-weekly : FB_ACCESS_TOKEN = jeton de page, FB_PAGE_ID, IG_USER_ID).
 *
 *   npx tsx --tsconfig tsconfig.json scripts/shorts-publish.ts --dir shorts-out [--dry-run] [--only fb|ig]
 *   npx tsx --tsconfig tsconfig.json scripts/shorts-publish.ts --check      # droits du jeton, rien n'est publié
 *   npx tsx --tsconfig tsconfig.json scripts/shorts-publish.ts --dir shorts-out --ig-test   # envoi Instagram jusqu'au
 *     traitement terminé, sans publier (le conteneur non publié expire seul en 24 h)
 *
 * Envoi direct du fichier (upload « resumable » de l'API Graph) : aucune URL publique à héberger.
 * Légende : section « Instagram Reels / Facebook » du .txt de chaque vidéo. Une vidéo dont le lien n'a pas
 * répondu 200 au rendu (manifest.linkOk = false) n'est pas publiée.
 *
 * Instagram récupère d'abord la vidéo par une URL publique (video_url) quand il y en a une (2026-12-13, Linear HQ-6) :
 * l'envoi direct (rupload) répond « 400 ProcessingFailedError » pour la plupart des vidéos de plus de ~45 s sur ces
 * comptes, et les octets n'arrivent jamais, alors que video_url accepte les mêmes fichiers. L'URL est le videoUrl du
 * manifeste (reels : leur asset de release) ou, dans GitHub Actions, la vidéo déposée quelques minutes sur la release
 * « ig-staging » (GH_TOKEN avec contents: write), retirée après la publication. Ensuite : envoi direct, puis la
 * vidéo Facebook en dernier recours.
 */
import { appendFileSync, readFileSync, statSync, writeFileSync } from "fs";
import { basename, join, resolve } from "path";
import { execFileSync } from "child_process";

const GRAPH = "https://graph.facebook.com/v21.0";
const args = process.argv.slice(2);
const arg = (n: string) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const DRY = args.includes("--dry-run");
const IG_TEST = args.includes("--ig-test");
const ONLY = arg("only");
const token = process.env.FB_ACCESS_TOKEN ?? "";
const page = process.env.FB_PAGE_ID ?? "";
const ig = process.env.IG_USER_ID ?? "";

async function graph(path: string, params: Record<string, string>, method = "POST") {
  const body = new URLSearchParams({ ...params, access_token: token });
  const res = method === "GET" ? await fetch(`${GRAPH}/${path}?${body}`) : await fetch(`${GRAPH}/${path}`, { method, body });
  const j = await res.json();
  if (!res.ok || j.error) throw new Error(`Graph ${path} : ${JSON.stringify(j.error ?? j).slice(0, 400)}`);
  return j;
}

async function upload(url: string, file: string) {
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: String(statSync(file).size) },
    body: readFileSync(file),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || (j as { error?: unknown }).error) throw new Error(`upload ${res.status} : ${JSON.stringify(j).slice(0, 300)}`);
}

let lastFbVideo: string | null = arg("fb-video") ?? null;

// Déjà en ligne ? Même légende publiée depuis moins de RECENT_MS : un passage de GitHub en retard, ou relancé à la
// main, ne publie pas la vidéo une seconde fois (HQ-77). La limite de temps laisse repasser une vidéo plus tard.
const RECENT_MS = 4 * 24 * 3600 * 1000;
const norm = (s?: string) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
async function alreadyPublished(key: "fb" | "ig", cap: string): Promise<string | null> {
  try {
    const r = key === "fb"
      ? await graph(`${page}/video_reels`, { fields: "id,description,created_time", limit: "30" }, "GET")
      : await graph(`${ig}/media`, { fields: "permalink,caption,timestamp", limit: "30" }, "GET");
    const posts = (r.data ?? []) as { id: string; description?: string; created_time?: string; caption?: string; timestamp?: string; permalink?: string }[];
    // Graph écrit « +0000 » : Date.parse attend « +00:00 ».
    const at = (t?: string) => Date.parse((t ?? "").replace(/([+-]\d{2})(\d{2})$/, "$1:$2"));
    const same = posts.find((x) => norm(x.description ?? x.caption) === norm(cap) && Date.now() - at(x.created_time ?? x.timestamp) < RECENT_MS);
    return same ? (same.permalink ?? `https://www.facebook.com/reel/${same.id}`) : null;
  } catch (e) {
    console.warn(`contrôle des doublons impossible (${key}) : ${String(e).slice(0, 160)} ; publication quand même`);
    return null;
  }
}

async function facebookReel(file: string, caption: string): Promise<string> {
  const start = await graph(`${page}/video_reels`, { upload_phase: "start" });
  await upload(start.upload_url ?? `https://rupload.facebook.com/video-upload/v21.0/${start.video_id}`, file);
  await graph(`${page}/video_reels`, { upload_phase: "finish", video_id: start.video_id, video_state: "PUBLISHED", description: caption });
  lastFbVideo = start.video_id;
  return `https://www.facebook.com/reel/${start.video_id}`;
}

// URL publique de la vidéo hébergée par Facebook (même méthode que social-weekly pour les images).
async function fbVideoSource(id: string): Promise<string> {
  for (let i = 0; i < 60; i++) {
    const v = await graph(id, { fields: "source,status" }, "GET").catch(() => ({}) as { source?: string });
    if ((v as { source?: string }).source) return (v as { source: string }).source;
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`source de la vidéo Facebook ${id} indisponible`);
}

async function igWait(id: string) {
  for (let i = 0; i < 72; i++) {
    const s = await graph(id, { fields: "status_code,status" }, "GET");
    if (s.status_code === "FINISHED") return;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new Error(`Instagram a refusé la vidéo : ${s.status}`);
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error("Instagram : traitement trop long");
}

/** `voice` (voix de synthèse, posé par shorts-video.ts) ou `ai` (calendrier des reels) : étiquette IA d'Instagram.
 * `coverMs` : image de couverture, en millisecondes. */
type ReelOptions = { voice?: boolean; ai?: boolean; coverMs?: number };

// `is_ai_generated` : API Instagram, juin 2026, à poser à la création du conteneur (impossible après). Pas
// d'équivalent documenté pour les Reels Facebook : l'étiquette s'y met à la main (HQ-77).
const igOptions = (o: ReelOptions): Record<string, string> => ({
  thumb_offset: String(o.coverMs ?? 1500),
  ...((o.ai ?? o.voice) ? { is_ai_generated: "true" } : {}),
});

// Envoi direct du fichier : conteneur prêt à publier (status_code FINISHED), dont on rend l'id.
async function instagramContainer(file: string, caption: string, opts: ReelOptions): Promise<string> {
  const c = await graph(`${ig}/media`, { media_type: "REELS", upload_type: "resumable", caption, share_to_feed: "true", ...igOptions(opts) });
  await upload(c.uri ?? `https://rupload.facebook.com/ig-api-upload/v21.0/${c.id}`, file);
  await igWait(c.id);
  return c.id;
}

// URL publique pour video_url : la vidéo déposée sur la release « ig-staging » (dans GitHub Actions seulement).
const STAGING = "ig-staging";
function stagePublic(file: string): string | null {
  const repo = process.env.GITHUB_REPOSITORY;
  if (!repo || !(process.env.GH_TOKEN || process.env.GITHUB_TOKEN)) return null;
  try {
    try {
      execFileSync("gh", ["release", "view", STAGING, "-R", repo], { stdio: "ignore" });
    } catch {
      execFileSync("gh", ["release", "create", STAGING, "-R", repo, "--prerelease", "--title", "Instagram staging (fichiers temporaires)",
        "--notes", "Vidéos déposées quelques minutes pour qu'Instagram les récupère (video_url), puis retirées. Voir scripts/shorts-publish.ts."]);
    }
    execFileSync("gh", ["release", "upload", STAGING, file, "--clobber", "-R", repo]);
    return `https://github.com/${repo}/releases/download/${STAGING}/${basename(file)}`;
  } catch (e) {
    console.warn(`dépôt de ${basename(file)} sur la release ${STAGING} impossible (${String(e).slice(0, 160)})`);
    return null;
  }
}
function unstage(file: string) {
  try {
    execFileSync("gh", ["release", "delete-asset", STAGING, basename(file), "-y", "-R", process.env.GITHUB_REPOSITORY ?? ""], { stdio: "ignore" });
  } catch {}
}

async function instagramReel(file: string, caption: string, opts: ReelOptions, videoUrl?: string): Promise<string> {
  const errors: string[] = [];
  let id: string | undefined;
  const staged = videoUrl ? null : stagePublic(file);
  const url = videoUrl ?? staged;
  if (url) {
    try {
      const c = await graph(`${ig}/media`, { media_type: "REELS", video_url: url, caption, share_to_feed: "true", ...igOptions(opts) });
      await igWait(c.id);
      id = c.id;
    } catch (e) {
      errors.push(`video_url : ${String(e).slice(0, 160)}`);
      console.warn(`Instagram, video_url refusé (${String(e).slice(0, 160)}) : essai de l'envoi direct`);
    }
  }
  if (staged) unstage(file);
  if (!id) {
    try {
      id = await instagramContainer(file, caption, opts);
    } catch (e) {
      errors.push(`envoi direct : ${String(e).slice(0, 160)}`);
    }
  }
  if (!id && lastFbVideo) {
    // Dernier recours : l'URL de la vidéo déjà publiée sur Facebook.
    try {
      console.warn(`Instagram : repli sur la vidéo Facebook ${lastFbVideo}`);
      const c = await graph(`${ig}/media`, { media_type: "REELS", video_url: await fbVideoSource(lastFbVideo), caption, share_to_feed: "true", ...igOptions(opts) });
      await igWait(c.id);
      id = c.id;
    } catch (e) {
      errors.push(`via Facebook : ${String(e).slice(0, 160)}`);
    }
  }
  if (!id) throw new Error(errors.join(" | "));
  const m = await graph(`${ig}/media_publish`, { creation_id: id });
  const info = await graph(m.id, { fields: "permalink" }, "GET");
  return info.permalink as string;
}

function caption(txt: string): string {
  const m = txt.split("=== Instagram Reels / Facebook ===")[1];
  return (m ?? txt).trim().slice(0, 2150);
}

const summary = (s: string) => {
  console.log(s);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + "\n");
};

async function main() {
  if (!token || !page || !ig) throw new Error("FB_ACCESS_TOKEN, FB_PAGE_ID et IG_USER_ID sont requis");
  if (args.includes("--check")) {
    const p = await graph(page, { fields: "name,id" }, "GET");
    const a = await graph(ig, { fields: "username,id" }, "GET");
    summary(`Jeton OK : page « ${p.name} » (${p.id}), Instagram @${a.username} (${a.id})`);
    return;
  }
  const dir = resolve(arg("dir") ?? "shorts-out");
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8")) as ({ file: string; link: string; linkOk: boolean; title: string; slot: string | null; videoUrl?: string } & ReelOptions)[];
  let failures = 0;
  // Résultat par plateforme, relu par scripts/shorts-notify.ts pour le mail de confirmation.
  const published: { file: string; title: string; slot: string | null; skipped?: string; results: Record<string, { ok: boolean; url?: string; error?: string }> }[] = [];
  for (const v of manifest) {
    const file = join(dir, v.file);
    const cap = caption(readFileSync(file.replace(/\.mp4$/, ".txt"), "utf8"));
    const entry: (typeof published)[number] = { file: v.file, title: v.title, slot: v.slot, results: {} };
    published.push(entry);
    if (!v.linkOk) {
      entry.skipped = `lien ${v.link} non vérifié au rendu`;
      summary(`⏭ ${v.file} : lien ${v.link} non vérifié au rendu, non publié`);
      continue;
    }
    if (IG_TEST) {
      entry.skipped = "ig-test";
      try {
        summary(`Instagram (essai, rien de publié) : ${v.file} accepté, conteneur ${await instagramContainer(file, cap, v)} prêt`);
      } catch (e) {
        failures++;
        summary(`Instagram (essai) : ÉCHEC ${v.file} : ${String(e).slice(0, 400)}`);
      }
      continue;
    }
    if (DRY) {
      entry.skipped = "dry-run";
      summary(`dry-run ${v.file} (${(statSync(file).size / 1e6).toFixed(1)} Mo) · Instagram ${JSON.stringify(igOptions(v))}\n\n${cap}\n`);
      continue;
    }
    summary(`## ${v.title}`);
    if (v.ai ?? v.voice) summary("- Facebook : étiquette IA à ajouter à la main (l'API ne la propose pas)");
    for (const [key, name] of [["fb", "Facebook"], ["ig", "Instagram"]] as const) {
      if (ONLY && ONLY !== key) continue;
      const online = await alreadyPublished(key, cap);
      if (online) {
        entry.results[key] = { ok: true, url: online };
        summary(`- ${name} : déjà en ligne, pas republié (${online})`);
        continue;
      }
      try {
        const url = key === "ig" ? await instagramReel(file, cap, v, v.videoUrl) : await facebookReel(file, cap);
        entry.results[key] = { ok: true, url };
        summary(`- ${name} : ${url}`);
      } catch (e) {
        failures++;
        entry.results[key] = { ok: false, error: String(e).slice(0, 400) };
        summary(`- ${name} : ÉCHEC ${String(e).slice(0, 400)}`);
      }
    }
  }
  writeFileSync(join(dir, "published.json"), JSON.stringify(published, null, 2) + "\n");
  if (failures) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
