/**
 * Palmarès 2027 par département : la ville la mieux notée de chaque département.
 * Une seule source pour la page `/departements`, l'espace presse et les CSV
 * (`scripts/export-presse-palmares.ts`), pour qu'ils ne puissent pas diverger.
 *
 * Règle des ex æquo : les notes se comparent à une décimale, comme elles s'affichent.
 * Deux villes à 7,4 partagent la même place, aucune n'est présentée devant l'autre.
 */
import { CITIES_SEED } from "@/data/cities-seed";
import { getHousing } from "@/data/housing";
import { deptNumber, deptToSlug } from "@/lib/dept-slug";
import { inDepartement, ofCity } from "@/lib/place-prep";
import { fr1, joinFr } from "@/lib/serp-lead";

type SeedCity = (typeof CITIES_SEED)[number];
type Axis = "life" | "safety" | "cost" | "transport" | "nature" | "culture" | "schools" | "remoteWork";

export const AXIS_LABEL: Record<Axis, string> = {
  life: "qualité de vie",
  safety: "sécurité",
  cost: "coût de la vie",
  transport: "transports",
  nature: "nature",
  culture: "culture",
  schools: "écoles",
  remoteWork: "télétravail",
};
const AXES = Object.keys(AXIS_LABEL) as Axis[];

const tenth = (n: number) => Math.round(n * 10);
/** Ordre du palmarès : note affichée (une décimale), puis alphabet pour les ex æquo. */
export const byScore = (a: SeedCity, b: SeedCity) =>
  tenth(b.scores.global) - tenth(a.scores.global) || a.name.localeCompare(b.name, "fr");

/** Place d'une ville dans une liste, ex æquo compris : 1 + nombre de villes strictement mieux notées. */
export function rankIn(city: SeedCity, cities: readonly SeedCity[]): number {
  const s = tenth(city.scores.global);
  return 1 + cities.filter((c) => tenth(c.scores.global) > s).length;
}

export interface PalmaresCity {
  slug: string;
  name: string;
  score: number;
  population: number;
  nationalRank: number;
  rentT2: number | null;
  best: { label: string; labels: string[]; score: number };
  worst: { label: string; labels: string[]; score: number };
}

export interface PalmaresDept {
  dept: string;
  slug: string;
  num: string;
  region: string;
  /** Nombre de villes suivies dans le département (pas le nombre de communes). */
  count: number;
  /** Une ville, ou plusieurs quand la première place est partagée. */
  leaders: PalmaresCity[];
  /** Villes suivantes, jusqu'à la troisième place comprise. */
  next: PalmaresCity[];
}

function toCity(c: SeedCity): PalmaresCity {
  // Critères ex æquo : tous cités (« qualité de vie et écoles »), jamais un seul au hasard de l'ordre.
  const tier = (score: number) => {
    const labels = AXES.filter((k) => tenth(c.scores[k]) === tenth(score)).map((k) => AXIS_LABEL[k]);
    return { label: joinFr(labels), labels, score };
  };
  const values = AXES.map((k) => c.scores[k]);
  return {
    slug: c.slug,
    name: c.name,
    score: c.scores.global,
    population: c.population,
    nationalRank: rankIn(c, CITIES_SEED),
    rentT2: getHousing(c.slug)?.avgRentT2 ?? null,
    best: tier(Math.max(...values)),
    worst: tier(Math.min(...values)),
  };
}

export function palmaresDepartements(): PalmaresDept[] {
  const groups = new Map<string, SeedCity[]>();
  for (const c of CITIES_SEED) groups.set(c.department, [...(groups.get(c.department) ?? []), c]);
  return [...groups.entries()]
    .map(([dept, list]) => {
      const cities = [...list].sort(byScore);
      return {
        dept,
        slug: deptToSlug(dept),
        num: deptNumber(dept, cities[0].inseeCode),
        region: cities[0].region,
        count: cities.length,
        leaders: cities.filter((c) => rankIn(c, cities) === 1).map(toCity),
        next: cities.filter((c) => rankIn(c, cities) > 1 && rankIn(c, cities) <= 3).map(toCity),
      };
    })
    .sort((a, b) => a.dept.localeCompare(b.dept, "fr"));
}

/** Dans une phrase locale, « Saint-Pierre (La Réunion) » se lit « Saint-Pierre ». */
const short = (name: string) => name.replace(/ \([^)]*\)$/, "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const rent = (c: PalmaresCity) => (c.rentT2 ? `${c.rentT2.toLocaleString("fr-FR").replace(/\s/g, " ")} €` : "non estimé");

/** Le paragraphe à reprendre : le même mot pour mot sur la page du département et dans le kit presse. */
export function palmaresParagraph(d: PalmaresDept): string {
  const where = cap(inDepartement(d.dept));
  const [a] = d.leaders;
  if (d.count === 1) {
    return `${where}, une seule ville est suivie : ${short(a.name)}, notée ${fr1(a.score)}/10. Il n'y a donc pas de classement à annoncer.`;
  }
  const others = d.next.map((c) => `${short(c.name)} (${fr1(c.score)})`);
  const suite = others.length ? ` ${others.length > 1 ? "Suivent" : "Vient ensuite"} ${joinFr(others)}.` : "";
  if (d.leaders.length > 1) {
    return `${where}, la première place est partagée : ${joinFr(d.leaders.map((c) => short(c.name)))} obtiennent ${fr1(a.score)}/10, sur ${d.count} villes suivies.${suite} Loyer estimé d'un T2 : ${joinFr(d.leaders.map((c) => `${rent(c)} pour ${short(c.name)}`))}.`;
  }
  return `${where}, ${short(a.name)} arrive en tête des ${d.count} villes suivies, avec ${fr1(a.score)}/10.${suite} Meilleure note ${ofCity(short(a.name))} : ${a.best.label} (${fr1(a.best.score)}). La plus basse : ${a.worst.label} (${fr1(a.worst.score)}). Loyer estimé d'un T2 : ${rent(a)}.`;
}
