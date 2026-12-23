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
const byScore = (a: SeedCity, b: SeedCity) =>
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
  best: { label: string; score: number };
  worst: { label: string; score: number };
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
  const axes = AXES.map((k) => ({ label: AXIS_LABEL[k], score: c.scores[k] })).sort((a, b) => b.score - a.score);
  return {
    slug: c.slug,
    name: c.name,
    score: c.scores.global,
    population: c.population,
    nationalRank: rankIn(c, CITIES_SEED),
    rentT2: getHousing(c.slug)?.avgRentT2 ?? null,
    best: axes[0],
    worst: axes[axes.length - 1],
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
