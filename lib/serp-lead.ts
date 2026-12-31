/**
 * Petites briques pour les titres, descriptions et premières phrases qui citent un chiffre
 * rendu (2026-12-22). Zéro import : utilisable partout.
 */

/** « 8,4 » : une décimale, virgule française. */
export const fr1 = (n: number): string => n.toFixed(1).replace(".", ",");

/** Langue du site construit : `en` pour bestcitiesinfrance.com, `fr` sinon (même règle que `DEFAULT_LOCALE`). */
const BUILD_LOCALE: "fr" | "en" = process.env.NEXT_PUBLIC_DEFAULT_LOCALE === "en" ? "en" : "fr";

/**
 * Une décimale dans la langue de la page : « 8,4 » en français, « 8.4 » en anglais (HQ-153).
 * Un composant partagé passe sa `locale` ; sans elle, c'est la langue du site construit.
 * Le site anglais garde toujours le point, même si un composant partagé y est rendu sans
 * `locale="en"` (leur défaut est `"fr"`).
 * Pour l'affichage seulement : un calcul, un tri, un attribut SVG, une largeur CSS ou un
 * `ratingValue` de JSON-LD gardent `toFixed(1)` et son point.
 */
export const num1 = (n: number, locale: "fr" | "en" = BUILD_LOCALE): string =>
  locale === "en" || BUILD_LOCALE === "en" ? n.toFixed(1) : fr1(n);

/**
 * Un nombre affiché avec les décimales qu'il a déjà (une température du seed, une part de
 * voix) : 23.7 donne « 23,7 » en français, « 23.7 » en anglais. Même règle de langue que `num1`.
 */
export const numRaw = (n: number, locale: "fr" | "en" = BUILD_LOCALE): string =>
  locale === "en" || BUILD_LOCALE === "en" ? String(n) : String(n).replace(".", ",");

/**
 * Les `n` premiers éléments d'une liste triée, sans jamais couper une égalité : si le n-ième vaut
 * le suivant, tout son palier sort. Rend une liste vide quand la tête entière est ex æquo au-delà
 * de `n` — à l'appelant de dire alors autre chose qu'un podium.
 */
export function tieSafeHead<T>(sorted: readonly T[], value: (x: T) => number, n: number): T[] {
  if (sorted.length <= n) return [...sorted];
  const next = value(sorted[n]);
  return sorted.slice(0, n).filter((x) => value(x) !== next);
}

/** Le premier titre qui tient dans `max` caractères, sinon le dernier (le plus court attendu). */
export function firstFitting(candidates: readonly string[], max = 60): string {
  return candidates.find((c) => c.length <= max) ?? candidates[candidates.length - 1];
}

/** « A, B et C ». */
export function joinFr(parts: readonly string[]): string {
  if (parts.length < 2) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}`;
}
