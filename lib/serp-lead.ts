/**
 * Petites briques pour les titres, descriptions et premières phrases qui citent un chiffre
 * rendu (2026-12-22). Zéro import : utilisable partout.
 */

/** « 8,4 » : une décimale, virgule française. */
export const fr1 = (n: number): string => n.toFixed(1).replace(".", ",");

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
