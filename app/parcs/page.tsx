import type { Metadata } from "next";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EmojiBadge } from "@/components/EmojiBadge";
import { CITIES_SEED } from "@/data/cities-seed";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CITIES_COUNT } from "@/lib/site-stats";
import { pathAlternates } from "@/lib/i18n";
import {
  cityParks,
  sortedParks,
  areaLabel,
  OSM_CREDIT,
  OSM_LICENSE_URL,
  PARKS_CITY_COUNT,
  PARKS_CITY_WITHOUT_PARKS_COUNT,
  PARKS_TOTAL,
  type CityParks,
} from "@/lib/city-parks";
import { clampMeta } from "@/lib/brand";

export const revalidate = false;

// Cards are ~2.5 kB of HTML each; the tail ships as a link index instead.
const INITIAL_VISIBLE = 60;

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://www.mavilleideale.fr";

export const metadata: Metadata = {
  title: `Parcs & espaces verts · ${PARKS_TOTAL} parcs dans ${PARKS_CITY_COUNT} villes`,
  description: clampMeta(`Les parcs, jardins publics et aires de jeux de ${PARKS_CITY_COUNT} villes françaises, référencés sur OpenStreetMap. Aire de jeux, accessibilité poussette, point d'eau — de quoi changer de parc ce week-end.`),
  alternates: pathAlternates("/parcs", "/parks"),
  openGraph: {
    // Sans `images`, un openGraph de page remplace celui hérité de la racine
    // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
    images: ["/opengraph-image"],
    title: "Parcs & espaces verts des villes françaises | MaVilleIdéale",
    description: `${PARKS_TOTAL} parcs référencés dans ${PARKS_CITY_COUNT} villes`,
  },
};

interface Row {
  slug: string;
  name: string;
  department: string;
  region: string;
  count: number;
  playgrounds: number;
  biggest: string | null;
  biggestArea: string;
}

function buildRows(): Row[] {
  const rows: Row[] = [];
  for (const city of CITIES_SEED) {
    const data = cityParks(city.slug);
    if (!data || !data.parks.length) continue;
    const top = sortedParks(data as CityParks)[0];
    rows.push({
      slug: city.slug,
      name: city.name,
      department: city.department,
      region: city.region,
      count: data.parks.length,
      playgrounds: data.parks.filter((p) => p.playground).length,
      biggest: top?.name ?? null,
      biggestArea: top ? areaLabel(top) : "",
    });
  }
  // Most parks first — this page exists to answer "where can I go instead",
  // so density of options is the useful sort, not alphabetical order.
  return rows.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));
}

