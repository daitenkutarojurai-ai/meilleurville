import { CITIES_SEED, type CitySeed } from "@/data/cities-seed";
import { HOUSING } from "@/data/housing";
import { deptToSlug } from "@/lib/dept-slug";
import { inMetropolitanBox } from "@/lib/france-map-geo";
import { cityPropertyPrices } from "@/lib/property-prices";

// Server-only projection for the 3D map of departments (components/ReliefFrance).
// One row per Insee department code of mainland France and Corsica. The two
// authorities of the Rhône (Métropole de Lyon and Rhône) share code 69, so they
// share one volume, linked to the one with the most cities.

export type ReliefMetric = "price" | "rent" | "sun" | "score";

export interface ReliefDept {
  code: string;
  name: string;
  slug: string;
  cities: number;
  /** null: no published figure (Alsace and Moselle are not in the DVF files). */
  values: Record<ReliefMetric, number | null>;
}

const mean = (v: number[]) => (v.length ? v.reduce((s, x) => s + x, 0) / v.length : null);
const round = (v: number | null, step: number) => (v === null ? null : Math.round(v / step) * step);

/** Median flat prices of the cities, weighted by their number of sales. */
function flatPrice(cities: CitySeed[]): number | null {
  let sum = 0, sales = 0;
  for (const c of cities) {
    const a = cityPropertyPrices(c.slug)?.apartment;
    if (!a?.medianM2) continue;
    sum += a.medianM2 * a.sales;
    sales += a.sales;
  }
  return sales ? sum / sales : null;
}

function build(): ReliefDept[] {
  const groups = new Map<string, CitySeed[]>();
  for (const c of CITIES_SEED) {
    if (!inMetropolitanBox(c.longitude, c.latitude)) continue;
    const code = c.inseeCode.slice(0, 2);
    groups.set(code, [...(groups.get(code) ?? []), c]);
  }
  return [...groups].sort(([a], [b]) => (a < b ? -1 : 1)).map(([code, cities]) => {
    const names = [...new Set(cities.map((c) => c.department))]
      .map((n) => ({ n, k: cities.filter((c) => c.department === n).length }))
      .sort((a, b) => b.k - a.k);
    return {
      code,
      name: code === "69" ? "Rhône" : names[0].n,
      slug: deptToSlug(names[0].n),
      cities: cities.length,
      values: {
        price: round(flatPrice(cities), 10),
        rent: round(mean(cities.flatMap((c) => HOUSING[c.slug]?.avgRentT2 ?? [])), 5),
        sun: round(mean(cities.flatMap((c) => c.sunshinedays ?? [])), 10),
        score: Math.round((mean(cities.map((c) => c.scores.global)) ?? 0) * 100) / 100,
      },
    };
  });
}

export const RELIEF_DEPTS: ReliefDept[] = build();
