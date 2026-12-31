import Link from "@/components/AppLink";
import { MapPin, Star, Sun, Thermometer, Users, TrendingUp, Home, Laptop, GraduationCap, Shield, Bus, TreePine, ChevronRight, ChevronDown, Check, X, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { CityDiscussionTabs } from "@/components/CityDiscussionTabs";
import { AlerteForm } from "@/components/AlerteForm";
import { FavoriteButton } from "@/components/effects/FavoriteButton";
import { FollowCityButton } from "@/components/FollowCityButton";
import { tagLabelEn } from "@/lib/tag-labels-en";
import { GrainOverlay } from "@/components/effects/GrainOverlay";
import { AISummaryCard } from "@/components/AISummaryCard";
import { UserVsOfficialScore } from "@/components/UserVsOfficialScore";
import { SimilarCities } from "@/components/SimilarCities";
import { OwnerScoresCard } from "@/components/OwnerScoresCard";
import { CityProfileTabs, LifeStagePicker, CityReviewProvider, LiveUserScoresCard, RateCityButton, LiveQuickRating } from "./CityProfileIslands";
import { HonestReviewCard } from "@/components/HonestReviewCard";
import { DistancesCard } from "@/components/DistancesCard";
import { RentVsBuyCard } from "@/components/RentVsBuyCard";
import { GeographicNeighborsCard } from "@/components/GeographicNeighborsCard";
import { Climate2040Card } from "@/components/Climate2040Card";
import { PoliticalLean } from "@/components/PoliticalLean";
import { NaturalRisksCard } from "@/components/NaturalRisksCard";
import { WaterStressCard } from "@/components/WaterStressCard";
import { AirQualityCard } from "@/components/AirQualityCard";
import { NoiseCard } from "@/components/NoiseCard";
import { HealthcareCard } from "@/components/HealthcareCard";
import { EmploymentCard } from "@/components/EmploymentCard";
import { CyclingCard } from "@/components/CyclingCard";
import { SportLeisureCard } from "@/components/SportLeisureCard";
import { SafetyDeepCard } from "@/components/SafetyDeepCard";
import { DemographyCard } from "@/components/DemographyCard";
import { PublicServicesCard } from "@/components/PublicServicesCard";
import { QolHeroBadge } from "@/components/QolHeroBadge";
import { CityFingerprint } from "@/components/CityFingerprint";
import { VibeWidget } from "@/components/VibeWidget";
import { CityPhotoHero } from "@/components/CityPhoto";
import { buildCityNarrative } from "@/lib/city-narrative";
import { computeNicheScores, TERRAIN_LABELS } from "@/lib/niche-scores";
import { formatNumber, formatScore, scoreColor, cn, sunshineDays, sunshineHours } from "@/lib/utils";
import { internetScore, internetLabel } from "@/lib/internet-score";
import type { CitySeed } from "@/data/cities-seed";
import type { CityProfileData } from "@/lib/city-profile-data";
import type { CityPhoto } from "@/lib/city-images";
import type { FaqItem } from "@/lib/city-faq";
import { cityLocalFacts } from "@/lib/city-local-facts";
import { luxSisterUrl } from "@/lib/lux-sister-site";
import { num1, numRaw } from "@/lib/serp-lead";

const SCORE_LABELS: Array<{ key: keyof CitySeed["scores"]; label: string; icon: React.ElementType }> = [
  { key: "life", label: "Qualité de vie", icon: Star },
  { key: "transport", label: "Transport", icon: Bus },
  { key: "nature", label: "Nature", icon: TreePine },
  { key: "cost", label: "Coût de la vie", icon: TrendingUp },
  { key: "safety", label: "Sécurité", icon: Shield },
  { key: "culture", label: "Culture", icon: Star },
  { key: "remoteWork", label: "Télétravail", icon: Laptop },
  { key: "schools", label: "Écoles", icon: GraduationCap },
];

const LIFE_STAGES = [
  { id: "famille", keys: ["safety", "schools", "nature", "cost"] },
  { id: "remote", keys: ["remoteWork", "transport", "cost", "culture"] },
  { id: "retraite", keys: ["nature", "safety", "cost", "life"] },
  { id: "etudiant", keys: ["culture", "transport", "cost", "life"] },
];

// Editorial section rule — uppercase eyebrow + fading divider. Replaces the
// flat "wall of cards" look with grouped, scannable sections.
function SectionRule({ emoji, label, first }: { emoji: string; label: string; first?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 mb-4", first ? "mt-0" : "mt-10")}>
      <span className="text-base" aria-hidden>{emoji}</span>
      <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-secondary)] whitespace-nowrap">
        {label}
      </h3>
      <span className="h-px flex-1 bg-gradient-to-r from-[var(--border)] to-transparent" />
    </div>
  );
}

