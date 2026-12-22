"use client";

/**
 * « Reprendre » : les dernières villes ouvertes sur cet appareil, pour un visiteur qui revient.
 * Rien dans le HTML statique et rien pour une première visite (donc aucun décalage de mise en page).
 * <aside> et non <section> : les bandes automatiques de globals.css comptent les sections de <main>.
 */
import { useSyncExternalStore } from "react";
import Link from "@/components/AppLink";
import {
  clearRecentCities,
  recentCitiesServerSnapshot,
  recentCitiesSnapshot,
  subscribeRecentCities,
  type RecentCity,
} from "@/lib/recent-cities";

/** Première paire des villes récentes qui a une page, dans l'ordre où la page existe. */
function findPair(recent: RecentCity[], pairs: string): [RecentCity, RecentCity] | null {
  if (recent.length < 2) return null;
  const index = new Map(
    pairs.split(";").map((row) => {
      const [a, bs = ""] = row.split(":");
      return [a, bs.split(",")] as const;
    }),
  );
  for (let i = 0; i < recent.length; i++) {
    for (let j = i + 1; j < recent.length; j++) {
      const [x, y] = [recent[i], recent[j]];
      if (index.get(x.slug)?.includes(y.slug)) return [x, y];
      if (index.get(y.slug)?.includes(x.slug)) return [y, x];
    }
  }
  return null;
}

export function ResumeCities({ pairs, locale = "fr" }: { pairs: string; locale?: "fr" | "en" }) {
  const recent = useSyncExternalStore(subscribeRecentCities, recentCitiesSnapshot, recentCitiesServerSnapshot);
  if (recent.length === 0) return null;

  const en = locale === "en";
  const pair = findPair(recent, pairs);

  return (
    <aside aria-labelledby="reprendre-titre" className="band band-lilac">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="reprendre-titre" className="text-base font-bold text-[var(--text-primary)]">
            {en ? "Pick up where you left off" : "Reprendre où vous en étiez"}
          </h2>
          <button
            type="button"
            onClick={clearRecentCities}
            className="min-h-11 shrink-0 rounded-full px-3 text-sm font-medium text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--accent)]"
          >
            {en ? "Clear" : "Effacer"}
          </button>
        </div>
        <ul className="mt-2 flex flex-wrap gap-2">
          {recent.map((c) => (
            <li key={c.slug} className="min-w-0">
              <Link
                href={en ? `/cities/${c.slug}` : `/villes/${c.slug}`}
                className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-[var(--text-primary)] ring-1 ring-[#C7D2FE] transition-colors hover:text-[var(--accent)] hover:ring-[var(--accent)]"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
        {pair && (
          <Link
            href={`/${en ? "compare" : "comparer"}/${pair[0].slug}-vs-${pair[1].slug}`}
            className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            {en ? `Compare ${pair[0].name} and ${pair[1].name}` : `Comparer ${pair[0].name} et ${pair[1].name}`}
          </Link>
        )}
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          {en ? "This list stays in your browser." : "Cette liste reste dans votre navigateur."}
        </p>
      </div>
    </aside>
  );
}
