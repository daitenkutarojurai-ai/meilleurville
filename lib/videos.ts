/**
 * Vidéos YouTube de la chaîne @MaVilleIdeal, rangées par page du site (2026-12-02).
 *
 * Aucune liste à tenir à la main : le catalogue se lit dans les fichiers que le circuit social tient
 * déjà à jour.
 *   - scripts/shorts-youtube.json   Shorts automatiques (duel, ville, classement, top région), 18h Paris ;
 *                                   `hidden: true` = retiré de YouTube, gardé au calendrier, absent du site ;
 *   - social/reels-schedule.json    Reels faits à la main (champ `youtube`), 18h Paris ;
 *   - social/youtube-videos.json    vidéos longues, date et heure propres ;
 *   - social/site-shorts.json       Shorts faits et programmés à la main (cartes 3D, débats, présidentielle) :
 *                                   ils ne passent pas par reels-schedule.json, qui les publierait une
 *                                   seconde fois sur Facebook et Instagram.
 * Une vidéo programmée n'existe pas encore pour le public : `live` porte sa mise en ligne, et
 * `VideoShelf` ne la montre qu'une fois l'heure passée (au build, puis dans le navigateur).
 *
 * Module serveur : il lit le seed pour les noms de villes. Un composant client reçoit des `Video`,
 * jamais ce module.
 */
import { CITIES_SEED } from "@/data/cities-seed";
import { RANKING_META } from "@/lib/rankings-meta";
import { comparePairSlug } from "@/lib/comparer-pairs";
import { inRegion } from "@/lib/place-prep";
import SHORTS from "@/scripts/shorts-youtube.json";
import REELS from "@/social/reels-schedule.json";
import LONGS from "@/social/youtube-videos.json";
import MANUAL from "@/social/site-shorts.json";
import POSTERS from "@/data/video-posters.json";

export type Video = {
  id: string;
  title: string;
  kind: "short" | "long";
  /** Mise en ligne, ISO UTC. */
  live: string;
  poster: string | null;
};

export type VideoTopic = "duel" | "ville" | "classement" | "region" | "debat" | "politique" | "autre";
type Entry = Video & { cities: string[]; pages: string[]; topic: VideoTopic };

export { SOCIAL_FR } from "@/lib/social";

const POSTER_SET = new Set<string>(POSTERS as string[]);
const cityName = new Map(CITIES_SEED.map((c) => [c.slug, c.name]));
const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const regionBySlug = new Map(CITIES_SEED.map((c) => [slugify(c.region), c.region]));

/** « 2026-12-10 » + « 18:00 » heure de Paris → ISO UTC, heure d'été comprise. */
function parisToIso(date: string, time: string): string {
  const guess = new Date(`${date}T${time}:00Z`);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(guess);
  const h = Number(parts.find((p) => p.type === "hour")!.value);
  const m = Number(parts.find((p) => p.type === "minute")!.value);
  const offsetMin = (h * 60 + m) - (guess.getUTCHours() * 60 + guess.getUTCMinutes());
  return new Date(guess.getTime() - offsetMin * 60_000).toISOString();
}

const base = (id: string, title: string, kind: Video["kind"], live: string) => ({
  id, title, kind, live, poster: POSTER_SET.has(id) ? `/video-posters/${id}.webp` : null,
});

function pairPages(a: string, b: string): string[] {
  const pair = comparePairSlug(a, b);
  return [...(pair ? [`/comparer/${pair}`] : []), `/villes/${a}`, `/villes/${b}`];
}