// `data` carries everything computed from the full datasets (neighborhoods,
// housing, rankings, similar cities, political lean, honest review) — see
// lib/city-profile-data. Importing those here would ship them all in the
// client bundle of every city page.
export function CityProfile({ city, data, faq, photo, locale = "fr", installGuideHref }: { city: CitySeed & { reviewCount?: number }; data: CityProfileData; faq: FaqItem[]; photo?: CityPhoto | null; locale?: "fr" | "en"; installGuideHref?: string }) {
  const L = (fr: string, en: string) => (locale === "en" ? en : fr);
  const sub = (fr: string, en: string) => `/${locale === "en" ? "cities" : "villes"}/${city.slug}/${locale === "en" ? en : fr}`;
  const { neighborhoods, housing } = data;
  const luxUrl = luxSisterUrl(city.slug, locale === "en" ? "en" : "fr");

  const narrative = buildCityNarrative(city, housing, locale);
  const niche = computeNicheScores(city);

  const STAGE_LABELS: Record<string, string> = locale === "en"
    ? { famille: "Family", remote: "Remote", retraite: "Retirement", etudiant: "Student" }
    : { famille: "Famille", remote: "Remote", retraite: "Retraite", etudiant: "Étudiant" };

  const SCORE_AXIS_LABELS: Record<keyof CitySeed["scores"], string> = locale === "en"
    ? { global: "Overall", life: "Quality of life", transport: "Transport", nature: "Nature", cost: "Cost of living", safety: "Safety", culture: "Culture", remoteWork: "Remote work", schools: "Schools" }
    : { global: "Score global", life: "Qualité de vie", transport: "Transport", nature: "Nature", cost: "Coût de la vie", safety: "Sécurité", culture: "Culture", remoteWork: "Télétravail", schools: "Écoles" };

  const TERRAIN_LABELS_LOCALE: Record<string, string> = locale === "en"
    ? { mer: "🌊 Sea / coast", montagne: "⛰️ Mountains", plaine: "🌾 Plains", vallee: "🍇 Valley" }
    : TERRAIN_LABELS;

  const TABS = [
    { id: "overview", label: L("Vue d'ensemble", "Overview") },
    { id: "scores", label: L("Scores détaillés", "Detailed scores") },
    { id: "reviews", label: L("Avis", "Reviews") },
    { id: "data", label: L("Données", "Data") },
  ];

  return (
    <div>
    <CityReviewProvider citySlug={city.slug} cityName={city.name} locale={locale}>
      {/* Hero — premium */}
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-16">
        {/* Aurora + grain */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute inset-0 bg-aurora opacity-50" />
          <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-[var(--accent)]/12 blur-[120px] animate-drift" />
          <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-[var(--accent-warm)]/12 blur-[100px] animate-drift" style={{ animationDelay: "2s" }} />
        </div>
        <GrainOverlay opacity={0.18} blend="overlay" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <nav
            aria-label={L("Fil d'Ariane", "Breadcrumb")}
            className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)] mb-4"
          >
            <Link href="/" className="hover:text-[var(--text-primary)] transition-colors">{L("Accueil", "Home")}</Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <Link href={locale === "en" ? "/cities" : "/villes"} className="hover:text-[var(--text-primary)] transition-colors">{L("Villes", "Cities")}</Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <Link
              href={`/${locale === "en" ? "regions" : "regions"}/${city.region.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              {city.region}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <Link
              href={`/${locale === "en" ? "departments" : "departements"}/${city.department.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              {city.department}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-[var(--text-primary)]" aria-current="page">{city.name}</span>
          </nav>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {/* EN: only tags with a reviewed English label (lib/tag-labels-en) —
                    the seed's tags are free French text. */}
                {(locale === "en"
                  ? city.characterTags.map((tag) => ({ key: tag, text: tagLabelEn(tag) })).filter((t) => t.text)
                  : city.characterTags.map((tag) => ({ key: tag, text: tag }))
                ).map(({ key, text }) => (
                  <Badge key={key} variant="subtle" className="capitalize">
                    {text}
                  </Badge>
                ))}
                <FavoriteButton slug={city.slug} className="!ml-1" label locale={locale} />
                <FollowCityButton citySlug={city.slug} cityName={city.name} locale={locale} />
              </div>
              {/* « Vivre à X » dans le h1 : c'est la requête que la fiche doit gagner
                  (« vivre à rennes » sortait en position 19, Search Console 2026-11). */}
              <h1 className="text-5xl sm:text-7xl font-bold text-[var(--text-primary)] mb-3 tracking-tight leading-[1.02]">
                <span className="block text-lg sm:text-xl font-semibold tracking-normal text-[var(--text-secondary)] mb-1">{L("Vivre à", "Living in")}</span>
                <span className="font-display gradient-text-anim italic">{city.name}</span>
              </h1>
              <p className="text-[var(--text-secondary)] text-lg">
                <MapPin className="inline h-4 w-4 mr-1 text-[var(--accent)]" />
                {city.department} · {city.region}
                {city.population && ` · ${formatNumber(city.population)}${L(" hab.", " inhabitants")}`}
              </p>
              <CityInBrief city={city} rentT2={housing?.avgRentT2} labels={SCORE_AXIS_LABELS} L={L} sub={sub} installGuideHref={installGuideHref} locale={locale} />
              <LiveQuickRating citySlug={city.slug} cityName={city.name} locale={locale} />
            </div>

            {/* Global score — glass card */}
            <div className="relative rounded-3xl border border-white/60 glass-strong p-6 text-center min-w-[180px] shadow-2xl shadow-[var(--accent)]/10">
              <div className="absolute -top-1 left-4 right-4 h-2 rounded-b-full bg-gradient-to-r from-[var(--accent)] via-emerald-400 to-lime-400 opacity-80" aria-hidden />
              <div className={`text-6xl font-bold font-mono-data mb-1 ${scoreColor(city.scores.global)}`}>
                {formatScore(city.scores.global, locale)}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] mb-2 font-semibold">{L("Score global / 10", "Overall score / 10")}</div>
              {/* No review count here — the old "{n} avis" was synthesized
                  (180 + score×30), violating the no-fake-figures rule. */}
              <div className="flex items-center justify-center gap-1 text-sm text-[var(--text-secondary)]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>{L("8 axes notés", "8 scored axes")}</span>
              </div>
            </div>
          </div>

          {/* Quick stats — glass tiles with enamel-plaque icons (never tier colours: the
              old emerald→lime elevation tile read as a « bon » score) */}
          <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {city.sunshinedays && (
              <div className="group rounded-2xl glass border border-white/50 p-4 hover:shadow-lg transition-shadow">
                <div className="plaque mb-2 h-9 w-9 justify-center !p-0 group-hover:-rotate-3 transition-transform">
                  <Sun className="h-4 w-4 text-white" />
                </div>
                <div className="text-2xl font-bold font-mono-data text-[var(--text-primary)]">
                  {sunshineDays(city.sunshinedays)}<span className="text-base text-[var(--text-tertiary)]">{L(" j", " days")}</span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {L("de soleil / an", "of sun / year")}
                  <span className="block text-[10px] text-[var(--text-tertiary)] font-mono-data">
                    ({sunshineHours(city.sunshinedays)})
                  </span>
                </div>
              </div>
            )}
            {city.avgTempJuly && (
              <div className="group rounded-2xl glass border border-white/50 p-4 hover:shadow-lg transition-shadow">
                <div className="plaque mb-2 h-9 w-9 justify-center !p-0 group-hover:-rotate-3 transition-transform">
                  <Thermometer className="h-4 w-4 text-white" />
                </div>
                <div className="text-2xl font-bold font-mono-data text-[var(--text-primary)]">
                  {numRaw(city.avgTempJuly, locale)}<span className="text-base text-[var(--text-tertiary)]">°C</span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">{L("temp. juillet", "July temp.")}</div>
              </div>
            )}
            {city.avgTempJanuary && (
              <div className="group rounded-2xl glass border border-white/50 p-4 hover:shadow-lg transition-shadow">
                <div className="plaque mb-2 h-9 w-9 justify-center !p-0 group-hover:-rotate-3 transition-transform">
                  <Thermometer className="h-4 w-4 text-white" />
                </div>
                <div className="text-2xl font-bold font-mono-data text-[var(--text-primary)]">
                  {numRaw(city.avgTempJanuary, locale)}<span className="text-base text-[var(--text-tertiary)]">°C</span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">{L("temp. janvier", "January temp.")}</div>
              </div>
            )}
            {city.elevation && (
              <div className="group rounded-2xl glass border border-white/50 p-4 hover:shadow-lg transition-shadow">
                <div className="plaque mb-2 h-9 w-9 justify-center !p-0 group-hover:-rotate-3 transition-transform">
                  <TrendingUp className="h-4 w-4 text-white" />
                </div>
                <div className="text-2xl font-bold font-mono-data text-[var(--text-primary)]">
                  {city.elevation}<span className="text-base text-[var(--text-tertiary)]">m</span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">{L("altitude", "elevation")}</div>
              </div>
            )}
          </div>

          {/* F56 — Cadre de Vie badge */}
          <QolHeroBadge city={city} locale={locale} />

          {photo && (
            <CityPhotoHero photo={photo} cityName={city.name} locale={locale} priority className="mt-7" />
          )}
        </div>
      </section>

      <CityProfileTabs
        tabs={TABS}
        ariaLabel={L(`Sections du profil de ${city.name}`, `${city.name} profile sections`)}
        panels={[
          { id: "overview", className: "grid gap-6 lg:grid-cols-3", children: (<>
            {/* The panel's cards use h3: without an h2 the outline jumped h1 → h3. */}
            <h2 className="sr-only">{L("Vue d'ensemble", "Overview")}</h2>
            {/* Scores */}
            <div className="lg:col-span-2 space-y-6 min-w-0">
              {/* Summary — intro + pros/cons + notable */}
              <Card className="card-sheen">
                <div className="mb-6 rounded-2xl border-l-[3px] border-[var(--accent)] bg-gradient-to-br from-[var(--accent)]/[0.06] via-transparent to-[var(--accent-warm)]/[0.04] py-4 pl-5 pr-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent)] mb-2.5">
                    {L("Le verdict", "The verdict")} · {city.name}
                  </p>
                  <p className="lead-paragraph drop-cap">
                    {narrative.intro}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 mb-5">
                  <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-700 mb-3">
                      <Check className="h-4 w-4" />
                      {L("Ce qu'on aime", "What we like")}
                    </h3>
                    <ul className="space-y-2">
                      {narrative.pros.map((p, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                          <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                          <span className="leading-snug">{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-rose-700 mb-3">
                      <X className="h-4 w-4" />
                      {L("Les points faibles", "The weak spots")}
                    </h3>
                    <ul className="space-y-2">
                      {narrative.cons.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                          <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                          <span className="leading-snug">{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-gradient-to-br from-[var(--bg-elevated)]/70 to-[var(--bg-elevated)]/30 ring-1 ring-black/[0.03] p-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] mb-3">
                    <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                    {L("À savoir", "Good to know")}
                  </h3>
                  <ul className="space-y-2">
                    {narrative.notable.map((n, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                        <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                        <span className="leading-snug">{n}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>

              {/* Featured — political orientation, surfaced prominently (full
                  main-column width + accent frame) rather than buried in the grid. */}
              <div className="rounded-3xl bg-gradient-to-br from-[var(--accent)]/[0.07] via-transparent to-[var(--accent-warm)]/[0.05] ring-1 ring-[var(--accent)]/15 p-1.5 shadow-sm">
                <PoliticalLean lean={data.lean} cityName={city.name} citySlug={city.slug} locale={locale} />
              </div>

              {/* Niche scores — pour qui cette ville est-elle faite ? */}
              <Card>
                <h2 className="text-base font-semibold text-[var(--text-primary)] mb-1">
                  {L(`Pour qui ${city.name} est-elle faite ?`, `Who is ${city.name} right for?`)}
                </h2>
                <p className="text-xs text-[var(--text-tertiary)] mb-4">
                  {L("Scores dérivés des indicateurs officiels. Plus le score est haut, plus le profil colle.", "Scores derived from official indicators. The higher the score, the better the fit.")}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { label: L("🌍 Expats", "🌍 Expats"), val: niche.expat, hint: L("Ouverture internationale, transport, services anglophones", "International openness, transport, English-speaking services") },
                    { label: L("💻 Télétravail", "💻 Remote work"), val: niche.remote, hint: L("Fibre, coworkings, art de vivre", "Fibre internet, coworking spaces, lifestyle") },
                    { label: L("🐶 Animaux", "🐶 Pets"), val: niche.petFriendly, hint: L("Espaces verts, calme, vétérinaires", "Green spaces, quiet, vets") },
                    { label: L("🌿 Retraite", "🌿 Retirement"), val: niche.retirement, hint: L("Sécurité, santé, climat doux, calme", "Safety, healthcare, mild climate, quiet") },
                    { label: L("🎓 Étudiant", "🎓 Students"), val: niche.studentLife, hint: L("Universités, vie nocturne, loyers", "Universities, nightlife, rents") },
                  ].map((n) => {
                    const color =
                      n.val >= 7.5 ? "from-purple-500 to-violet-400"
                      : n.val >= 7.0 ? "from-green-500 to-lime-400"
                      : n.val >= 6.0 ? "from-lime-400 to-amber-300"
                      : n.val >= 5.0 ? "from-amber-400 to-orange-300"
                      : n.val >= 4.0 ? "from-orange-400 to-red-400"
                      : "from-red-500 to-rose-400";
                    const txt =
                      n.val >= 7.5 ? "text-purple-500"
                      : n.val >= 7.0 ? "text-green-500"
                      : n.val >= 6.0 ? "text-lime-500"
                      : n.val >= 5.0 ? "text-amber-400"
                      : n.val >= 4.0 ? "text-orange-500"
                      : "text-red-500";
                    return (
                      <div
                        key={n.label}
                        title={n.hint}
                        className="rounded-xl border border-[var(--border)] bg-gradient-to-b from-[var(--bg-surface)] to-[var(--bg-elevated)]/40 ring-1 ring-black/[0.03] p-3 transition-shadow hover:shadow-md"
                      >
                        <div className="flex items-baseline justify-between mb-1.5">
                          <span className="text-xs font-semibold text-[var(--text-secondary)]">{n.label}</span>
                          <span className={`text-base font-bold font-mono-data ${txt}`}>{num1(n.val, locale)}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${color}`}
                            style={{ width: `${(n.val / 10) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="rounded-xl border border-[var(--border)] bg-gradient-to-b from-[var(--bg-surface)] to-[var(--bg-elevated)]/40 ring-1 ring-black/[0.03] p-3 flex flex-col justify-center transition-shadow hover:shadow-md">
                    <div className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] font-semibold mb-1">
                      {L("Terrain", "Terrain")}
                    </div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      {TERRAIN_LABELS_LOCALE[niche.terrain]}
                    </div>
                  </div>
                </div>
              </Card>

              {/* F3 — Profils propriétaires (10 scores avec source) */}
              <OwnerScoresCard city={city} locale={locale} />

              {/* Vue selon profil de vie */}
              <Card>
                <h2 className="text-base font-semibold text-[var(--text-primary)] mb-1">
                  {L("Cette ville selon votre profil", "This city for your profile")}
                </h2>
                <p className="text-xs text-[var(--text-tertiary)] mb-4">
                  {L("Choisissez un profil de vie : on n'affiche que les 4 axes qui pèsent vraiment pour cette étape.", "Pick a life stage: we only show the 4 axes that actually matter at that point.")}
                </p>
                <LifeStagePicker
                  stages={LIFE_STAGES.map((ls) => ({
                    id: ls.id,
                    label: STAGE_LABELS[ls.id],
                    bars: ls.keys.map((key) => ({
                      key,
                      label: SCORE_AXIS_LABELS[key as keyof CitySeed["scores"]],
                      score: city.scores[key as keyof CitySeed["scores"]],
                    })),
                  }))}
                />
              </Card>

              {/* F27 — Honest Review (algorithmic synthesis) */}
              <HonestReviewCard cityName={city.name} citySlug={city.slug} review={data.honestReview} citiesCount={data.citiesCount} locale={locale} globalScore={city.scores.global} />

              {/* Témoignages — pointer to the now-adjacent CommentSection */}
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    {L("Témoignages d'habitants", "Resident testimonials")}
                  </h2>
                </div>
                <p className="text-sm text-[var(--text-secondary)] mb-3 leading-relaxed">
                  {L("Les retours de la communauté sont juste après les onglets : note globale et ressenti par catégorie. Lisez ou partagez en quelques secondes.", "Community feedback sits right below the tabs: overall rating and category-by-category sentiment. Read it or add yours in seconds.")}
                </p>
                <a
                  href="#discussions"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  {L("Lire et participer →", "Read and join in →")}
                </a>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <VibeWidget city={city} locale={locale} />
              <LiveUserScoresCard citySlug={city.slug} cityName={city.name} locale={locale} />
              <UserVsOfficialScore
                topic={`city:${city.slug}`}
                officialGlobal={city.scores.global}
                cityName={city.name}
                locale={locale}
              />
              <AISummaryCard citySlug={city.slug} cityName={city.name} locale={locale} />
              {/* All scores mini */}
              <Card>
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
                  {L("Tous les scores", "All scores")}
                </h3>
                <div className="space-y-2.5">
                  {SCORE_LABELS.map(({ key }) => {
                    const score = city.scores[key];
                    return (
                      <div key={key} className="flex items-center justify-between">
                        <span className="text-xs text-[var(--text-secondary)]">{SCORE_AXIS_LABELS[key]}</span>
                        <span className={`text-sm font-bold font-mono-data ${scoreColor(score)}`}>
                          {formatScore(score, locale)}
                        </span>
                      </div>
                    );
                  })}
                  <div className="border-t border-[var(--border)] pt-2.5 space-y-2.5">
                    {(() => {
                      const inet = internetScore(city);
                      const iLabel = internetLabel(inet);
                      const tLabel = data.tension;
                      return (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-[var(--text-secondary)]">
                              {L("Qualité internet", "Internet quality")}
                            </span>
                            <span className={`text-sm font-bold font-mono-data ${iLabel.color}`} title={iLabel.label}>
                              {num1(inet, locale)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-[var(--text-secondary)]">
                              {L("Tension locative", "Rental pressure")}
                            </span>
                            <span className={`text-xs font-semibold ${tLabel.color}`} title={tLabel.label}>
                              {tLabel.shortLabel}
                            </span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
                <p className="text-[10px] text-[var(--text-tertiary)] mt-3 leading-relaxed">
                  {L("Internet : estimation ARCEP couverture fibre 2024 par région. Tension locative : dérivée des loyers Clameur / Observatoire des loyers.", "Internet: ARCEP 2024 regional fibre-coverage estimate. Rental pressure: derived from Clameur / rent observatory data.")}
                </p>
              </Card>

              {/* Housing summary */}
              {housing && (
                <Card>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                    <Home className="h-4 w-4 text-[var(--text-secondary)]" />
                    {L("Loyers & Immobilier", "Rent & property")}
                  </h3>
                  <div className="space-y-2.5">
                    {[
                      { label: L("T1 / mois", "Studio / mo"), value: `${housing.avgRentT1} €` },
                      { label: L("T2 / mois", "1-bed / mo"), value: `${housing.avgRentT2} €` },
                      { label: L("T3 / mois", "2-bed / mo"), value: `${housing.avgRentT3} €` },
                      { label: L("Achat / m²", "Buy / m²"), value: `${housing.avgBuyPriceM2.toLocaleString(locale === "en" ? "en-GB" : "fr-FR")} €` },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between">
                        <span className="text-xs text-[var(--text-secondary)]">{label}</span>
                        <span className="text-sm font-bold font-mono-data text-[var(--text-primary)]">{value}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[var(--text-tertiary)] mt-3">{L("Médiane indicative · DVF 2024", "Indicative median · DVF 2024")}</p>
                </Card>
              )}

              {/* Border towns that also have a page on meilleurville.lu */}
              {luxUrl && (
                <Card>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2 flex items-center gap-2">
                    <Bus className="h-4 w-4 text-[var(--text-secondary)]" />
                    {L("Travailler au Luxembourg", "Working in Luxembourg")}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mb-3">
                    {L(
                      `Le trajet, les loyers et le nombre d'habitants qui y travaillent sont détaillés sur LuxMeilleurVille, notre site consacré au Grand-Duché.`,
                      `The commute, the rents and how many residents work there are covered on LuxMeilleurVille, our site about the Grand Duchy.`,
                    )}
                  </p>
                  <a href={luxUrl} className="text-sm font-medium text-[var(--accent)] hover:underline">
                    {L(`Vivre à ${city.name} et travailler au Luxembourg →`, `Living in ${city.name}, working in Luxembourg →`)}
                  </a>
                </Card>
              )}

              {/* CTA — partager son expérience via la discussion */}
              <Card className="border-[var(--accent)]/20 bg-[var(--accent)]/5">
                <div className="text-center">
                  <Users className="h-8 w-8 text-[var(--accent)] mx-auto mb-3" />
                  <h3 className="font-semibold text-[var(--text-primary)] mb-2">
                    {L(`Vous habitez ${city.name} ?`, `Do you live in ${city.name}?`)}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mb-4">
                    {L(`Notez ${city.name} en 8 catégories et partagez votre ressenti : vos notes alimentent la note communauté affichée en haut de cette page.`, `Rate ${city.name} across 8 categories and share what it's really like — your ratings feed the community score shown at the top of this page.`)}
                  </p>
                  <RateCityButton label={L("Noter cette ville →", "Rate this city →")} />
                </div>
              </Card>
            </div>

            {/* Données & analyse — full-width grid below the two columns.
                Data-rich cards (distances, rent-vs-buy, voisinage, climat 2040,
                classements thématiques, similar cities) used to live in the
                right rail and stretched it past the main column height, leaving
                an empty middle band on scroll. Now displayed as a balanced grid
                so the page reads as one block on desktop and stacks cleanly
                on mobile. */}
            <div className="band band-sky lg:col-span-3 min-w-0 mt-4 py-10">
              <h2 className="font-display text-2xl text-[var(--text-primary)] mb-1">
                {L("Données", "Data")} &amp; {L("analyse", "analysis")}
              </h2>
              <p className="text-sm text-[var(--text-tertiary)] mb-6">
                {L(`Tout ${city.name}, regroupé par thème — sources officielles, sans bullshit.`, `Everything about ${city.name}, grouped by theme — official sources, no fluff.`)}
              </p>

              <SectionRule emoji="🛡️" label={L("Sécurité & société", "Safety & society")} first />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
                <SafetyDeepCard city={city} locale={locale} />
                <DemographyCard city={city} demography={data.demography} locale={locale} />
                <HealthcareCard city={city} locale={locale} />
                <PublicServicesCard city={city} locale={locale} />
              </div>

              <SectionRule emoji="🏡" label={L("Logement, coût & emploi", "Housing, cost & jobs")} />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
                <RentVsBuyCard citySlug={city.slug} data={data.rentVsBuy} locale={locale} />
                <EmploymentCard city={city} locale={locale} />
              </div>

              <SectionRule emoji="🌍" label={L("Climat & environnement", "Climate & environment")} />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
                <Climate2040Card city={city} locale={locale} />
                <NaturalRisksCard city={city} locale={locale} />
                <WaterStressCard city={city} locale={locale} />
                <AirQualityCard city={city} locale={locale} />
                <NoiseCard city={city} locale={locale} />
                <CyclingCard city={city} locale={locale} />
                {locale !== "en" && <SportLeisureCard city={city} locale={locale} />}
              </div>

              <SectionRule emoji="🧭" label={L("Repères & classements", "Benchmarks & rankings")} />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
                <DistancesCard city={city} locale={locale} />
                <GeographicNeighborsCard cityName={city.name} neighbors={data.geoNeighbors} locale={locale} />
                <Card>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[var(--text-secondary)]" />
                    {L("Classements thématiques", "Themed rankings")}
                  </h3>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                    {data.rankingPositions.map((pos) => (
                      <Link
                        key={pos.slug}
                        href={`/${locale === "en" ? "rankings" : "classements"}/${pos.slug}`}
                        className="flex items-center justify-between gap-2 hover:bg-[var(--bg-elevated)] rounded-md px-1.5 py-1 -mx-1.5 transition-colors group min-w-0"
                      >
                        <span className="text-[11px] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors flex items-center gap-1 min-w-0">
                          <span aria-hidden>{pos.emoji}</span>
                          <span className="truncate">{pos.label}</span>
                        </span>
                        <span className={`text-[11px] font-bold font-mono-data shrink-0 ${pos.color}`}>
                          #{pos.rank}
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    href={locale === "en" ? "/rankings" : "/classements"}
                    className="mt-3 block text-xs text-[var(--accent)] hover:underline"
                  >
                    {L("Voir tous les classements →", "See all rankings →")}
                  </Link>
                </Card>
                <Card>
                  <SimilarCities items={data.similar} locale={locale} />
                </Card>
              </div>
            </div>

            {/* Sub-pages strip — full-width below the two columns. Was in the
                right rail but inflated it past main column height, leaving an
                empty middle band on scroll. Now displayed prominently for
                discovery + better balance. */}
            {/* Eats the content band's bottom padding so pink meets the next
                band — only once hydrated with the overview showing (the tabs
                island sets data-active-tab then): without JS every panel is
                visible and the overlap would cover the next. */}
            <div className="band band-pink lg:col-span-3 min-w-0 -mt-6 py-10 [[data-active-tab=overview]_&]:-mb-10">
              <h2 className="font-display text-2xl text-[var(--text-primary)] mb-4">
                {L(`Explorer ${city.name} en détail`, `Explore ${city.name} in detail`)}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <a
                  href={sub("quartiers", "neighbourhoods")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🏘️ Quartiers", "🏘️ Neighbourhoods")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {neighborhoods.length > 0 ? L(`${neighborhoods.length} quartiers analysés`, `${neighborhoods.length} neighbourhoods analysed`) : L("Sécurité, loyers, ambiance", "Safety, rents, atmosphere")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                {(() => {
                  // F59 — the crawl covers 10 metros today and grows batch by
                  // batch, so most cities still have no OSM data of their own.
                  // For those, surface the nearest crawled neighbour's parks
                  // page: the whole point of F59 was "changer d'air", finding
                  // parks beyond the block you already walk. Honest labelling
                  // makes it clear the card links to a neighbour, not here.
                  const { parksCount: count, parksWithPlayground: withPlay, nearbyParks } = data;
                  if (count > 0) {
                    return (
                      <a
                        href={sub("parcs", "parks")}
                        className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                            {L("🌳 Parcs & espaces verts", "🌳 Parks & green spaces")}
                          </div>
                          <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                            {L(
                              `${count} parcs${withPlay ? ` · ${withPlay} avec aire de jeux` : ""}`,
                              `${count} parks${withPlay ? ` · ${withPlay} with playground` : ""}`,
                            )}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                      </a>
                    );
                  }
                  if (!nearbyParks) return null;
                  const href = `/${locale === "en" ? "cities" : "villes"}/${nearbyParks.slug}/${locale === "en" ? "parks" : "parcs"}`;
                  return (
                    <a
                      href={href}
                      className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                          {L("🌳 Parcs à proximité", "🌳 Nearby parks")}
                        </div>
                        <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                          {L(
                            `${nearbyParks.name} · ${nearbyParks.parksCount} parcs · ${nearbyParks.distanceKm} km`,
                            `${nearbyParks.name} · ${nearbyParks.parksCount} parks · ${nearbyParks.distanceKm} km`,
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                    </a>
                  );
                })()}
                {(() => {
                  // F62 — card only for cities the GBIF crawl has covered, since
                  // the sub-page is generated under the same condition. A crawled
                  // but thinly-surveyed city still gets the card: "effort
                  // insuffisant" is a real answer, and the page explains it.
                  const bio = data.biodiversity;
                  if (!bio) return null;
                  // Effectif plafonné par la pagination GBIF sur 27 villes : il
                  // s'annonce comme un plancher, ici comme sur la sous-page.
                  const sp = bio.speciesTruncated
                    ? L(`au moins ${bio.species}`, `at least ${bio.species}`)
                    : `${bio.species}`;
                  return (
                    <a
                      href={sub("biodiversite", "biodiversity")}
                      className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                          {L("🦋 Biodiversité", "🦋 Biodiversity")}
                        </div>
                        <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                          {/* Trois raisons de n'avoir pas de note, trois phrases
                              différentes. « Effort insuffisant » ne vaut que pour
                              le premier cas : l'appliquer aux deux autres a fait
                              dire à Paris et à toute sa petite couronne — les
                              villes les MIEUX relevées de France — qu'on y
                              observait trop peu. */}
                          {/* Le second segment porte la note des zones protégées,
                              relevée sur les 540 villes depuis le 26/08 et seule
                              note publiée par la sous-page. Sans lui, la carte
                              n'annonçait qu'un effectif d'espèces — un nombre
                              exact mais incomparable d'une ville à l'autre, donc
                              rien à quoi se raccrocher. Il est nommé : sous un
                              titre « Biodiversité », un /10 nu se lirait comme
                              une note de biodiversité, qui n'existe pas. */}
                          {[
                            bio.score != null
                              ? L(
                                  `${sp} espèces · ${bio.score.toFixed(1).replace(".", ",")}/10 à effort égal`,
                                  `${sp} species · ${num1(bio.score, locale)}/10 at equal effort`,
                                )
                              : bio.pending === "incomparable"
                                ? L(`${sp} espèces recensées`, `${sp} species recorded`)
                                : bio.pending === "precision"
                                  ? L(
                                      `${sp} espèces · trop relevée pour notre collecte`,
                                      `${sp} species · richer than our crawl could capture`,
                                    )
                                  : bio.pending === "calibration"
                                    ? L(`${sp} espèces recensées`, `${sp} species recorded`)
                                    : L(
                                        `${sp} espèces · effort d'observation trop faible`,
                                        `${sp} species · survey effort too thin`,
                                      ),
                            bio.protection != null
                              ? L(
                                  `zones protégées ${bio.protection.toFixed(1).replace(".", ",")}/10`,
                                  `protected areas ${num1(bio.protection, locale)}/10`,
                                )
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                    </a>
                  );
                })()}
                <a
                  href={sub("climat", "climate")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("☀️ Climat", "☀️ Climate")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {city.sunshinedays ? L(`${sunshineDays(city.sunshinedays)} j soleil · ${city.avgTempJuly != null ? numRaw(city.avgTempJuly, locale) : "—"}/${city.avgTempJanuary != null ? numRaw(city.avgTempJanuary, locale) : "—"} °C`, `${sunshineDays(city.sunshinedays)} sunny days · ${city.avgTempJuly ?? "—"}/${city.avgTempJanuary ?? "—"} °C`) : L("Températures, ensoleillement", "Temperatures, sunshine")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("transports", "transport")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🚊 Transports", "🚊 Transport")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Métro, tram, TGV, vélo", "Metro, tram, high-speed rail, bike")} · {num1(city.scores.transport, locale)}/10
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("ecoles", "schools")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🎓 Écoles", "🎓 Schools")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Université, CPGE", "Universities, prep schools")} · {num1(city.scores.schools, locale)}/10
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("fiscalite", "tax")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("💰 Fiscalité", "💰 Local taxes")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Taxe foncière, THRS, DMTO", "Property tax, second-home tax, transfer duties")} · {city.department}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("saisons", "seasons")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🌸 Saisons", "🌸 Seasons")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Printemps · été · automne · hiver", "Spring · summer · autumn · winter")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("teletravail", "remote-work")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("💻 Télétravail", "💻 Remote work")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Fibre, coworking, profil idéal", "Fibre, coworking, ideal profile")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("cout-de-la-vie", "cost-of-living")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🪙 Coût de la vie", "🪙 Cost of living")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Loyers, achat, budget mensuel réaliste", "Rents, purchase, realistic monthly budget")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={locale === "en" ? `/household-cost/${city.slug}` : `/cout-menage/${city.slug}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🏠 Coût ménage", "🏠 Household cost")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Solo · couple · famille · retraité", "Single · couple · family · retiree")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("risques", "natural-risks")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("⚠️ Risques naturels", "⚠️ Natural risks")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Inondation · sismicité · argile · feux", "Flooding · seismicity · clay soil · wildfire")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("eau", "water")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("💧 Stress hydrique", "💧 Water stress")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Sécheresse · nappes · restrictions", "Drought · groundwater · restrictions")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("air", "air-quality")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {locale === "en" ? "🌬️ Air quality" : <>🌬️ Qualité de l&apos;air</>}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("NO2 · particules · ozone · pollens", "NO2 · particulates · ozone · pollen")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("bruit", "noise")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🔊 Bruit", "🔊 Noise")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Routier · aérien · ferroviaire · nocturne", "Road · air · rail · night-time")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("sante", "healthcare")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🩺 Accès aux soins", "🩺 Healthcare access")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Médecins · spécialistes · urgences", "GPs · specialists · A&E")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("emploi", "employment")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("💼 Marché du travail", "💼 Job market")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Chômage · dynamisme · salaires", "Unemployment · momentum · pay")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("velo", "cycling")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🚲 Vélo", "🚲 Cycling")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Réseau · relief · sécurité · climat", "Network · terrain · safety · climate")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("securite", "safety")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🛡️ Sécurité", "🛡️ Safety")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Biens · personnes · nuit · VFFS", "Property · persons · night · domestic violence")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("demographie", "demographics")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("👥 Démographie", "👥 Demographics")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Vieillis. · jeunes · trajectoire · renouv.", "Ageing · youth · trajectory · renewal")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                {locale !== "en" && (
                  <a
                    href={`/villes/${city.slug}/commerces`}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                        🛍️ Commerces
                      </div>
                      <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                        Couverture · marchés · grandes surfaces · centre-ville
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                  </a>
                )}
                <a
                  href={sub("statistiques", "statistics")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("📊 Statistiques", "📊 Statistics")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Population · salaire · chômage · structure d’âge", "Population · wage · unemployment · age structure")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("services-publics", "public-services")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🏛️ Services publics", "🏛️ Public services")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Écoles · médiath. · Poste · mairie", "Schools · libraries · post office · town hall")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("a-faire", "things-to-do")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🎯 Que faire ici ?", "🎯 Things to do here")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Activités, sorties, bons plans 2027", "Activities, days out, local tips 2027")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("sport", "sports-leisure")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🏋️ Sport & loisirs", "🏋️ Sport & leisure")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Équipements · outdoor · clubs · climat", "Facilities · outdoor · clubs · climate")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("avis-honnete", "honest-review")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🧭 Avis honnête", "🧭 Honest review")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Synthèse algorithmique — pour qui, contre qui", "Algorithmic synthesis — who it fits, who it doesn't")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("louer-ou-acheter", "own-vs-rent")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🔑 Louer ou acheter", "🔑 Own vs rent")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Seuil de rentabilité, mensualités, scénarios", "Break-even point, monthly payments, scenarios")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("climat-2040", "climate-2040")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🌡️ Climat 2040", "🌡️ Climate 2040")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Projections ARPEGE — canicule, sécheresse, été", "ARPEGE projections — heatwaves, drought, summer")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={locale === "en" ? `/vacations/${city.slug}` : `/vacances/${city.slug}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🌴 Vacances ici", "🌴 Holidays here")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Quand y aller, quoi y faire, hôtels", "When to go, what to do, hotels")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("s-installer", "get-settled")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {locale === "en" ? "📦 Get settled" : <>📦 S&apos;installer</>}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Logement, internet, démarches admin", "Housing, internet, admin paperwork")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("connexion-internet", "internet-quality")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🌐 Connexion internet", "🌐 Internet quality")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Fibre, débit, couverture", "Fibre, speed, coverage")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("logement", "housing")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🏠 Logement", "🏠 Housing")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Loyers, tension marché, quartiers", "Rents, market pressure, neighbourhoods")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("tension-locative", "rental-market")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🔑 Tension locative", "🔑 Rental market")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Délai, candidats/annonce, dossier requis", "Wait time, applicants per listing, paperwork needed")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("profils", "profiles")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("👤 Profils de vie", "👤 Life profiles")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Expats, retraités, étudiants, télétravail", "Expats, retirees, students, remote workers")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={locale === "en" ? `/cities/${city.slug}/single-parent` : `/villes/${city.slug}/parent-solo`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🧑‍🍼 Parent solo", "🧑‍🍼 Single parent")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L(
                        "Un seul revenu, un seul conducteur : ce qui tient",
                        "One income, one driver — what actually works",
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("questions", "questions")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("❓ Questions fréquentes", "❓ Frequent questions")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("13 réponses chiffrées 2027", "13 data-backed answers, 2027")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("agenda", "calendar")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("📅 Agenda mois par mois", "📅 Month-by-month calendar")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Festivals, marchés, saisons 2027", "Festivals, markets, seasons 2027")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("mentalite-locale", "local-mindset")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("✨ Mentalité locale", "✨ Local mindset")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Tempo, ouverture, café, archetype régional", "Pace, openness, café culture, regional archetype")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("vibe", "vibe")}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("⚡ Ambiance de la ville", "⚡ City vibe")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Calme, animé, festif, ressourcant — estimé", "Calm, lively, festive, restorative — estimated")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("synthese", "synthesis")}
                  className="flex items-center justify-between rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 hover:border-[var(--accent)] hover:shadow-md transition-all px-5 py-4 group"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("✨ Synthèse 8 axes", "✨ 8-axis synthesis")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Tous les composites en un écran", "Every composite on one screen")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                <a
                  href={sub("empreinte", "fingerprint")}
                  className="flex items-center justify-between rounded-xl border border-[var(--accent)]/30 bg-gradient-to-br from-[var(--accent)]/10 to-[var(--bg-surface)] hover:border-[var(--accent)] hover:shadow-md transition-all px-5 py-4 group sm:col-span-2 lg:col-span-1 min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {L("🌸 Empreinte de la ville", "🌸 City fingerprint")}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {L("Signature visuelle unique, dérivée des 8 axes", "Unique visual signature, derived from the 8 axes")}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </a>
                {locale === "fr" && (
                  <a
                    href={`/badge/${city.slug}`}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 hover:shadow-md transition-all px-5 py-4 group sm:col-span-2 lg:col-span-1 min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                        🏷️ Badge à embarquer
                      </div>
                      <div className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                        Rang national + score, code HTML à coller sur votre site
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                  </a>
                )}
              </div>
            </div>
          </>) },
          { id: "scores", className: "max-w-2xl space-y-6", children: (<>
            <Card className="overflow-hidden">
              <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:gap-6">
                <div className="shrink-0">
                  <CityFingerprint city={city} size={260} showFooter={false} locale={locale} />
                </div>
                <div className="min-w-0 text-center sm:text-left">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                    <Sparkles className="h-3 w-3" /> {L("Empreinte générative", "Generative fingerprint")}
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-[var(--text-primary)]">
                    {L(`La signature visuelle de ${city.name}`, `The visual signature of ${city.name}`)}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {L("Une forme unique, calculée à partir des 8 axes de score. Plus un pétale est long et coloré, plus la ville est forte sur cet axe — la silhouette globale révèle son profil d'un coup d'œil.", "A unique shape, computed from the 8 score axes. The longer and more vivid a petal, the stronger the city on that axis — the overall silhouette reveals its profile at a glance.")}
                  </p>
                  <p className="mt-2 text-xs text-[var(--text-tertiary)]">
                    {L("Deux villes n'ont jamais la même empreinte.", "No two cities share the same fingerprint.")}
                  </p>
                </div>
              </div>
            </Card>
            <Card>
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-6">
                {L("Scores détaillés", "Detailed scores")} — {city.name}
              </h2>
              <div className="space-y-4">
                {SCORE_LABELS.map(({ key, icon: Icon }) => (
                  <div key={key} className="flex items-center gap-4">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--bg-elevated)]">
                      <Icon className="h-4 w-4 text-[var(--text-secondary)]" />
                    </div>
                    <div className="flex-1">
                      <ScoreBar label={SCORE_AXIS_LABELS[key]} score={city.scores[key]} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </>) },
          { id: "reviews", className: "max-w-3xl", children: (
            <Card>
              <div className="text-center py-6">
                <div className="text-4xl mb-3">💬</div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-2">
                  {L("Les vrais témoignages sont en bas de la page", "The real testimonials are at the bottom of the page")}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-5">
                  {L(`Pas de faux avis ici. La discussion sur ${city.name} est ouverte plus bas — lisez les retours et partagez le vôtre.`, `No fake reviews here. The discussion about ${city.name} is open below — read what people say and add your own.`)}
                </p>
                <a
                  href="#discussions"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] text-white px-5 py-2.5 text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
                >
                  {L("Aller aux témoignages →", "Go to testimonials →")}
                </a>
              </div>
            </Card>
          ) },
          { id: "data", className: "max-w-2xl", children: (
            <Card>
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-6">
                {L("Données brutes", "Raw data")} — {city.name}
              </h2>
              <div className="space-y-3">
                {[
                  { label: L("Code INSEE", "INSEE code"), value: city.inseeCode ?? "—" },
                  { label: L("Population", "Population"), value: formatNumber(city.population ?? 0) + L(" hab.", " inhab.") },
                  { label: L("Département", "Department"), value: city.department ?? "—" },
                  { label: L("Région", "Region"), value: city.region ?? "—" },
                  { label: L("Altitude", "Elevation"), value: city.elevation ? `${city.elevation} m` : "—" },
                  { label: L("Ensoleillement / an", "Sunshine / year"), value: city.sunshinedays ? L(`${sunshineDays(city.sunshinedays)} j (${sunshineHours(city.sunshinedays)})`, `${sunshineDays(city.sunshinedays)} days (${sunshineHours(city.sunshinedays)})`) : "—" },
                  { label: L("Temp. moyenne juillet", "Avg. July temp."), value: city.avgTempJuly ? `${numRaw(city.avgTempJuly, locale)}°C` : "—" },
                  { label: L("Temp. moyenne janvier", "Avg. January temp."), value: city.avgTempJanuary ? `${numRaw(city.avgTempJanuary, locale)}°C` : "—" },
                  ...(housing ? [
                    { label: L("Loyer moyen T1", "Avg. studio rent"), value: `${housing.avgRentT1} ${L("€/mois", "€/mo")}` },
                    { label: L("Loyer moyen T2", "Avg. 1-bed rent"), value: `${housing.avgRentT2} ${L("€/mois", "€/mo")}` },
                    { label: L("Loyer moyen T3", "Avg. 2-bed rent"), value: `${housing.avgRentT3} ${L("€/mois", "€/mo")}` },
                    { label: L("Prix achat moyen", "Avg. purchase price"), value: `${housing.avgBuyPriceM2.toLocaleString(locale === "en" ? "en-GB" : "fr-FR")} €/m²` },
                  ] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between border-b border-[var(--border)] pb-3 last:border-0 last:pb-0">
                    <span className="text-sm text-[var(--text-secondary)]">{label}</span>
                    <span className="text-sm font-medium text-[var(--text-primary)]">{value}</span>
                  </div>
                ))}
              </div>
            </Card>
          ) },
        ]}
      />

      {/* Discussions — moved up so the testimonial CTAs (#discussions anchor)
          land somewhere meaningful instead of scrolling to the very bottom. */}
      <section className="band band-aqua py-12">
        <div id="discussions" className="mx-auto max-w-5xl px-4 sm:px-6 scroll-mt-24">
          <CityDiscussionTabs citySlug={city.slug} cityName={city.name} locale={locale} />
          <div className="mt-4 max-w-sm">
            <AlerteForm citySlug={city.slug} cityName={city.name} locale={locale} />
          </div>
        </div>
      </section>

      {/* FAQ accordion */}
      <section className="band band-lilac py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-display text-2xl text-[var(--text-primary)] mb-6">
            {L("Questions fréquentes", "Frequently asked questions")} — {city.name}
          </h2>
          <div className="space-y-2">
            {faq.map((item, i) => (
              // Native <details>: every answer is in the static HTML, so
              // crawlers and no-JS readers see the prose, not just JSON-LD.
              <details key={i} className="group rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden shadow-[0_6px_18px_-12px_rgba(79,70,229,0.35)]">
                <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-[var(--bg-surface)] hover:bg-[var(--band-indigo)] group-open:border-l-[3px] group-open:border-[var(--accent)] transition-colors">
                  <span className="text-sm font-medium text-[var(--text-primary)]">{item.q}</span>
                  <ChevronDown className="h-4 w-4 flex-shrink-0 text-[var(--text-tertiary)] transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-5 py-4 bg-[var(--bg-surface)] border-t border-[var(--border)]">
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Compare bar */}
      {data.compareSuggestions.length > 0 && (
        <div className="band band-white py-5">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-[var(--text-secondary)] flex-shrink-0">{L(`Comparer ${city.name} avec :`, `Compare ${city.name} with:`)}</span>
              {data.compareSuggestions.map((c) => (
                <a
                  key={c.slug}
                  href={`/${locale === "en" ? "compare" : "comparer"}/${c.comparePair}`}
                  className="rounded-full border border-[var(--accent)]/25 bg-[var(--band-indigo)] px-3 py-1 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                >
                  {c.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </CityReviewProvider>
    </div>
  );
}

/**
 * « En bref : vivre à X » (2026-11-23, stratégie d'audience) : répond en haut de
 * la fiche à l'intention « vivre à X / X avis » avant le hero chargé (stats,
 * badge, photo). Deux axes les mieux et les moins bien notés, valeurs rendues
 * (`CITIES_SEED` calibré, jamais un littéral du seed), loyer T2 de `HOUSING`,
 * puis l'appel à l'avis — celui que cherchent les visiteurs venus de
 * « ville idéale ». Composant serveur ; seul le bouton d'avis est une île.
 */
function CityInBrief({ city, rentT2, labels, L, sub, installGuideHref, locale }: {
  city: CitySeed;
  locale: "fr" | "en";
  installGuideHref?: string;
  rentT2?: number;
  labels: Record<keyof CitySeed["scores"], string>;
  L: (fr: string, en: string) => string;
  sub: (fr: string, en: string) => string;
}) {
  const axes = (Object.keys(city.scores) as (keyof CitySeed["scores"])[])
    .filter((k) => k !== "global")
    .map((k) => ({ k, v: city.scores[k] }))
    .sort((a, b) => b.v - a.v);
  // 3 forces et 3 faiblesses (8 axes : jamais de recouvrement).
  const best = axes.slice(0, 3);
  const worst = axes.slice(-3).reverse();
  const facts = cityLocalFacts(city.slug);
  const chip = "inline-flex items-baseline gap-1.5 rounded-full px-3 py-1 text-sm";
  return (
    <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/85 p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent)] mb-2.5">
        {L(`En bref : vivre à ${city.name}`, `In short: living in ${city.name}`)}
      </p>
      <div className="flex flex-wrap gap-2 mb-3">
        <span className={`${chip} bg-[var(--accent)]/10 text-[var(--text-primary)]`}>
          {L("Note", "Score")} <strong className={`font-mono-data ${scoreColor(city.scores.global)}`}>{formatScore(city.scores.global, locale)}/10</strong>
        </span>
        {rentT2 ? (
          <span className={`${chip} bg-[var(--accent)]/10 text-[var(--text-primary)]`}>
            {L("Loyer T2", "2-room rent")} <strong className="font-mono-data">≈ {formatNumber(rentT2)} €{L("/mois", "/month")}</strong>
          </span>
        ) : null}
        {best.map(({ k, v }) => (
          <span key={k} className={`${chip} border border-emerald-200/80 bg-emerald-50/70 text-emerald-800`}>
            <Check className="h-3.5 w-3.5 self-center" aria-hidden /> {labels[k]} <strong className="font-mono-data">{formatScore(v, locale)}</strong>
          </span>
        ))}
        {worst.map(({ k, v }) => (
          <span key={k} className={`${chip} border border-rose-200/80 bg-rose-50/70 text-rose-800`}>
            <X className="h-3.5 w-3.5 self-center" aria-hidden /> {labels[k]} <strong className="font-mono-data">{formatScore(v, locale)}</strong>
          </span>
        ))}
      </div>
      {facts.length > 0 ? (
        <div className="mb-3">
          <p className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">
            {L(`Ce qui distingue ${city.name}`, `What sets ${city.name} apart`)}
          </p>
          <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
            {facts.map((f) => (
              <li key={f.source + f.fr.slice(0, 24)} className="flex gap-2">
                <Sparkles className="h-3.5 w-3.5 mt-1 shrink-0 text-[var(--accent-pink)]" aria-hidden />
                <span>{L(f.fr, f.en)} <span className="text-xs opacity-80">{L(`(source : ${f.source})`, `(source: ${f.source})`)}</span></span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <RateCityButton
          label={L(`Vous habitez ${city.name} ? Donnez votre avis`, `Live in ${city.name}? Leave a review`)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold px-4 py-2 min-h-[40px] hover:bg-[var(--accent-hover)] transition-colors"
        />
        <Link href={sub("quartiers", "neighbourhoods")} className="inline-flex items-center rounded-xl border border-[var(--border)] px-3 py-2 min-h-[40px] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors">
          {L("Quels quartiers ?", "Which neighbourhoods?")}
        </Link>
        <Link href={sub("avis-honnete", "honest-review")} className="inline-flex items-center rounded-xl border border-[var(--border)] px-3 py-2 min-h-[40px] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors">
          {L("Notre avis honnête", "Our honest review")}
        </Link>
        {installGuideHref ? (
          <Link href={installGuideHref} className="inline-flex items-center rounded-xl border border-[var(--border)] px-3 py-2 min-h-[40px] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors">
            {L(`Guide : s'installer à ${city.name}`, `Guide: moving to ${city.name}`)}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
