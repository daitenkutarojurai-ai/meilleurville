import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { parisCommuteAll } from "@/lib/paris-commute-rankings";
import { scoreColor, formatScore } from "@/lib/utils";
import { pathAlternates } from "@/lib/i18n";
import { clampMeta } from "@/lib/brand";

// Seules les gares reliées directement à Paris ont une durée publiée ; les autres villes sont
// estimées (gare la plus proche + accès), donc le titre et la première phrase n'en citent aucune.
const DIRECT = parisCommuteAll()
  .filter((x) => x.commute.source === "direct-station")
  .sort((a, b) => a.commute.minutes - b.commute.minutes);
const DIRECT_2H = DIRECT.filter((x) => x.commute.minutes <= 120);
const timeOf = (slug: string) => DIRECT.find((x) => x.city.slug === slug)?.commute.display.replace(/^(\d+)min$/, "$1 min");
const EXAMPLES = ["reims", "lille", "tours", "rennes", "strasbourg"]
  .map((slug) => ({ slug, name: DIRECT.find((x) => x.city.slug === slug)?.city.name, time: timeOf(slug) }))
  .filter((x): x is { slug: string; name: string; time: string } => Boolean(x.name && x.time));

export const metadata: Metadata = {
  title: `${DIRECT_2H.length} villes à 2 h ou moins de Paris en train direct`,
  description: clampMeta(`${EXAMPLES.map((x) => `${x.name} ${x.time}`).join(", ")} : les villes à 1 h, 2 h ou 3 h de Paris en train, avec leur note sur 10.`, 165),
  alternates: pathAlternates("/depuis-paris", "/from-paris"),
  openGraph: {
    // Sans `images`, un openGraph de page remplace celui hérité de la racine
    // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
    images: ["/opengraph-image"],
    title: "Depuis Paris en train · Classement 2027",
    description: "Temps de trajet TGV/TER Paris ↔ chaque ville française. Estimation horaires SNCF + accès local.",
  },
};

const BUCKETS = [
  { max: 60, label: "Moins d'1 heure", tone: "text-emerald-700 bg-emerald-100 border-emerald-300" },
  { max: 90, label: "1 h à 1 h 30", tone: "text-lime-700 bg-lime-100 border-lime-300" },
  { max: 120, label: "1 h 30 à 2 h", tone: "text-amber-700 bg-amber-100 border-amber-300" },
  { max: 180, label: "2 h à 3 h", tone: "text-orange-700 bg-orange-100 border-orange-300" },
  { max: 300, label: "3 h à 5 h", tone: "text-red-700 bg-red-100 border-red-300" },
] as const;

export default function DepuisParisPage() {
  const all = parisCommuteAll().sort((a, b) => a.commute.minutes - b.commute.minutes);
  const grouped = BUCKETS.map((b, i) => {
    const prevMax = i === 0 ? 0 : BUCKETS[i - 1].max;
    return {
      bucket: b,
      items: all.filter((x) => x.commute.minutes > prevMax && x.commute.minutes <= b.max),
    };
  });

  return (
    <main id="main-content" className="min-h-screen">
      <Navbar />
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <nav className="text-xs text-[var(--text-tertiary)] mb-3">
          <Link href="/" className="hover:underline">Accueil</Link>
          <span className="mx-1">›</span>
          <Link href="/depuis" className="hover:underline">Depuis votre ville</Link>
          <span className="mx-1">›</span>
          <span>Paris</span>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          Villes à 1 h, 2 h ou 3 h de Paris en train
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] max-w-3xl">
          {DIRECT_2H.length} villes de notre base sont à 2 h ou moins de Paris en train direct :{" "}
          {EXAMPLES.map((x, i) => (
            <span key={x.slug}>
              {i > 0 ? ", " : ""}
              <Link href={`/villes/${x.slug}`} className="font-semibold text-[var(--accent)] hover:underline">{x.name}</Link>{" "}
              {x.time}
            </span>
          ))}
          . Pour les autres des {all.length} villes, la durée est estimée depuis la gare la plus proche.
          Horaires relevés en juin 2025 : vérifiez-les avant de partir.
        </p>

        <div className="mt-6 flex flex-wrap gap-2 text-xs">
          <Badge>{all.length} villes</Badge>
          <Badge>Horaires SNCF</Badge>
          <Badge>+ accès local estimé</Badge>
        </div>

        {grouped.map(({ bucket, items }) =>
          items.length === 0 ? null : (
            <div key={bucket.label} className="mt-10">
              <div className="flex items-baseline justify-between gap-3 mb-3">
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">{bucket.label}</h2>
                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${bucket.tone}`}>
                  {items.length} ville{items.length > 1 ? "s" : ""}
                </span>
              </div>
              <Card className="overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-[var(--bg-surface)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                    <tr>
                      <th className="px-3 py-2 text-left">Ville</th>
                      <th className="px-3 py-2 text-left hidden sm:table-cell">Région</th>
                      <th className="px-3 py-2 text-right">Trajet</th>
                      <th className="px-3 py-2 text-right hidden md:table-cell">Via</th>
                      <th className="px-3 py-2 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(({ city, commute }) => (
                      <tr key={city.slug} className="border-b border-[var(--border)] hover:bg-[var(--bg-surface)]">
                        <td className="px-3 py-2 text-sm">
                          <Link href={`/villes/${city.slug}`} className="font-medium text-[var(--text-primary)] hover:underline">
                            {city.name}
                          </Link>
                        </td>
                        <td className="px-3 py-2 text-sm text-[var(--text-secondary)] hidden sm:table-cell">{city.region ?? "—"}</td>
                        <td className="px-3 py-2 text-right text-sm font-mono-data font-semibold tabular-nums">
                          {commute.display}
                        </td>
                        <td className="px-3 py-2 text-right text-[11px] text-[var(--text-tertiary)] hidden md:table-cell">
                          {commute.source === "direct-station"
                            ? "Direct"
                            : commute.viaStation
                              ? `${commute.viaStation} (+${commute.accessKm} km)`
                              : "—"}
                        </td>
                        <td className={`px-3 py-2 text-right text-sm font-mono-data font-bold ${scoreColor(city.scores.global)}`}>
                          {formatScore(city.scores.global)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>
          ),
        )}

        <div className="mt-10 text-xs text-[var(--text-tertiary)]">
          Méthodologie : pour les villes gares directes Paris, durée publiée par la SNCF (Oui.sncf,
          juin 2025). Pour les autres villes, durée de la gare TGV/TER la plus proche + 0,5 min/km
          d&apos;accès local (TER ou voiture). Outre-mer / Corse : non couvert (pas de rail).
        </div>

        <h2 className="mt-12 text-xl font-semibold text-[var(--text-primary)]">
          Voir aussi
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link href="/red-flags/villes-embouteillages-quotidiens" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🚥</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Villes prises dans les bouchons</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">
                A86, A6, tunnel Fourvière : ce qui attend les navetteurs qui gardent la voiture
              </div>
            </Card>
          </Link>
          <Link href="/velo" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🚴</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Villes cyclables</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Top 30 des villes où pédaler remplace le TER</div>
            </Card>
          </Link>
          <Link href="/depuis" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🗺️</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Depuis une autre ville</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Lyon, Bordeaux, Nantes, Rennes, Lille…</div>
            </Card>
          </Link>
          <Link href="/red-flags/villes-parking-cauchemar" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🅿️</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Villes où se garer est un cauchemar</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Descendre du TGV à Saint-Malo, Bayonne ou Biarritz : le vrai temps ajouté au trajet, c&apos;est la tournée pour se garer une fois arrivé.</div>
            </Card>
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
