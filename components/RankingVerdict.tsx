// Réponse en une ligne, lisible au premier écran de /classements/<slug> (et /rankings/<slug> côté EN).
// Composant serveur, zéro JS. Les notes sont celles du classement (getRankedCities), à une décimale ;
// un ex æquo en tête est dit comme tel, jamais départagé en silence.

import Link from "@/components/AppLink";
import { comparePairSlug } from "@/lib/comparer-pairs";

type Entry = { city: { slug: string; name: string }; score: number };

const f1 = (n: number, fr: boolean) => n.toFixed(1).replace(".", fr ? "," : ".");

export function RankingVerdict({
  top,
  total,
  locale = "fr",
}: {
  top: Entry[];
  total: number;
  locale?: "fr" | "en";
}) {
  if (top.length < 3) return null;
  const fr = locale === "fr";
  const cityPath = fr ? "villes" : "cities";
  const [a, b, c] = top;
  const tied = f1(a.score, fr) === f1(b.score, fr);
  const pair = comparePairSlug(a.city.slug, b.city.slug);
  const pairHref = pair ? `/${fr ? "comparer" : "compare"}/${pair}` : null;

  return (
    <div className="mx-auto mt-8 max-w-3xl text-left" role="region" aria-label={fr ? "En bref" : "In short"}>
      <div className="rounded-2xl bg-white p-5 ring-1 ring-[var(--accent)]/20 shadow-[0_14px_36px_-20px_rgba(79,70,229,0.55)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-hover)]">
          {fr ? "En bref" : "In short"}
        </p>
        <p className="mt-1 text-base sm:text-lg text-[var(--text-primary)]">
          {fr ? (
            <>
              <Link href={`/villes/${a.city.slug}`} className="font-bold text-[var(--accent)] hover:underline">{a.city.name}</Link>
              {tied ? " et " : " arrive en tête, devant "}
              <Link href={`/villes/${b.city.slug}`} className="font-bold text-[var(--accent)] hover:underline">{b.city.name}</Link>
              {tied
                ? ` sont à égalité à ${f1(a.score, fr)}/10`
                : ` et `}
              {!tied && (
                <Link href={`/villes/${c.city.slug}`} className="font-bold text-[var(--accent)] hover:underline">{c.city.name}</Link>
              )}
              {tied ? `, ${c.city.name} suit (${f1(c.score, fr)}/10).` : ` (${f1(a.score, fr)}/10 contre ${f1(b.score, fr)} et ${f1(c.score, fr)}).`}
            </>
          ) : (
            <>
              <Link href={`/${cityPath}/${a.city.slug}`} className="font-bold text-[var(--accent)] hover:underline">{a.city.name}</Link>
              {tied ? " and " : " comes first, ahead of "}
              <Link href={`/${cityPath}/${b.city.slug}`} className="font-bold text-[var(--accent)] hover:underline">{b.city.name}</Link>
              {tied ? ` tie at ${f1(a.score, fr)}/10; ` : " and "}
              {!tied && (
                <Link href={`/${cityPath}/${c.city.slug}`} className="font-bold text-[var(--accent)] hover:underline">{c.city.name}</Link>
              )}
              {tied ? `${c.city.name} follows (${f1(c.score, fr)}/10).` : ` (${f1(a.score, fr)}/10 vs ${f1(b.score, fr)} and ${f1(c.score, fr)}).`}
            </>
          )}
        </p>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          {fr
            ? `${total} villes notées sur 10 ; 10 = meilleur pour ce classement.`
            : `${total} cities scored out of 10; 10 = best for this ranking.`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <a href="#classement-complet" className="rounded-full bg-[var(--accent)] px-3 py-1.5 font-semibold text-white">
            {fr ? "Voir tout le classement" : "See the full ranking"}
          </a>
          {pairHref && (
            <Link href={pairHref} className="rounded-full bg-[var(--bg-canvas)] px-3 py-1.5 font-semibold text-[var(--accent)] ring-1 ring-[var(--accent)]/25">
              {fr ? `Comparer ${a.city.name} et ${b.city.name}` : `Compare ${a.city.name} and ${b.city.name}`}
            </Link>
          )}
          <Link href={`/${cityPath}/${a.city.slug}#discussions`} className="rounded-full bg-[var(--bg-canvas)] px-3 py-1.5 font-semibold text-[var(--accent)] ring-1 ring-[var(--accent)]/25">
            {fr ? `Vous y vivez ? Donnez votre avis` : `Live there? Share your view`}
          </Link>
        </div>
      </div>
    </div>
  );
}
