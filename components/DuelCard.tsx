// Carte de duel du hub /comparer (FR) et /compare (EN) : les deux notes rendues
// et le gagnant sont lisibles sans ouvrir la paire. Composant serveur, zéro JS.
// Notes lues sur CITIES_SEED (valeurs rendues), jamais sur le littéral du seed.

import Link from "@/components/AppLink";
import { CITIES_SEED } from "@/data/cities-seed";
import { scoreColor } from "@/lib/utils";

const BY_SLUG = new Map(CITIES_SEED.map((c) => [c.slug, c]));

export function DuelCard({
  href,
  a,
  b,
  locale = "fr",
}: {
  href: string;
  a: string;
  b: string;
  locale?: "fr" | "en";
}) {
  const ca = BY_SLUG.get(a);
  const cb = BY_SLUG.get(b);
  if (!ca || !cb) return null;
  const fr = locale === "fr";
  const fmt = (n: number) => n.toFixed(1).replace(".", fr ? "," : ".");
  const ga = ca.scores.global;
  const gb = cb.scores.global;
  const lead = ga > gb ? ca : gb > ga ? cb : null;
  const side = (c: typeof ca) => {
    const win = lead === c;
    return (
      <span className="flex min-w-0 flex-1 flex-col items-center gap-0.5 text-center">
        <span className="max-w-full truncate text-sm font-medium text-[var(--text-primary)]">{c.name}</span>
        <span className={`font-mono-data text-lg font-bold ${scoreColor(c.scores.global)}`}>
          {fmt(c.scores.global)}
          {win && <span className="sr-only">{fr ? " (devant)" : " (ahead)"}</span>}
        </span>
        {win && (
          <span aria-hidden className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4338CA]">
            {fr ? "devant" : "ahead"}
          </span>
        )}
      </span>
    );
  };
  return (
    <Link
      href={href}
      className="group relative block overflow-hidden rounded-xl bg-white px-3 py-3 shadow-[0_10px_28px_-20px_rgba(8,145,178,0.6)] ring-1 ring-[#BAE6FD] transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-[#38BDF8]"
    >
      <span className="flex items-start gap-2">
        {side(ca)}
        <span className="mt-1 shrink-0 rounded-full grad-head-5 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">vs</span>
        {side(cb)}
      </span>
      <span className="mt-2 block text-center text-xs font-semibold text-[#4338CA] group-hover:underline">
        {fr ? "Voir le duel →" : "See the duel →"}
      </span>
    </Link>
  );
}
