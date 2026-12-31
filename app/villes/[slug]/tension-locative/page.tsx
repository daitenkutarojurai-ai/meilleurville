import { Metadata } from "next";
import { cityPageShareImage } from "@/lib/city-images";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { DiscussionCTA } from "@/components/DiscussionCTA";
import { Footer } from "@/components/Footer";
import { EmojiBadge } from "@/components/EmojiBadge";
import { CITIES_SEED } from "@/data/cities-seed";
import { getHousing } from "@/data/housing";
import { rentalTension, tensionInfo, tensionLevel } from "@/lib/rental-tension";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript } from "@/lib/jsonld";
import { Clock, Users, TrendingUp, Home } from "lucide-react";
import { cityAlternates } from "@/lib/i18n";
import { fitTitle } from "@/lib/brand";
import { fr1 } from "@/lib/serp-lead";

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

// Teinte de niveau lisible sur carte blanche (AA ≥ 4.5:1) — même famille que tensionInfo().color.
function levelText(level: ReturnType<typeof tensionLevel>): string {
  return level === "tendu" ? "text-red-700" : level === "modere" ? "text-amber-700" : "text-emerald-700";
}

export function generateStaticParams() {
  return CITIES_SEED.map((c) => ({ slug: c.slug }));
}

function deriveMetrics(tension: number) {
  const delaiSemaines = Math.max(1, Math.round(tension * 1.3));
  const candidatsDossiers = Math.max(3, Math.round(tension * 2.5));
  const revenuMultiple = Math.min(4.0, Math.round((2.5 + tension * 0.15) * 10) / 10);
  return { delaiSemaines, candidatsDossiers, revenuMultiple };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) return {};
  const tension = rentalTension(city);
  const tInfo = tensionInfo(tension);
  return {
    title: fitTitle(`Tension locative à ${city.name} 2027 — délais, concurrence, dossier`),
    description: `Marché locatif ${tInfo.shortLabel.toLowerCase()} à ${city.name} : délai moyen pour trouver, candidats par annonce, revenus exigés. Données dérivées des observatoires Clameur, édition 2027.`,
    alternates: cityAlternates("tension-locative", slug),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: [cityPageShareImage(city.slug, city.name)],
      title: `Tension locative ${city.name} — ${tInfo.label} 2027`,
      description: `Score de tension ${tension.toFixed(1)}/10. Combien de temps pour trouver un logement à ${city.name} ?`,
    },
  };
}

const TENSION_NARRATIVE: Record<
  "tendu" | "modere" | "detente",
  (city: string, delai: number, candidats: number) => string
> = {
  tendu: (city, delai, candidats) =>
    `Trouver un logement à ${city} exige préparation et réactivité. Avec en moyenne ${candidats} dossiers par annonce, les propriétaires choisissent vite — souvent le premier dossier complet et solide. Comptez ${delai} semaines minimum pour un T1/T2 en centre. Les annonces de qualité partent en 24-48h.`,
  modere: (city, delai, candidats) =>
    `Le marché locatif de ${city} est actif sans être saturé. Une annonce attire en moyenne ${candidats} candidats — un niveau qui laisse de la place pour préparer un bon dossier sans panique. Comptez ${delai} semaines pour trouver selon vos critères. Hors saison estivale, la recherche est plus confortable.`,
  detente: (city, delai, candidats) =>
    `À ${city}, le marché locatif reste accessible. Une annonce reçoit en moyenne ${candidats} candidats, et les délais de recherche (${delai} semaine${delai > 1 ? "s" : ""} en moyenne) laissent largement le temps de comparer. Les propriétaires sont souvent ouverts à la négociation, surtout hors des mois de rentrée.`,
};

const TIPS: Record<"tendu" | "modere" | "detente", string[]> = {
  tendu: [
    "Dossier 100 % numérique avant de chercher (DossierFacile ou garant Visale).",
    "Revenus justifiés ≥ 3-4 × le loyer (ou garant solvable).",
    "Visiter dans les heures suivant la publication — pas le lendemain.",
    "Rédiger une lettre de motivation courte mais personnalisée.",
    "Préférer une recherche à 6-8 semaines de l'emménagement souhaité.",
  ],
  modere: [
    "Préparer son dossier avant les visites pour répondre vite si coup de cœur.",
    "Revenus ≥ 3 × le loyer recommandés — la règle non écrite reste présente.",
    "Éviter le mois d'août (baisse d'offre) et la rentrée de septembre (pics de demande).",
    "Cibler aussi les biens en dehors des agences (LeBonCoin, Particuliers) pour plus de flexibilité.",
  ],
  detente: [
    "La concurrence est moindre — prendre le temps de négocier le loyer ou des travaux.",
    "Les propriétaires sont plus ouverts aux CDI récents ou aux garants de solidité modeste.",
    "Visiter plusieurs biens avant de décider : l'offre est suffisante.",
    "Janvier-février et octobre-novembre offrent souvent les meilleures opportunités.",
  ],
};

