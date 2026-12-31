import { Metadata } from "next";
import { cityPageShareImage } from "@/lib/city-images";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { DiscussionCTA } from "@/components/DiscussionCTA";
import { Footer } from "@/components/Footer";
import { AmbientBackground } from "@/components/AmbientBackground";
import { CITIES_SEED } from "@/data/cities-seed";
import { getTransit, transitTags, type Transit } from "@/lib/transit";
import { commuteEstimate } from "@/lib/commute-estimate";
import {
  borderCommute,
  metroAccess,
  metroAccessCommute,
  airportAccessHub,
  HUB_LABEL,
} from "@/lib/profile-pages";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { cityAlternates } from "@/lib/i18n";
import { fitTitle } from "@/lib/brand";
import { fr1 } from "@/lib/serp-lead";

// ISR Reads optimization: pure SSG (no Vercel Data Cache layer).
// revalidate=false → page built once at deploy, served from static edge cache.
export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CITIES_SEED.map((c) => ({ slug: c.slug }));
}

type City = (typeof CITIES_SEED)[number];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) return {};
  const t = getTransit(slug);
  const tags = transitTags(t);
  const summary = tags.length
    ? `${tags.join(" · ")} — score transports ${fr1(city.scores.transport)}/10.`
    : `Score transports ${fr1(city.scores.transport)}/10. Réseau urbain limité, mobilité majoritairement voiture/bus.`;
  return {
    title: fitTitle(`Transports à ${city.name} · Métro, tram, TGV, vélo`),
    description: `Réseau de transports à ${city.name} : ${summary} Sans-voiture, accessibilité.`,
    alternates: cityAlternates("transports", slug),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: [cityPageShareImage(city.slug, city.name)],
      title: `Transports à ${city.name}`,
      description: summary,
    },
  };
}

const SCORE_AVG = (() => {
  const values = CITIES_SEED.map((c) => c.scores.transport);
  return +(values.reduce((a, b) => a + b, 0) / values.length).toFixed(2);
})();

function transportSummary(city: City, t: Transit): string {
  const tags = transitTags(t);
  const score = city.scores.transport;
  if (tags.includes("Métro") && tags.includes("Tramway") && tags.includes("TGV")) {
    return `${city.name} fait partie des rares villes françaises à combiner métro, tramway et desserte TGV — un cas où vivre sans voiture est non seulement possible mais souvent plus efficace.`;
  }
  if (tags.includes("Métro")) {
    return `${city.name} dispose d'un métro et d'un réseau urbain dense. Vivre sans voiture y est tout à fait viable, surtout en centre-ville et le long des lignes structurantes.`;
  }
  if (tags.includes("Tramway") && tags.includes("TGV")) {
    return `${city.name} combine un tramway moderne et une desserte TGV — bon compromis entre mobilité urbaine quotidienne et accessibilité nationale.`;
  }
  if (tags.includes("Tramway")) {
    return `${city.name} s'appuie sur un tramway moderne plus un réseau de bus. Le centre se vit bien sans voiture ; les périphéries restent dépendantes.`;
  }
  if (tags.includes("TGV")) {
    return `${city.name} est sur le réseau TGV — pratique pour Paris ou un autre hub — mais la mobilité interne reste majoritairement voiture/bus.`;
  }
  if (score >= 6) {
    return `${city.name} ne dispose ni de métro ni de tramway, mais le réseau de bus et la marchabilité du centre permettent une vie quotidienne sans voiture pour qui choisit bien son quartier.`;
  }
  return `${city.name} reste une ville où la voiture est largement nécessaire au quotidien. Privilégier un logement central pour réduire les trajets motorisés.`;
}

