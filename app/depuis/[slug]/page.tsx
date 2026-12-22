import type { Metadata } from "next";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import Link from "@/components/AppLink";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  ORIGIN_SLUGS,
  getOriginCity,
  cityCommuteAll,
  type CityCommute,
} from "@/lib/city-commute";
import { scoreColor, formatScore } from "@/lib/utils";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CITIES_SEED, type CitySeed } from "@/data/cities-seed";
import { haversineKm } from "@/lib/distances";
import { pathAlternates } from "@/lib/i18n";
import { firstFitting, fr1, joinFr } from "@/lib/serp-lead";

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ORIGIN_SLUGS.map((slug) => ({ slug }));
}

// Villes à moins de 200 km à vol d'oiseau, hors banlieue immédiate (30 km), la mieux notée d'abord.
// Une distance se vérifie ; les durées de lib/city-commute.ts sont des estimations théoriques, donc
// ni le titre ni la description n'en citent une.
const NEAR_MIN_KM = 30;
const NEAR_MAX_KM = 200;

function nearbyByScore(origin: CitySeed): Array<{ city: CitySeed; km: number }> {
  return CITIES_SEED.filter((c) => c.slug !== origin.slug)
    .map((city) => ({
      city,
      km: Math.round(
        haversineKm(
          { lat: origin.latitude, lon: origin.longitude },
          { lat: city.latitude, lon: city.longitude },
        ),
      ),
    }))
    .filter((x) => x.km >= NEAR_MIN_KM && x.km <= NEAR_MAX_KM)
    .sort((a, b) => b.city.scores.global - a.city.scores.global || a.km - b.km);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = getOriginCity(slug);
  if (!city) return {};
  const near = nearbyByScore(city);
  const picks = (n: number) => joinFr(near.slice(0, n).map((x) => `${x.city.name} (${x.km} km)`));
  return {
    title: firstFitting([
      `Week-end depuis ${city.name} : ${near.length} villes à 200 km max (2027)`,
      `Week-end depuis ${city.name} : ${near.length} villes à 200 km max`,
      `Où partir en week-end depuis ${city.name} ?`,
    ]),
    description: firstFitting(
      [
        `Où partir en week-end depuis ${city.name} ? ${picks(4)} : des villes bien notées à moins de 200 km, avec leur note.`,
        `Où partir en week-end depuis ${city.name} ? ${picks(3)} : des villes bien notées à moins de 200 km, avec leur note.`,
        `Où partir en week-end depuis ${city.name} ? ${picks(3)}, avec leur note.`,
      ],
      165,
    ),
    alternates: pathAlternates(`/depuis/${slug}`, `/weekend-getaways/${slug}`),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: ["/opengraph-image"],
      title: `Depuis ${city.name} · Destinations week-end France 2027`,
      description: `Destinations week-end depuis ${city.name} — temps de trajet estimé pour 500+ villes françaises.`,
    },
  };
}

const BUCKETS = [
  { max: 60, label: "Moins d'1 heure", tone: "text-emerald-700 bg-emerald-100 border-emerald-300" },
  { max: 90, label: "1 h à 1 h 30", tone: "text-lime-700 bg-lime-100 border-lime-300" },
  { max: 120, label: "1 h 30 à 2 h", tone: "text-amber-700 bg-amber-100 border-amber-300" },
  { max: 180, label: "2 h à 3 h", tone: "text-orange-700 bg-orange-100 border-orange-300" },
  { max: 300, label: "3 h à 5 h", tone: "text-red-700 bg-red-100 border-red-300" },
] as const;

const SOURCE_LABEL: Record<CityCommute["source"], string> = {
  "via-paris": "Via Paris",
  "direct-rail": "Rail, théorique",
  road: "Route, estimée",
  unavailable: "—",
};