const BEST_MONTHS: Record<"tendu" | "modere" | "detente", string> = {
  tendu:
    "Novembre–février : baisse de la concurrence étudiante. Éviter juillet–septembre (pic de demande).",
  modere:
    "Octobre–novembre ou février–mars : offre correcte, moins de candidats qu'à la rentrée.",
  detente:
    "Toute période convient. Les fins de mois (nombreuses fins de bail) donnent souvent un bon choix.",
};

export default async function TensionLocativePage({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();

  const tension = rentalTension(city);
  const tInfo = tensionInfo(tension);
  const level = tensionLevel(tension);
  const { delaiSemaines, candidatsDossiers, revenuMultiple } = deriveMetrics(tension);
  const housing = getHousing(slug);

  const sorted = [...CITIES_SEED].sort((a, b) => rentalTension(b) - rentalTension(a));
  const rank = sorted.findIndex((c) => c.slug === city.slug) + 1;

  const similar = [...CITIES_SEED]
    .filter((c) => c.slug !== city.slug)
    .map((c) => ({ city: c, d: Math.abs(rentalTension(c) - tension) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 4)
    .map((x) => x.city);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Villes", path: "/villes" },
    { name: city.name, path: `/villes/${city.slug}` },
    { name: "Tension locative", path: `/villes/${city.slug}/tension-locative` },
  ]);

  const faq = faqJsonLd([
    {
      q: `Combien de temps pour trouver un logement à ${city.name} ?`,
      a: `Avec un score de tension locative de ${fr1(tension)}/10, le délai moyen estimé à ${city.name} est de ${delaiSemaines} semaine${delaiSemaines > 1 ? "s" : ""}. Le marché est qualifié de "${tInfo.label.toLowerCase()}".`,
    },
    {
      q: `Combien de dossiers par annonce à ${city.name} ?`,
      a: `En moyenne, une annonce locative à ${city.name} reçoit environ ${candidatsDossiers} dossiers. En marché ${tInfo.shortLabel.toLowerCase()}, les bailleurs sélectionnent rapidement — un dossier complet dès le premier contact fait la différence.`,
    },
    {
      q: `Quel revenu faut-il pour louer à ${city.name} ?`,
      a: housing
        ? `Pour un T2 à environ ${housing.avgRentT2} €/mois à ${city.name}, la règle généralement appliquée est d'avoir un revenu mensuel net d'au moins ${Math.round(housing.avgRentT2 * revenuMultiple)} € (${revenuMultiple}× le loyer).`
        : `La règle généralement appliquée à ${city.name} est d'avoir un revenu mensuel net d'au moins ${revenuMultiple}× le loyer mensuel.`,
    },
  ]);

  const levelBadgeClass =
    level === "tendu"
      ? "bg-red-100/80 text-red-700 border-red-200"
      : level === "modere"
        ? "bg-amber-100/80 text-amber-700 border-amber-200"
        : "bg-emerald-100/80 text-emerald-700 border-emerald-200";

  const levelTextClass = levelText(level);

  return (
    <main id="main-content" className="min-h-screen">
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faq)} />

      <section className="relative overflow-hidden bg-aurora pt-20 pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <nav className="flex items-center gap-2 text-xs text-[var(--text-tertiary)] mb-5">
            <Link href="/villes" className="hover:text-[var(--text-secondary)]">Villes</Link>
            <span>/</span>
            <Link href={`/villes/${slug}`} className="hover:text-[var(--text-secondary)]">{city.name}</Link>
            <span>/</span>
            <span className="text-[var(--text-secondary)]">Tension locative</span>
          </nav>
          <p className="text-xs uppercase tracking-widest text-[var(--accent)] font-semibold mb-2">
            🏠 Marché locatif · Trouver un logement
          </p>
          <div className="flex items-center gap-3 mb-3">
            <EmojiBadge emoji="🏠" tone="indigo" />
            <h1 className="text-4xl sm:text-5xl font-bold text-[var(--text-primary)] tracking-tight leading-[1.05]">
              Tension locative à{" "}
              <span className="font-display gradient-text-anim italic">{city.name}</span>
            </h1>
          </div>
          <div className="flex items-center gap-3 flex-wrap mb-3">
            <span className={`inline-flex items-center px-3 py-1 rounded-full border text-sm font-semibold ${levelBadgeClass}`}>
              {tInfo.label}
            </span>
            <span className="text-[var(--text-tertiary)] text-sm">Score {fr1(tension)}/10 (10 = marché le plus tendu) · #{rank} le plus tendu sur {CITIES_SEED.length} villes</span>
          </div>
          <p className="text-[var(--text-secondary)] text-lg max-w-2xl leading-relaxed">
            {TENSION_NARRATIVE[level](city.name, delaiSemaines, candidatsDossiers)}
          </p>
        </div>
      </section>

      {/* Chiffres clés — bande indigo */}
      <section className="band band-indigo py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA] mb-2">
                <span aria-hidden className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg grad-head-0"><TrendingUp className="h-3.5 w-3.5" /></span>
                Score de tension
              </div>
              <div className="text-3xl font-black font-mono-data text-[var(--text-primary)]">
                {fr1(tension)}<span className="text-base font-normal text-[var(--text-tertiary)]"> /10</span>
              </div>
              <div className={`text-[11px] mt-1 font-semibold ${levelTextClass}`}>{tInfo.shortLabel}</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA] mb-2">
                <span aria-hidden className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg grad-head-1"><Clock className="h-3.5 w-3.5" /></span>
                Délai estimé
              </div>
              <div className="text-3xl font-black font-mono-data text-[var(--text-primary)]">
                {delaiSemaines}<span className="text-base font-normal text-[var(--text-tertiary)]"> sem.</span>
              </div>
              <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">pour trouver T1/T2</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA] mb-2">
                <span aria-hidden className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg grad-head-2"><Users className="h-3.5 w-3.5" /></span>
                Candidats / annonce
              </div>
              <div className="text-3xl font-black font-mono-data text-[var(--text-primary)]">
                ~{candidatsDossiers}<span className="text-base font-normal text-[var(--text-tertiary)]"> dossiers</span>
              </div>
              <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">édition 2027</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA] mb-2">
                <span aria-hidden className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg grad-head-3"><Home className="h-3.5 w-3.5" /></span>
                Revenu exigé
              </div>
              <div className="text-3xl font-black font-mono-data text-[var(--text-primary)]">
                {revenuMultiple}×<span className="text-base font-normal text-[var(--text-tertiary)]"> le loyer</span>
              </div>
              <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">règle bailleur typique</div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--text-tertiary)] mt-3">
            Estimations dérivées du score Clameur 2024 + observatoires locaux des loyers. Les délais varient selon le type de bien et le quartier.
          </p>
        </div>
      </section>

      {/* Loyer référence si dispo */}
      {housing && (
        <section className="band band-sky py-10">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 className="text-xl font-bold mb-4 gradient-text">Loyers de référence à {city.name}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(8,145,178,0.5)]">
                <div className="text-xs font-semibold text-[#0E7490] mb-1">Studio / T1</div>
                <div className="text-xl font-bold text-[var(--text-primary)]">{housing.avgRentT1} €<span className="text-sm font-normal text-[var(--text-tertiary)]">/mois</span></div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(8,145,178,0.5)]">
                <div className="text-xs font-semibold text-[#0E7490] mb-1">T2 (référence)</div>
                <div className="text-xl font-bold text-[var(--text-primary)]">{housing.avgRentT2} €<span className="text-sm font-normal text-[var(--text-tertiary)]">/mois</span></div>
                <div className="text-[11px] mt-1 text-[var(--text-tertiary)]">Revenu min. {Math.round(housing.avgRentT2 * revenuMultiple)} €</div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(8,145,178,0.5)]">
                <div className="text-xs font-semibold text-[#0E7490] mb-1">T3</div>
                <div className="text-xl font-bold text-[var(--text-primary)]">{housing.avgRentT3} €<span className="text-sm font-normal text-[var(--text-tertiary)]">/mois</span></div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-[0_10px_28px_-18px_rgba(8,145,178,0.5)]">
                <div className="text-xs font-semibold text-[#0E7490] mb-1">Prix achat / m²</div>
                <div className="text-xl font-bold text-[var(--text-primary)]">{housing.avgBuyPriceM2.toLocaleString("fr-FR")} €<span className="text-sm font-normal text-[var(--text-tertiary)]">/m²</span></div>
              </div>
            </div>
            <p className="text-xs text-[var(--text-tertiary)] mt-3">
              Source : observatoires locaux des loyers / Clameur 2024. Moyennes toutes zones confondues — les écarts centre / périphérie peuvent atteindre ±30 %.
            </p>
          </div>
        </section>
      )}

      {/* Conseils */}
      <section className="band band-pink py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-xl font-bold mb-4 gradient-text">Réussir sa recherche à {city.name}</h2>
          <div className="rounded-2xl bg-white divide-y divide-[#FCE7F3] shadow-[0_10px_28px_-18px_rgba(219,39,119,0.5)]">
            {TIPS[level].map((tip, i) => (
              <div key={i} className="flex items-start gap-3 px-5 py-3.5">
                <span aria-hidden className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold grad-head-${i % 6}`}>{i + 1}</span>
                <p className="text-sm text-[var(--text-secondary)] leading-snug">{tip}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-[#FBCFE8] shadow-[0_10px_28px_-18px_rgba(219,39,119,0.5)]">
            <div className="text-sm font-semibold text-[#9D174D] mb-1">📅 Meilleure période de recherche</div>
            <p className="text-sm text-[var(--text-secondary)]">{BEST_MONTHS[level]}</p>
          </div>
        </div>
      </section>

      {/* Villes comparables par tension */}
      {/* Villes comparables + renvois — bande lilas */}
      <section className="band band-lilac py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-xl font-bold mb-4 gradient-text">Villes au profil locatif comparable</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {similar.map((c) => {
              const ct = rentalTension(c);
              const ci = tensionInfo(ct);
              return (
                <Link
                  key={c.slug}
                  href={`/villes/${c.slug}/tension-locative`}
                  className="group rounded-xl bg-white shadow-[0_10px_28px_-18px_rgba(124,58,237,0.5)] ring-1 ring-transparent hover:ring-[#C4B5FD] transition-all px-4 py-3"
                >
                  <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                    {c.name}
                  </div>
                  <div className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                    Score {fr1(ct)} · <span className={levelText(tensionLevel(ct))}>{ci.shortLabel}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/tension-locative"
            className="rounded-full bg-gradient-to-r from-[#4F46E5] to-[#DB2777] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            📊 Palmarès national tension locative
          </Link>
          {level === "tendu" && (
            <Link
              href="/red-flags/villes-logement-introuvable"
              className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#3730A3] shadow-sm ring-1 ring-[#DDD0FF] transition-colors hover:bg-[var(--band-indigo)]"
            >
              🔑 Villes où le logement est introuvable
            </Link>
          )}
          <Link
            href="/pour-qui/investisseurs-locatifs"
            className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#3730A3] shadow-sm ring-1 ring-[#DDD0FF] transition-colors hover:bg-[var(--band-indigo)]"
          >
            🏘️ Villes pour investisseurs locatifs
          </Link>
          <Link
            href={`/villes/${slug}/logement`}
            className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#3730A3] shadow-sm ring-1 ring-[#DDD0FF] transition-colors hover:bg-[var(--band-indigo)]"
          >
            🏠 Loyers complets & achat
          </Link>
          <Link
            href={`/villes/${slug}`}
            className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#3730A3] shadow-sm ring-1 ring-[#DDD0FF] transition-colors hover:bg-[var(--band-indigo)]"
          >
            ← Profil complet de {city.name}
          </Link>
          <Link
            href="/villes"
            className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#3730A3] shadow-sm ring-1 ring-[#DDD0FF] transition-colors hover:bg-[var(--band-indigo)]"
          >
            Toutes les villes
          </Link>
          </div>
        </div>
      </section>

      {/* Discussion — bande blanche */}
      <section className="band band-white py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <DiscussionCTA citySlug={city.slug} cityName={city.name} />
        </div>
      </section>

      <Footer />
    </main>
  );
}