function findSimilarTransitCities(city: City, all: readonly City[], n = 4): City[] {
  return [...all]
    .filter((c) => c.slug !== city.slug)
    .map((c) => ({ city: c, d: Math.abs(c.scores.transport - city.scores.transport) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.city);
}

const FEATURES: Array<{ key: keyof Transit; label: string; emoji: string; desc: string }> = [
  { key: "metro", label: "Métro", emoji: "🚇", desc: "Réseau métro lourd ou léger en service." },
  { key: "tram", label: "Tramway", emoji: "🚊", desc: "Tramway moderne sur rails ou pneus." },
  { key: "rer", label: "RER", emoji: "🚆", desc: "Lignes RER A–E (Île-de-France uniquement)." },
  { key: "tgv", label: "TGV", emoji: "🚄", desc: "Service TGV inOui ou Ouigo en gare principale." },
  { key: "bhns", label: "BHNS", emoji: "🚌", desc: "Bus à haut niveau de service en site propre." },
];

export default async function TransportsPage({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();

  const t = getTransit(slug);
  const tags = transitTags(t);
  const summary = transportSummary(city, t);
  const similar = findSimilarTransitCities(city, CITIES_SEED);
  const score = city.scores.transport;
  const ce = commuteEstimate(city);
  const vsAvg = +(score - SCORE_AVG).toFixed(1);
  // Pôle d'emploi étranger le plus proche, s'il en existe un dans le champ du
  // barème frontalier. Sert à décider si le renvoi ci-dessous a un sens ici.
  const border = borderCommute(city);
  // Pôle d'emploi français le plus proche. La section ci-dessous estime le
  // trajet quotidien *dans* la ville ; ce renvoi vise l'autre trajet, celui
  // qu'on refait deux ou trois fois par semaine vers un grand bassin. Il ne
  // s'affiche que là où la navette existe : `metroAccess` tombe à 0 au-delà de
  // deux heures et demie, et `metroAccessCommute` rend `null` pour les DROM et
  // la Corse, où aucun des douze pôles ne se rejoint.
  const metroHub = metroAccess(city) > 0 ? metroAccessCommute(city) : null;
  // Plateforme aérienne la mieux placée — définie pour les 540 villes (le 0,0
  // de Saint-Laurent-du-Maroni est une mesure, pas une donnée manquante), donc
  // le renvoi est inconditionnel, à l'inverse du badge frontalier ci-dessous.
  // « La mieux placée » n'est pas « la plus proche » : le barème arbitre entre
  // le plafond de la plateforme et la distance, si bien que Compiègne prend
  // Roissy et Mulhouse l'EuroAirport plutôt qu'Entzheim.
  const airHub = airportAccessHub(city);

  // Rank by transport score
  const sorted = [...CITIES_SEED].sort((a, b) => b.scores.transport - a.scores.transport);
  const rank = sorted.findIndex((c) => c.slug === city.slug) + 1;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": `Transports à ${city.name}`,
    "about": city.name,
    "description": summary,
  };

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Villes", path: "/villes" },
    { name: city.name, path: `/villes/${slug}` },
    { name: "Transports", path: `/villes/${slug}/transports` },
  ]);

  return (
    <main id="main-content" className="min-h-screen relative">
      <AmbientBackground />
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />

      <section className="relative overflow-hidden bg-aurora pt-20 pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <nav className="flex items-center gap-2 text-xs text-[var(--text-tertiary)] mb-5">
            <Link href="/villes" className="hover:text-[var(--text-secondary)]">Villes</Link>
            <span>/</span>
            <Link href={`/villes/${slug}`} className="hover:text-[var(--text-secondary)]">{city.name}</Link>
            <span>/</span>
            <span className="text-[var(--text-secondary)]">Transports</span>
          </nav>
          <p className="text-xs uppercase tracking-widest text-[var(--accent)] font-semibold mb-2">
            🚊 Mobilité & réseaux
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-[var(--text-primary)] mb-3 tracking-tight leading-[1.05]">
            Transports à{" "}
            <span className="font-display gradient-text-anim italic">{city.name}</span>
          </h1>
          <p className="text-[var(--text-secondary)] text-lg max-w-2xl leading-relaxed">
            {summary}
          </p>
        </div>
      </section>

      {/* Repères + réseaux — bande indigo */}
      <section className="band band-indigo py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="text-xs text-[var(--text-tertiary)] mb-1">Score transports</div>
              <div className="text-3xl font-black font-mono-data text-[var(--text-primary)]">
                {fr1(score)}<span className="text-base font-normal text-[var(--text-tertiary)]"> / 10</span>
              </div>
              <div className="text-[11px] mt-1">
                {Math.abs(vsAvg) < 0.3 ? (
                  <span className="text-[var(--text-tertiary)]">≈ moyenne FR</span>
                ) : vsAvg > 0 ? (
                  <span className="font-semibold text-[#4338CA]">+{vsAvg} vs moyenne FR</span>
                ) : (
                  <span className="font-semibold text-[#BE185D]">{vsAvg} vs moyenne FR</span>
                )}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="text-xs text-[var(--text-tertiary)] mb-1">Classement national</div>
              <div className="text-3xl font-black font-mono-data text-[var(--text-primary)]">
                #{rank}<span className="text-base font-normal text-[var(--text-tertiary)]"> / {sorted.length}</span>
              </div>
              <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">
                {rank <= 20 ? "Top 20" : rank <= 50 ? "Top 50" : rank <= 100 ? "Top 100" : "Hors top 100"}
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="text-xs text-[var(--text-tertiary)] mb-1">Réseaux confirmés</div>
              <div className="text-base font-semibold text-[var(--text-primary)] leading-snug pt-1">
                {tags.length > 0 ? tags.join(" · ") : <span className="text-[var(--text-tertiary)] font-normal">Bus + voiture</span>}
              </div>
            </div>
          </div>

          <h2 className="text-xl font-bold text-[var(--text-primary)] mt-10 mb-4">Réseaux disponibles</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {FEATURES.map((f) => {
              const present = !!t[f.key];
              return (
                <div
                  key={f.key}
                  className={`rounded-2xl p-4 ${
                    present
                      ? "bg-white shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)] ring-1 ring-[#4F46E5]/25"
                      : "bg-white/55 text-[var(--text-tertiary)]"
                  }`}
                >
                  <div className="text-2xl mb-1">{f.emoji}</div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{f.label}</div>
                  <div className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${present ? "bg-[var(--band-indigo)] text-[#3730A3]" : "bg-white/70 text-[var(--text-tertiary)]"}`}>
                    {present ? "Présent" : "Absent"}
                  </div>
                </div>
              );
            })}
            <div
              className={`rounded-2xl p-4 ${
                t.velo
                  ? "bg-white shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)] ring-1 ring-[#4F46E5]/25"
                  : "bg-white/55 text-[var(--text-tertiary)]"
              }`}
            >
              <div className="text-2xl mb-1">🚲</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Vélo</div>
              <div className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${t.velo ? "bg-[var(--band-indigo)] text-[#3730A3]" : "bg-white/70 text-[var(--text-tertiary)]"}`}>
                {t.velo === "fort" ? "Réseau fort" : t.velo === "moyen" ? "Réseau correct" : "Limité"}
              </div>
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-3">
            Données réseau hand-curées à partir des cartes publiques RATP / SNCF / GART. Une absence indique que nous n&apos;avons pas confirmé la présence du réseau, pas nécessairement qu&apos;il n&apos;existe pas.
          </p>
        </div>
      </section>

      {/* Trajet domicile-travail — bande ciel */}
      <section className="band band-sky py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex items-baseline gap-3 mb-4">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">Trajet domicile-travail estimé</h2>
            <span className="text-[10px] uppercase tracking-wide font-semibold text-[#9D174D] bg-[#FCE7F3] rounded-full px-2 py-0.5">Estimation</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="text-xs text-[var(--text-tertiary)] mb-1">Aller simple</div>
              <div className="text-2xl font-bold text-[var(--text-primary)]">{ce.oneWayMinutes}<span className="text-sm font-normal text-[var(--text-tertiary)]"> min</span></div>
              <div className="text-[11px] mt-1 text-[var(--text-tertiary)] capitalize">{ce.label}</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="text-xs text-[var(--text-tertiary)] mb-1">Aller-retour</div>
              <div className="text-2xl font-bold text-[var(--text-primary)]">{ce.roundTripMinutes}<span className="text-sm font-normal text-[var(--text-tertiary)]"> min/j</span></div>
              <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">≈ {Math.round(ce.roundTripMinutes * 5 / 60)} h/sem.</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="text-xs text-[var(--text-tertiary)] mb-1">Voiture</div>
              <div className="text-2xl font-bold text-[var(--text-primary)]">{Math.round(ce.carShare * 100)}<span className="text-sm font-normal text-[var(--text-tertiary)]"> %</span></div>
              <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">part des trajets</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="text-xs text-[var(--text-tertiary)] mb-1">Transports / vélo / pied</div>
              <div className="text-2xl font-bold text-[var(--text-primary)]">{Math.round((ce.publicShare + ce.activeShare) * 100)}<span className="text-sm font-normal text-[var(--text-tertiary)]"> %</span></div>
              <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">{Math.round(ce.publicShare * 100)} % transports · {Math.round(ce.activeShare * 100)} % actif</div>
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Estimation dérivée de la population, du score transports et de la géographie. Moyenne nationale Insee 2022 : ~22 min aller. À recouper avec ses propres trajets — le quartier choisi pèse autant que la ville.
            {metroHub && metroHub.hub !== city.slug && (
              <>
                {" "}Ces chiffres décrivent le trajet quotidien à l&apos;intérieur de la
                ville. Si le bureau est à {HUB_LABEL[metroHub.hub]}{" "}et qu&apos;on n&apos;y
                retourne que deux ou trois jours par semaine, c&apos;est un autre calcul :{" "}
                <Link href="/pour-qui/navetteurs-hybrides" className="underline">
                  les villes classées pour le télétravail hybride
                </Link>{" "}
                estiment ce trajet-là vers le plus proche des douze grands bassins
                d&apos;emploi, et l&apos;estimation sous-évalue le relief.
              </>
            )}
          </p>
        </div>
      </section>

      {/* Villes comparables — bande rose */}
      <section className="band band-pink py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-xl font-bold mb-4"><span className="gradient-text">Villes au profil transports comparable</span></h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {similar.map((c) => (
              <Link
                key={c.slug}
                href={`/villes/${c.slug}/transports`}
                className="group rounded-xl bg-white shadow-[0_10px_28px_-18px_rgba(219,39,119,0.55)] hover:shadow-[0_14px_30px_-16px_rgba(219,39,119,0.7)] transition-shadow px-4 py-3"
              >
                <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                  {c.name}
                </div>
                <div className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                  Score {fr1(c.scores.transport)} · {transitTags(getTransit(c.slug)).slice(0, 3).join(" · ") || "Bus"}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Renvois + discussion — bande blanche */}
      <section className="band band-white py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 flex gap-3 flex-wrap">
          <Link
            href={`/villes/${slug}`}
            className="rounded-full bg-[var(--band-indigo)] px-4 py-2.5 text-sm font-semibold text-[#3730A3] transition-colors hover:bg-[#DCD7FF]"
          >
            ← Profil complet de {city.name}
          </Link>
          <Link
            href="/classements/mobilite"
            className="rounded-full bg-[var(--band-indigo)] px-4 py-2.5 text-sm font-semibold text-[#3730A3] transition-colors hover:bg-[#DCD7FF]"
          >
            Classement mobilité 🚊
          </Link>
          <Link
            href="/classements/sans-voiture"
            className="rounded-full bg-[var(--band-indigo)] px-4 py-2.5 text-sm font-semibold text-[#3730A3] transition-colors hover:bg-[#DCD7FF]"
          >
            Villes où vivre sans voiture 🚲
          </Link>
          <Link
            href="/pour-qui/sans-voiture"
            className="rounded-full bg-[var(--band-indigo)] px-4 py-2.5 text-sm font-semibold text-[#3730A3] transition-colors hover:bg-[#DCD7FF]"
          >
            Profil « vivre sans voiture » 🚋
          </Link>
          {border && (
            <Link
              href="/pour-qui/travailleurs-frontaliers"
              className="rounded-full bg-[var(--band-indigo)] px-4 py-2.5 text-sm font-semibold text-[#3730A3] transition-colors hover:bg-[#DCD7FF]"
            >
              Habiter ici et travailler à {border.hub} 🛂
            </Link>
          )}
          {airHub && (
            <Link
              href="/pour-qui/famille-a-l-etranger"
              className="rounded-full bg-[var(--band-indigo)] px-4 py-2.5 text-sm font-semibold text-[#3730A3] transition-colors hover:bg-[#DCD7FF]"
            >
              Famille à l&apos;étranger : partir via {airHub.hub} ✈️
            </Link>
          )}
          <Link
            href="/villes"
            className="rounded-full bg-[var(--band-indigo)] px-4 py-2.5 text-sm font-semibold text-[#3730A3] transition-colors hover:bg-[#DCD7FF]"
          >
            Toutes les villes
          </Link>
        </div>
        <div className="mx-auto mt-8 max-w-3xl px-4 sm:px-6">
          <DiscussionCTA citySlug={city.slug} cityName={city.name} />
        </div>
      </section>

      <Footer />
    </main>
  );
}
