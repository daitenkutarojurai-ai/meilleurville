// Temps de lecture des guides, calculé depuis leur texte (HQ-149).
//
// Avant le 2026-12-31, chaque guide portait un `readMinutes` tapé à la main :
// la moyenne annoncée était de 7 minutes pour un texte qui en demande 4, et
// certains guides de 570 mots affichaient « 12 min de lecture ». Le chiffre se
// calcule maintenant ici, et seulement ici, pour les guides français
// (`data/guides.ts`) comme pour les guides anglais (`data/guides-en.ts`).
//
// Ce module n'importe rien : les deux corpus l'importent, et les scripts qui
// évaluent ces corpus (`scripts/build-search-index.mjs`, `npm run integrity`)
// le chargent tel quel.

/** Vitesse de lecture retenue, en mots par minute. */
export const WORDS_PER_MINUTE = 220;

/** Ce qu'il faut d'un guide pour compter ses mots. */
export interface ReadableGuide {
  intro: string;
  sections: Array<{ heading: string; body: string }>;
}

/** Nombre de mots d'un texte. Un signe de ponctuation isolé (« ? », « : ») ne compte pas. */
export function countWords(text: string): number {
  let n = 0;
  for (const token of text.split(/\s+/)) {
    if (/[\p{L}\p{N}]/u.test(token)) n++;
  }
  return n;
}

/** Mots lus sur la page d'un guide : introduction, titres de section et corps. */
export function guideWordCount(guide: ReadableGuide): number {
  let n = countWords(guide.intro);
  for (const section of guide.sections) {
    n += countWords(section.heading) + countWords(section.body);
  }
  return n;
}

/** Minutes de lecture d'un guide, arrondies, jamais sous 1. */
export function guideReadMinutes(guide: ReadableGuide): number {
  return Math.max(1, Math.round(guideWordCount(guide) / WORDS_PER_MINUTE));
}

/**
 * Pose `readMinutes` sur chaque guide. Une valeur écrite à la main dans la
 * source est ignorée et remplacée par la valeur calculée.
 */
export function withReadMinutes<T extends ReadableGuide>(
  guides: readonly T[]
): Array<T & { readMinutes: number }> {
  return guides.map((guide) => ({ ...guide, readMinutes: guideReadMinutes(guide) }));
}