export default async function DepuisSlugPage({ params }: Props) {
  const { slug } = await params;
  const origin = getOriginCity(slug);
  if (!origin) notFound();

  const all = cityCommuteAll(slug);
  const near = nearbyByScore(origin);
  const nearTop = near.slice(0, 8);
  const leadCities = near.slice(0, 3); // des exemples (« dont »), pas un podium

  const grouped = BUCKETS.map((b, i) => {
    const prevMax = i === 0 ? 0 : BUCKETS[i - 1].max;
    return {
      bucket: b,
      items: all.filter((x) => x.commute.minutes > prevMax && x.commute.minutes <= b.max),
    };
  });

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Depuis votre ville", path: "/depuis" },
    { name: origin.name, path: `/depuis/${slug}` },
  ]);

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <Navbar />

      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <nav className="text-xs text-[var(--text-tertiary)] mb-3">
          <Link href="/" className="hover:underline">Accueil</Link>
          <span className="mx-1">›</span>
          <Link href="/depuis" className="hover:underline">Depuis votre ville</Link>
          <span className="mx-1">›</span>
          <span>{origin.name}</span>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          Où partir en week-end depuis {origin.name} ?
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] max-w-3xl">
          À moins de 200 km de {origin.name} à vol d&apos;oiseau, {near.length} villes de notre base, dont{" "}
          {leadCities.map((x, i) => (
            <span key={x.city.slug}>
              {i > 0 ? (i === leadCities.length - 1 ? " et " : ", ") : ""}
              <Link href={`/villes/${x.city.slug}`} className="font-semibold text-[var(--accent)] hover:underline">
                {x.city.name}
              </Link>{" "}
              ({x.km} km, {fr1(x.city.scores.global)}/10)
            </span>
          ))}
          , parmi les mieux notées en qualité de vie.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Badge>{all.length} destinations</Badge>
          <Badge>Durées théoriques, à vérifier</Badge>
          <Badge>
            <Link href={`/villes/${slug}`} className="hover:underline">
              Voir {origin.name} →
            </Link>
          </Badge>
        </div>

        <h2 className="mt-8 text-xl font-semibold text-[var(--text-primary)]">
          Les mieux notées à moins de 200 km
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {nearTop.map(({ city, km }) => (
            <li key={city.slug}>
              <Link
                href={`/villes/${city.slug}`}
                className="flex items-baseline justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-3 hover:border-[var(--accent)]/40"
              >
                <span className="min-w-0">
                  <span className="font-semibold text-[var(--text-primary)]">{city.name}</span>{" "}
                  <span className="text-xs text-[var(--text-secondary)]">{km} km · {city.region}</span>
                </span>
                <span className={`font-mono-data text-sm font-bold ${scoreColor(city.scores.global)}`}>
                  {fr1(city.scores.global)}/10
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-[var(--text-tertiary)]">
          Distances à vol d&apos;oiseau ; la route est plus longue. Notes de qualité de vie sur 10
          (10 = le meilleur), à note égale la plus proche d&apos;abord.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-[var(--text-primary)]">
          Toutes les destinations par durée estimée
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-3xl">
          Ces durées sont calculées à partir de la distance, pas lues dans un horaire : une ligne directe
          n&apos;existe pas toujours, et le trajet réel peut être bien plus long.
        </p>

        {grouped.map(({ bucket, items }) =>
          items.length === 0 ? null : (
            <div key={bucket.label} className="mt-10">
              <div className="flex items-baseline justify-between gap-3 mb-3">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">{bucket.label}</h3>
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
                      <th className="px-3 py-2 text-right hidden md:table-cell">Mode</th>
                      <th className="px-3 py-2 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(({ city, commute }: { city: CitySeed; commute: CityCommute }) => (
                      <tr key={city.slug} className="border-b border-[var(--border)] hover:bg-[var(--bg-surface)]">
                        <td className="px-3 py-2 text-sm">
                          <Link href={`/villes/${city.slug}`} className="font-medium text-[var(--text-primary)] hover:underline">
                            {city.name}
                          </Link>
                        </td>
                        <td className="px-3 py-2 text-sm text-[var(--text-secondary)] hidden sm:table-cell">
                          {city.region ?? "—"}
                        </td>
                        <td className="px-3 py-2 text-right text-sm font-mono-data font-semibold tabular-nums">
                          {commute.display}
                        </td>
                        <td className="px-3 py-2 text-right text-[11px] text-[var(--text-tertiary)] hidden md:table-cell">
                          {SOURCE_LABEL[commute.source]}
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

        <p className="mt-10 text-xs text-[var(--text-tertiary)] max-w-3xl">
          Temps estimés. Mode retenu : le plus rapide entre un train direct théorique (distance à vol
          d&apos;oiseau à 220 km/h + 20 min), un trajet via Paris (les deux trajets vers Paris + 30 min de
          correspondance) et la route (distance × 1,25 à 85 km/h).
          Source : oui.sncf juin 2025 pour les gares principales. Vérifiez les horaires SNCF avant de
          planifier un déplacement.
        </p>
      </section>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 pb-10">

        <FeedbackWidget />

      </div>

      <Footer />
    </main>
  );
}
