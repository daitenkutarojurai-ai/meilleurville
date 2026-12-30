// Lecture de `data/city-agenda.json` (relevé OpenAgenda, `scripts/city-agenda.mjs`) :
// retrait des dates passées, fusion avec les événements saisis à la main, dates
// lisibles, sélection nationale de /actualites.
//
// Serveur uniquement : le fichier pèse plusieurs centaines de Ko. Un composant
// client ou le Worker lit au plus `data/city-agenda-index.json`, à travers
// `isAgendaIndexable` (lib/fr-index-policy.ts).

import RAW from "@/data/city-agenda.json";
import type { CityEvent } from "@/data/city-events";
import { CITIES_SEED } from "@/data/cities-seed";
import { eventDateLabel, todayParis, upcomingCityEvents } from "@/lib/city-events";
import { isAgendaIndexable } from "@/lib/fr-index-policy";

export type AgendaKind =
  | "festival" | "salon" | "marche" | "sport" | "expo"
  | "spectacle" | "concert" | "cinema" | "visite" | "conference";

export interface AgendaEvent {
  /** Identifiant OpenAgenda. */
  id: string;
  title: string;
  /** Premier jour, `YYYY-MM-DD`, date locale du lieu. */
  start: string;
  /** Heure locale `HH:MM`, absente quand la fiche ne donne qu'une période. */
  time?: string;
  /** Dernier jour, quand il diffère du premier. */
  end?: string;
  /** Nombre de dates séparées. Absent : du premier au dernier jour sans coupure. */
  dates?: number;
  venue: string;
  free?: boolean;
  /** Tel qu'annoncé (« de 39 à 45 € »), ou « payant » quand le montant n'est pas lisible. */
  price?: string;
  kind: AgendaKind;
  /** La nature se lit dans le titre : on peut l'afficher. Sinon elle ne sert qu'au tri. */
  label?: boolean;
  score: number;
  url: string;
}

interface AgendaFile {
  meta: { refreshedAt: string; source: string; licence: string; datasetUrl: string };
  cities: Record<string, { on: string; events: AgendaEvent[] }>;
}

const FILE = RAW as unknown as AgendaFile;

export const AGENDA_REFRESHED_AT = FILE.meta.refreshedAt;
export const AGENDA_DATASET_URL = FILE.meta.datasetUrl;

export const AGENDA_KIND_LABEL: Record<AgendaKind, string> = {
  festival: "Festival",
  salon: "Salon, foire",
  marche: "Marché",
  sport: "Sport",
  expo: "Exposition",
  spectacle: "Spectacle",
  concert: "Concert",
  cinema: "Cinéma",
  visite: "Visite",
  conference: "Rencontre",
};

const lastDay = (e: AgendaEvent) => e.end ?? e.start;

/** Événements relevés pour une ville et pas encore terminés, par date. */
export function agendaFeed(slug: string, now = new Date()): AgendaEvent[] {
  const today = todayParis(now);
  return (FILE.cities[slug]?.events ?? []).filter((e) => lastDay(e) >= today);
}

const words = (s: string) =>
  new Set(
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3 && !/^(20\d\d|avec|dans|pour|salon|festival|concert|spectacle|edition)$/.test(w)),
  );

/** Le même rendez-vous, saisi à la main d'un côté et relevé de l'autre. */
function isSameEvent(own: CityEvent, e: AgendaEvent, cityName: string): boolean {
  if ((own.end ?? own.start).slice(0, 10) < e.start || own.start.slice(0, 10) > lastDay(e)) return false;
  const city = words(cityName);
  const [a, b] = [words(own.title), words(e.title)].map((set) => [...set].filter((w) => !city.has(w)));
  const shared = a.filter((w) => b.includes(w)).length;
  return shared >= 2 || (shared === 1 && Math.min(a.length, b.length) === 1);
}

export interface CityAgendaView {
  /** Événements saisis à la main et vérifiés : toujours en premier. */
  own: CityEvent[];
  /** Relevé OpenAgenda, sans ce qui figure déjà dans `own`. */
  feed: AgendaEvent[];
  /** Même réponse que le Worker et le sitemap (`isAgendaIndexable`). */
  indexable: boolean;
  /** Jour du relevé de cette ville. */
  refreshedAt: string | null;
}

export function cityAgendaView(slug: string, cityName: string, now = new Date()): CityAgendaView {
  const own = upcomingCityEvents(slug, now);
  return {
    own,
    feed: agendaFeed(slug, now).filter((e) => !own.some((o) => isSameEvent(o, e, cityName))),
    indexable: isAgendaIndexable(slug, now),
    refreshedAt: FILE.cities[slug]?.on ?? null,
  };
}

