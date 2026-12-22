import { SEO_PAIRS } from "@/lib/comparer-pairs";

/**
 * Paires qui ont une page /comparer, sous la forme `a:b,c;d:e`. Serveur seulement :
 * lib/comparer-pairs.ts importe le seed. Lue par ResumeCities, qui ne propose jamais une paire
 * absente de cette liste (`dynamicParams = false` : ce serait un 404).
 */
export const PAIR_INDEX: string = (() => {
  const by = new Map<string, string[]>();
  for (const [a, b] of SEO_PAIRS) by.set(a, [...(by.get(a) ?? []), b]);
  return [...by].map(([a, bs]) => `${a}:${bs.join(",")}`).join(";");
})();
