// Mise en forme commune aux articles : nombres à la française, liens de fiche, rangs avec ex æquo.
import type { City } from "@/lib/types";
import type { Cell } from "@/lib/articles/types";

const NBSP = "\u00a0";
const NNBSP = "\u202f";

/** 1 501,94 → « 1 502 » (espace fine insécable des milliers). */
export const int = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/\s/g, NNBSP);

/** 7.1 → « 7,1 ». */
export const dec = (n: number, digits = 1) =>
  n.toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace(/\s/g, NNBSP);

export const euro = (n: number) => `${int(n)}${NBSP}€`;
export const km = (n: number) => `${int(n)}${NBSP}km`;
export const pct = (n: number, digits = 0) => `${dec(n, digits)}${NBSP}%`;
export const note = (n: number) => `${dec(n)}/10`;
/** « 0,7 point », « 2,1 points » (le pluriel commence à 2 en français). */
export const points = (n: number) => `${dec(Math.abs(n))} point${Math.abs(n) >= 2 ? "s" : ""}`;

/** « 1re », « 2e », « 353e ». */
export const ordinal = (n: number) => (n === 1 ? "1re" : `${int(n)}e`);

export const cityCell = (c: Pick<City, "slug" | "name">): Cell => ({ text: c.name, href: `/villes/${c.slug}` });

/** « Lyon, Nantes et Bordeaux ». */
export function andList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;
}

/**
 * Rang de compétition d'une note : nombre de villes strictement mieux notées, plus un. Deux villes
 * à la même note ont le même rang (convention du site : un rang ne départage pas ce que la note ne
 * départage pas).
 */
export function rankOf(value: number, all: readonly number[]): number {
  let better = 0;
  for (const v of all) if (v > value) better++;
  return better + 1;
}

/** « en Bretagne », « dans le Grand Est », « dans les Hauts-de-France ». */
export { inRegion } from "@/lib/place-prep";

export function median(values: readonly number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Quantile par interpolation linéaire, p entre 0 et 1. */
export function quantile(values: readonly number[], p: number): number {
  const s = [...values].sort((a, b) => a - b);
  const pos = (s.length - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}