function fromAutoShort(date: string, file: string, id: string): Entry | null {
  const m = file.replace(/\.mp4$/, "").slice(11).match(/^(duel|ville|classement|top)-(.+)$/);
  if (!m) return null;
  const [, kind, rest] = m;
  const live = parisToIso(date, "18:00");
  if (kind === "duel") {
    const [a, b] = rest.split("-vs-");
    if (!cityName.has(a) || !cityName.has(b)) return null;
    return { ...base(id, `${cityName.get(a)} ou ${cityName.get(b)} ? Le duel en chiffres`, "short", live), cities: [a, b], pages: pairPages(a, b), topic: "duel" };
  }
  if (kind === "ville") {
    if (!cityName.has(rest)) return null;
    return { ...base(id, `${cityName.get(rest)} en 5 chiffres`, "short", live), cities: [rest], pages: [`/villes/${rest}`], topic: "ville" };
  }
  if (kind === "classement") {
    const meta = (RANKING_META as Record<string, { headline: string }>)[rest];
    if (!meta) return null;
    return { ...base(id, `${meta.headline} : le top 5`, "short", live), cities: [], pages: [`/classements/${rest}`], topic: "classement" };
  }
  const region = regionBySlug.get(rest);
  if (!region) return null;
  return { ...base(id, `Où vivre ${inRegion(region)} ? Le top 5 des villes`, "short", live), cities: [], pages: [`/regions/${rest}`], topic: "region" };
}

function fromReel(r: { date: string; file: string; title: string; link: string; youtube?: string }): Entry | null {
  if (!r.youtube) return null;
  const stem = r.file.replace(/\.mp4$/, "").slice(11);
  const title = r.title.replace(/\s*\([^)]*\)\s*$/, "");
  const live = parisToIso(r.date, "18:00");
  const [a, b] = stem.split("-vs-");
  if (b && cityName.has(a) && cityName.has(b)) return { ...base(r.youtube, title, "short", live), cities: [a, b], pages: pairPages(a, b), topic: "duel" };
  const path = new URL(r.link).pathname.replace(/\/$/, "");
  return { ...base(r.youtube, title, "short", live), cities: [], pages: path ? [path] : [], topic: path.startsWith("/presidentielle") ? "politique" : "autre" };
}

type ManualShort = { youtube: string; date: string; time: string; topic: string; title: string; pages: string[]; cities?: string[] };

function fromManual(m: ManualShort): Entry | null {
  const [a, b] = m.cities ?? [];
  if ((a && !cityName.has(a)) || (b && !cityName.has(b))) return null;
  const pages = [...m.pages, ...(a && b ? pairPages(a, b) : a ? [`/villes/${a}`] : [])];
  const topic: VideoTopic = m.topic === "politique" ? "politique" : "debat";
  return { ...base(m.youtube, m.title, "short", parisToIso(m.date, m.time)), cities: m.cities ?? [], pages, topic };
}

const ENTRIES: Entry[] = [
  ...Object.entries(SHORTS as Record<string, { file: string; id: string; hidden?: boolean }>)
    .filter(([, s]) => !s.hidden)
    .map(([date, s]) => fromAutoShort(date, s.file, s.id)),
  ...REELS.reels.map(fromReel),
  ...(MANUAL.shorts as ManualShort[]).map(fromManual),
  ...LONGS.videos.map((v) => ({
    ...base(v.id, v.title, "long", parisToIso(v.date, v.time)),
    cities: v.cities,
    pages: [v.page, ...v.cities.map((c) => `/villes/${c}`)],
    topic: (v.cities.length === 2 ? "duel" : "autre") as VideoTopic,
  })),
]
  .filter((e): e is Entry => e !== null)
  .sort((x, y) => y.live.localeCompare(x.live));

const strip = ({ id, title, kind, live, poster }: Entry): Video => ({ id, title, kind, live, poster });

/** Vidéos d'une page, la plus récente d'abord ; les longues passent devant les Shorts. */
export function videosForPage(path: string, max = 6): Video[] {
  const list = ENTRIES.filter((e) => e.pages.includes(path));
  return [...list.filter((e) => e.kind === "long"), ...list.filter((e) => e.kind === "short")].slice(0, max).map(strip);
}

export function allVideos(topics?: VideoTopic[]): Video[] {
  return ENTRIES.filter((e) => !topics || topics.includes(e.topic)).map(strip);
}

/** Pour scripts/video-posters.ts. */
/** Date ISO de la dernière vidéo déjà en ligne à `now` (l'heure du build), pour le sitemap. */
export function latestVideoDate(now: string = new Date().toISOString()): string | null {
  return ENTRIES.find((e) => e.live <= now)?.live ?? null;
}

export function videoIds(): { id: string; kind: Video["kind"]; live: string }[] {
  return ENTRIES.map(({ id, kind, live }) => ({ id, kind, live }));
}