export default function ParcsHubPage() {
  const rows = buildRows();
  const playgroundTotal = rows.reduce((s, r) => s + r.playgrounds, 0);

  const breadcrumb = breadcrumbJsonLd([
    { name: "MaVilleIdéale", path: "" },
    { name: "Parcs & espaces verts", path: "/parcs" },
  ]);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Villes françaises par nombre de parcs référencés",
    numberOfItems: rows.length,
    itemListElement: rows.slice(0, 50).map((r, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: r.name,
      url: `${BASE_URL}/villes/${r.slug}/parcs`,
      description: `${r.count} parcs référencés${r.playgrounds ? `, dont ${r.playgrounds} avec aire de jeux` : ""}`,
    })),
  };

  return (
    <main id="main-content" className="min-h-screen relative bg-[var(--bg-canvas)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemListJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <Navbar />

      <section className="relative overflow-hidden bg-aurora pt-20 pb-12 sm:pb-14">
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <nav className="flex items-center gap-2 text-xs text-[var(--text-tertiary)] mb-5">
            <Link href="/" className="hover:text-[var(--text-secondary)] transition-colors">Accueil</Link>
            <span>/</span>
            <span className="text-[var(--text-secondary)]">Parcs &amp; espaces verts</span>
          </nav>

          <div className="flex items-center gap-3 mb-3">
            <EmojiBadge emoji="🌳" tone="aqua" />
            <span className="inline-flex items-center rounded-full grad-head-0 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
              Espaces verts
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mb-4">
            Changer de parc, <span className="font-display gradient-text-anim italic">pour une fois</span>
          </h1>
          <p className="max-w-2xl text-[var(--text-secondary)]">
            Tourner en rond dans le même square depuis deux ans, ça arrive vite. Voici les parcs,
            jardins publics et aires de jeux référencés ville par ville — avec ce qui décide vraiment
            un samedi matin : aire de jeux, accès poussette, point d&apos;eau, ombre.
          </p>

        </div>
      </section>

      <section className="band band-indigo py-8 sm:py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { v: PARKS_TOTAL.toLocaleString("fr-FR"), l: "parcs référencés" },
              { v: rows.length, l: "villes avec un parc nommé" },
              { v: playgroundTotal.toLocaleString("fr-FR"), l: "avec aire de jeux" },
              { v: `${PARKS_CITY_COUNT} / ${CITIES_COUNT}`, l: "villes relevées sur OSM" },
            ].map((s) => (
              <div
                key={s.l}
                className="rounded-2xl bg-white px-4 py-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]"
              >
                <div className="text-2xl font-bold font-mono-data text-[#4338CA]">{s.v}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band band-sky py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-bold mb-1 gradient-text">
            Les villes, du mieux pourvu au moins pourvu
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Nombre de parcs nommés référencés dans OpenStreetMap. Un parc sans nom n&apos;est pas une
            destination : il n&apos;est pas compté.
          </p>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rows.slice(0, INITIAL_VISIBLE).map((r, i) => (
              <Link
                key={r.slug}
                href={`/villes/${r.slug}/parcs`}
                className="group rounded-2xl bg-white ring-1 ring-transparent shadow-[0_10px_28px_-18px_rgba(8,145,178,0.5)] hover:ring-[#67E8F9] hover:-translate-y-0.5 transition-all px-4 py-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                    {r.name}
                  </span>
                  <span className={`inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-2 text-xs font-bold font-mono-data grad-head-${i % 6}`}>
                    {r.count}
                  </span>
                </div>
                <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                  {r.department}
                </div>
                {r.biggest && (
                  <div className="text-xs text-[var(--text-secondary)] mt-1.5 truncate">
                    Le plus grand : {r.biggest}
                    {r.biggestArea ? ` (${r.biggestArea})` : ""}
                  </div>
                )}
                {r.playgrounds > 0 && (
                  <div className="mt-2 inline-flex items-center rounded-full bg-[#CFFAFE] px-2 py-0.5 text-[11px] font-medium text-[#0E7490]">
                    🛝 {r.playgrounds} aire{r.playgrounds > 1 ? "s" : ""} de jeux
                  </div>
                )}
              </Link>
            ))}
          </div>

          {/* The remaining cities as a plain link index rather than more cards:
              a card costs ~2.5 kB of HTML, a link ~100 B. Rendering all 296 as
              cards made this hub a 788 kB page (see CLAUDE.md § Performance
              constraints). The links stay in the static HTML, so every city is
              still crawlable and one click deep. */}
          {rows.length > INITIAL_VISIBLE && (
            <details className="mt-6 rounded-2xl bg-white px-4 py-3 shadow-[0_10px_28px_-18px_rgba(8,145,178,0.5)]">
              <summary className="cursor-pointer text-sm font-semibold text-[var(--text-primary)]">
                Les {rows.length - INITIAL_VISIBLE} autres villes référencées
              </summary>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                {rows.slice(INITIAL_VISIBLE).map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/villes/${r.slug}/parcs`}
                      className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
                    >
                      {r.name}{" "}
                      <span className="text-[var(--text-tertiary)] font-mono-data">{r.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          )}

        </div>
      </section>

      <section className="band band-lilac py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-2xl bg-white p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(124,58,237,0.45)]">
          {/* Coverage is complete (540/540 crawled) but honest about the tail:
              {PARKS_CITY_WITHOUT_PARKS_COUNT} communes ont zéro parc nommé dans
              OSM à ce jour. La page ne les cache pas — elle dit ce que la donnée
              dit, et invite à contribuer. */}
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Les {PARKS_CITY_COUNT} villes du site ont été relevées sur OpenStreetMap.
            {PARKS_CITY_WITHOUT_PARKS_COUNT > 0 && (
              <>
                {" "}
                {PARKS_CITY_WITHOUT_PARKS_COUNT}{" "}communes n&apos;ont pour l&apos;instant aucun parc
                nommé référencé : une contribution sur OSM et elles apparaîtront à la prochaine mise
                à jour de nos données.
              </>
            )}
          </p>

          {/* Le comptage de cette page et le classement plein air sont
              indépendants : l'un compte des équipements cartographiés dans OSM,
              l'autre part de l'axe nature du seed. Mesuré sur les 540 villes,
              la corrélation de rang entre les deux est quasi nulle — d'où le
              renvoi, qui ne fait pas doublon. */}
          <p className="mt-6 text-sm text-[var(--text-secondary)] leading-relaxed">
            Un parc est une destination à l&apos;intérieur de la ville. Quand la question
            devient plutôt où la journée entière se passe dehors, le classement des{" "}
            <Link
              href="/pour-qui/amateurs-de-plein-air"
              className="font-semibold text-[var(--accent)] underline decoration-[#F9A8D4] underline-offset-2 hover:decoration-[var(--accent)]"
            >
              villes faites pour vivre dehors
            </Link>{" "}
            prend le problème par l&apos;autre bout : il part du cadre naturel de la
            commune, y ajoute un air respirable et un été qui ne cloue pas à
            l&apos;intérieur, et ne compte aucun parc. Les deux lectures ne se recouvrent
            pratiquement pas — une commune à peine dotée en parcs nommés peut y figurer
            en tête, une métropole qui plafonne ici s&apos;y retrouver au milieu du corpus.
          </p>

          <p className="mt-4 text-xs text-[var(--text-tertiary)]">
            Données{" "}
            <a
              href={OSM_LICENSE_URL}
              rel="noopener noreferrer"
              target="_blank"
              className="underline hover:text-[var(--text-secondary)]"
            >
              OpenStreetMap — ODbL
            </a>
            {" · "}
            {OSM_CREDIT}. Un parc manque ? Il s&apos;ajoute directement sur OpenStreetMap, et il
            arrivera ici au relevé suivant.
          </p>
          </div>
        </div>
      </section>

      <section className="band band-white py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <FeedbackWidget />
        </div>
      </section>

      <Footer />
    </main>
  );
}