const hourLabel = (time: string) => {
  const [h, m] = time.split(":");
  return m === "00" ? `${Number(h)} h` : `${Number(h)} h ${m}`;
};

const day = (iso: string) => eventDateLabel({ start: iso }, "fr");

/**
 * « samedi 16 janvier 2027 · 20 h », « du mardi 16 au dimanche 21 février 2027 »,
 * « jusqu'au dimanche 21 mars 2027 » quand c'est commencé, et pour des dates
 * séparées « samedi 2 janvier 2027 · 16 h 35, puis dimanche 17 janvier 2027 ».
 */
export function agendaDateLabel(e: AgendaEvent, now = new Date()): string {
  const today = todayParis(now);
  const time = e.time ? ` · ${hourLabel(e.time)}` : "";
  if (!e.end) return day(e.start) + time;
  if (e.dates === undefined) {
    return e.start < today ? `jusqu'au ${day(e.end)}` : eventDateLabel({ start: e.start, end: e.end }, "fr");
  }
  // Dates séparées. La première est passée : on ne sait plus laquelle est la
  // prochaine sans ouvrir la fiche, sauf quand il n'en reste forcément qu'une.
  if (e.start < today) return e.dates === 2 ? day(e.end) : `plusieurs dates jusqu'au ${day(e.end)}`;
  if (e.dates === 2) return `${day(e.start)}${time}, puis ${day(e.end)}`;
  return `${day(e.start)}${time}, puis ${e.dates - 1} autres dates jusqu'au ${day(e.end)}`;
}

/** « Gratuit », « Payant », « de 39 à 45 € », ou rien quand la fiche ne le dit pas. */
export function agendaPriceLabel(e: AgendaEvent): string | null {
  if (e.free) return "Gratuit";
  if (!e.price) return null;
  return e.price === "payant" ? "Payant" : e.price;
}

/** Villes dont l'agenda est ouvert à l'index, par ordre alphabétique. */
export function citiesWithAgenda(now = new Date()): Array<{ slug: string; name: string; count: number }> {
  return CITIES_SEED.filter((c) => isAgendaIndexable(c.slug, now))
    .map((c) => ({ slug: c.slug, name: c.name, count: agendaFeed(c.slug, now).length }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

export interface NationalEvent extends AgendaEvent {
  city: { slug: string; name: string };
}

/** Un marché de quartier a sa place sur la page de sa ville, pas dans une
 *  sélection nationale. */
const MIN_NATIONAL_SCORE = 6;

const headline = (title: string) => title.split(" · ")[0].toLowerCase();

/**
 * Les rendez-vous les plus marquants entre deux jours, toutes villes
 * confondues : meilleur score d'abord, une seule ville par tournée, et une
 * pénalité pour chaque ville et chaque nature déjà servies, sans quoi la liste
 * ne serait que Paris et des concerts.
 */
export function nationalAgenda(
  { from, to, limit, skip = [], ongoing = false }: {
    from: string;
    to: string;
    limit: number;
    skip?: NationalEvent[];
    /** Garder aussi ce qui a commencé avant `from` et n'est pas fini. */
    ongoing?: boolean;
  },
): NationalEvent[] {
  const pool: NationalEvent[] = [];
  for (const c of CITIES_SEED) {
    for (const e of FILE.cities[c.slug]?.events ?? []) {
      if (e.score < MIN_NATIONAL_SCORE || e.start > to || lastDay(e) < from) continue;
      if (e.start >= from || ongoing) pool.push({ ...e, city: { slug: c.slug, name: c.name } });
    }
  }
  const seen = new Set(skip.map((e) => headline(e.title)));
  const cities = new Map<string, number>();
  const kinds = new Map<string, number>();
  const family = (e: AgendaEvent) => (e.kind === "concert" ? "spectacle" : e.kind);
  const value = (e: NationalEvent) =>
    e.score - 2 * (cities.get(e.city.slug) ?? 0) - 0.8 * (kinds.get(family(e)) ?? 0);
  const out: NationalEvent[] = [];
  while (out.length < limit) {
    let best: NationalEvent | null = null;
    for (const e of pool) {
      if (seen.has(headline(e.title))) continue;
      if (!best || value(e) > value(best)) best = e;
    }
    if (!best) break;
    out.push(best);
    seen.add(headline(best.title));
    cities.set(best.city.slug, (cities.get(best.city.slug) ?? 0) + 1);
    kinds.set(family(best), (kinds.get(family(best)) ?? 0) + 1);
  }
  return out.sort((a, b) => (a.start + (a.time ?? "")).localeCompare(b.start + (b.time ?? "")) || a.id.localeCompare(b.id));
}
