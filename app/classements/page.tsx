import { Metadata } from "next";
import { socialMeta } from "@/lib/social-meta";
import { EQUALITY_PATH, isEqualityReleased } from "@/lib/fr-index-policy";
import { EQUALITY_RANKED } from "@/lib/gender-equality";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AmbientBackground } from "@/components/AmbientBackground";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CITIES_SEED } from "@/data/cities-seed";
import { CityCard } from "@/components/CityCard";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { ClassementsJumpNav } from "@/components/ClassementsJumpNav";
import Link from "@/components/AppLink";
import {
  Laptop, Home, TreePine, GraduationCap, Palmtree, ArrowRight, Wallet,
  Sun, Shield, Music, Bike, Building2, Heart, Leaf, CloudSun, KeyRound, Rocket,
  ChefHat, Waves,
} from "lucide-react";
import type { City } from "@/lib/types";
import { RANKINGS_COUNT } from "@/lib/site-stats";
import { getRankedCities, type RankingSlug } from "@/lib/rankings";
import { pathAlternates } from "@/lib/i18n";
import { clampMeta } from "@/lib/brand";
import { fr1, joinFr, tieSafeHead } from "@/lib/serp-lead";
import { SIZE_RANKINGS, sizeCities, sizeLead } from "@/lib/size-rankings";

const BY_SCORE = [...CITIES_SEED].sort((a, b) => b.scores.global - a.scores.global);
const LEAD = tieSafeHead(BY_SCORE, (c) => c.scores.global, 4);
const LEAD_BIG = tieSafeHead(
  BY_SCORE.filter((c) => (c.population ?? 0) >= 100_000),
  (c) => c.scores.global,
  3,
);

export const metadata: Metadata = {
  title: `Villes où il fait bon vivre : classement 2027 de ${CITIES_SEED.length} villes`,
  description: clampMeta(
    `${joinFr(LEAD.map((c) => `${c.name} (${fr1(c.scores.global)})`))} en tête ; ${joinFr(LEAD_BIG.map((c) => c.name))} pour les grandes villes. ${RANKINGS_COUNT} classements thématiques.`,
    165,
  ),
  ...socialMeta({
    title: "Classements des meilleures villes françaises 2027",
    description: `${RANKINGS_COUNT} classements thématiques : télétravail, famille, budget, soleil, sécurité, culture, gastronomie, investissement, logement, jeunes actifs et plus.`,
    path: "/classements",
    imageFile: true,
  }),
  alternates: pathAlternates("/classements", "/rankings"),
};

function seedToCity(s: (typeof CITIES_SEED)[number]): City {
  return {
    id: s.slug,
    slug: s.slug,
    name: s.name,
    region: s.region,
    department: s.department,
    population: s.population,
    latitude: s.latitude,
    longitude: s.longitude,
    scores: s.scores,
    characterTags: s.characterTags,
    reviewCount: 180 + Math.floor(s.scores.global * 30),
    sunshinedays: s.sunshinedays,
    avgTempJuly: s.avgTempJuly,
    avgTempJanuary: s.avgTempJanuary,
  };
}

// « Couleurs » (2026-10-25): one colour band per category, rotated so two
// neighbours never share a band; icon tiles use the vivid .grad-head-N headers.
const BANDS = ["band-indigo", "band-pink", "band-sky", "band-aqua", "band-lilac"] as const;

// Same order as RANKING_META: the « Classement NN » number shown here is
// recomputed from RANKING_META on each /classements/[slug] hero.
const CATEGORIES = [
  { slug: "teletravail", label: "Télétravail", icon: Laptop, desc: "Fibre, coworking, café culture, qualité de vie", scoreKey: "remoteWork" },
  { slug: "famille", label: "Famille", icon: Home, desc: "Écoles, sécurité, espaces verts, prix", scoreKey: "schools" },
  { slug: "nature", label: "Nature & Sport", icon: TreePine, desc: "Randonnée, vélo, montagne, mer", scoreKey: "nature" },
  { slug: "etudiant", label: "Étudiant", icon: GraduationCap, desc: "Université, coût, culture, mobilité", scoreKey: "culture" },
  { slug: "retraite", label: "Retraite", icon: Palmtree, desc: "Douceur de vivre, santé, calme, soleil", scoreKey: "life" },
  { slug: "budget", label: "Moins chères", icon: Wallet, desc: "Loyer, coût de la vie, pouvoir d'achat réel", scoreKey: "cost" },
  { slug: "soleil", label: "Soleil & Douceur", icon: Sun, desc: "Ensoleillement, température, qualité de l'air", scoreKey: "nature" },
  { slug: "securite", label: "Sécurité", icon: Shield, desc: "Criminalité, sentiment de sécurité, cohésion sociale", scoreKey: "safety" },
  { slug: "culture", label: "Vie culturelle", icon: Music, desc: "Musées, festivals, patrimoine, théâtres", scoreKey: "culture" },
  { slug: "mobilite", label: "Sans voiture", icon: Bike, desc: "Transports, vélo, marchabilité, TGV", scoreKey: "transport" },
  { slug: "investissement", label: "Investissement", icon: Building2, desc: "Prix accessibles, rendement locatif, attractivité", scoreKey: "cost" },
  { slug: "sante", label: "Santé & Soins", icon: Heart, desc: "Densité médicale, hôpitaux, qualité de l'air, bien-être", scoreKey: "life" },
  { slug: "climat", label: "Climat de confort", icon: CloudSun, desc: "Données réelles : ensoleillement, douceur d'été, clémence d'hiver", scoreKey: "nature" },
  { slug: "logement", label: "Logement abordable", icon: KeyRound, desc: "Données DVF + Observatoires loyers : loyer T2, prix au m², coût de vie", scoreKey: "cost" },
  { slug: "jeunes-actifs", label: "Jeunes actifs", icon: Rocket, desc: "Cadres 25-39 ans, TGV, fibre, culture, premier salaire compatible", scoreKey: "culture" },
  { slug: "gastronomie", label: "Gastronomie", icon: ChefHat, desc: "Étoilés Michelin, Bib Gourmand, AOC, marchés couverts, terroir", scoreKey: "culture" },
  { slug: "ecologie", label: "Écologie & Air", icon: Leaf, desc: "Qualité de l'air, mobilité douce, espaces verts, bas-carbone", scoreKey: "nature" },
  { slug: "cyclistes", label: "Vélo & cyclistes", icon: Bike, desc: "Note FUB, pistes cyclables sécurisées, continuité, intermodalité train+vélo", scoreKey: "transport" },
  { slug: "bord-de-mer", label: "Bord de mer", icon: Waves, desc: "Villes côtières où vivre à l'année — trait de côte SHOM, ensoleillement, patrimoine maritime", scoreKey: "nature" },
] as const;

// Pages déjà en page 1-2 de Google, liées avec l'ancre que les gens tapent (2026-12-22).
const DATA_LINKS = [
  { href: "/guides/villes-taux-de-pauvrete-niveau-de-vie-409-villes-2026", label: "Taux de pauvreté par ville", text: "Insee, 409 villes : de 6 % à 46 %." },
  { href: "/guides/villes-chomage-le-plus-bas-et-le-plus-haut-414-villes-2026", label: "Taux de chômage par ville", text: "Insee, recensement 2023, 414 villes." },
  { href: "/guides/villes-salaires-les-plus-eleves-et-les-plus-bas-358-villes-2026", label: "Salaire moyen par ville", text: "Insee, 358 villes d'emploi, croisé avec le loyer." },
  { href: "/guides/villes-les-plus-agees-de-france-part-des-75-ans-et-plus-2026", label: "Villes les plus âgées de France", text: "Part des 75 ans et plus dans 413 villes." },
  { href: "/qualite-de-l-air", label: "Villes les plus polluées de France", text: "Air mesuré en station : NO₂, particules fines, ozone." },
  { href: "/vivre-avec/1500-euros", label: "Vivre avec 1 500 € par mois", text: "Les villes où un T2 tient dans ce budget." },
] as const;

export default function ClassementsPage() {
  const allCities = CITIES_SEED.map(seedToCity);
  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Classements", path: "/classements" },
  ]);

  return (
    <main id="main-content" className="min-h-screen relative">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <AmbientBackground />
      <Navbar />

      {/* Hero */}
      <section className="relative pt-20 pb-12 bg-aurora">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/80 ring-1 ring-[var(--accent)]/20 px-3 py-1 text-xs uppercase tracking-widest text-[var(--accent-hover)] font-semibold mb-4 shadow-sm">
            Édition 2027 · {CATEGORIES.length} classements
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold text-[var(--text-primary)] mb-4 tracking-tight leading-[1.05]">
            Villes où il fait bon vivre :{" "}<br className="hidden sm:block" />
            les <span className="font-display gradient-text-anim italic">classements</span> 2027
          </h1>
          <p className="text-[var(--text-secondary)] text-lg max-w-2xl mx-auto">
            {LEAD.map((c, i) => (
              <span key={c.slug}>
                {i > 0 ? (i === LEAD.length - 1 ? " et " : ", ") : ""}
                <Link href={`/villes/${c.slug}`} className="font-semibold text-[var(--accent)] hover:underline">
                  {c.name}
                </Link>{" "}
                ({fr1(c.scores.global)}/10)
              </span>
            ))}{" "}
            ont les meilleures notes de nos {CITIES_SEED.length} villes. Parmi les grandes villes :{" "}
            {joinFr(LEAD_BIG.map((c) => `${c.name} (${fr1(c.scores.global)})`))}. Voir{" "}
            <Link href="/leaderboard" className="text-[var(--accent)] hover:underline">
              le classement général
            </Link>
            ,{" "}
            <Link href="/avis" className="text-[var(--accent)] hover:underline">
              les notes et avis par ville
            </Link>
            , ou choisissez un thème ci-dessous.
          </p>
        </div>
      </section>

      {/* Par taille de ville : « meilleures grandes villes », « ville moyenne », « petites villes » (2026-12-29) */}
      <section className="band band-white py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Par taille de ville</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {SIZE_RANKINGS.map((d) => (
              <li key={d.slug}>
                <Link
                  href={`/classements/${d.slug}`}
                  className="block h-full rounded-2xl bg-[var(--bg-canvas)] px-4 py-3 ring-1 ring-[var(--accent)]/15 hover:ring-[var(--accent)]/50"
                >
                  <span className="block font-semibold text-[var(--accent)]">
                    <span aria-hidden>{d.emoji}</span> Meilleures {d.plural}
                  </span>
                  <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">
                    {sizeCities(d.slug).length} villes {d.range}. En tête :{" "}
                    {joinFr(sizeLead(d.slug).map((c) => `${c.name} (${fr1(c.score)})`))}.
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Classement égalité femmes-hommes : lié à partir de sa sortie (lib/fr-index-policy.ts). */}
      {isEqualityReleased() && (
        <section className="band band-pink py-6">
          <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-[var(--text-primary)]">
              <span className="plaque plaque-small mr-2">⚖️ Nouveau</span>
              Égalité entre les femmes et les hommes : {EQUALITY_RANKED.length} villes notées sur l&apos;emploi, le salaire, les élues,
              l&apos;accueil des enfants et la maternité.
            </p>
            <Link href={EQUALITY_PATH} className="shrink-0 font-semibold text-[var(--accent)] hover:underline">
              Voir le classement →
            </Link>
          </div>
        </section>
      )}

      {/* Quick jump chips with scrollspy */}
      <ClassementsJumpNav
        categories={CATEGORIES.map(({ slug, label }) => ({ slug, label }))}
      />

      {/* Sections */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {CATEGORIES.map((cat, idx) => {
          // Custom-compute rankings (climat, logement, bord-de-mer) can't be
          // previewed by raw axis sort — fall back to the canonical ranker
          // so the homepage top-3 matches the detail page.
          const usesCustomScorer =
            cat.slug === "climat" || cat.slug === "logement" || cat.slug === "bord-de-mer";
          const top3 = usesCustomScorer
            ? getRankedCities(cat.slug as RankingSlug).slice(0, 3).map((r) => r.city)
            : [...allCities]
                .sort(
                  (a, b) =>
                    b.scores[cat.scoreKey as keyof typeof b.scores] -
                    a.scores[cat.scoreKey as keyof typeof a.scores]
                )
                .slice(0, 3);
          const winner = top3[0];

          return (
            <ScrollReveal key={cat.slug}>
              <section
                id={`cat-${cat.slug}`}
                className={`band ${BANDS[idx % BANDS.length]} scroll-mt-32 py-12 sm:py-14`}
              >
                {/* Section header — vivid gradient icon tile (rotated by index),
                    numbered pill, title. The band carries the category colour;
                    greens, amber, violet… stay reserved for score tiers. */}
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div
                    className={`grad-head-${idx % 6} flex h-12 w-12 items-center justify-center shrink-0 rounded-2xl shadow-[0_8px_20px_-10px_rgba(79,70,229,0.8)]`}
                    aria-hidden
                  >
                    <cat.icon className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="mb-1 inline-block rounded-full bg-white/80 px-2 py-0.5 font-mono-data text-[11px] uppercase tracking-[0.14em] text-[var(--accent-hover)] ring-1 ring-[var(--accent)]/15">
                      Classement {String(idx + 1).padStart(2, "0")} / {String(CATEGORIES.length).padStart(2, "0")}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                        Top villes — {cat.label}
                      </h2>
                      <span className="rounded-full bg-white text-[var(--accent-pink)] ring-1 ring-[var(--accent-pink)]/25 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
                        N°1 {winner.name}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] mt-0.5">{cat.desc}</p>
                  </div>
                  <Link
                    href={`/classements/${cat.slug}`}
                    className="hidden sm:inline-flex items-center gap-1 rounded-full btn-couleurs px-4 py-2 text-sm font-semibold"
                  >
                    Classement complet
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {/* Podium — CityCard already prints the rank, so no medal overlay. */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {top3.map((city, i) => (
                    <CityCard key={city.slug} city={city} rank={i + 1} />
                  ))}
                </div>

                <div className="mt-3 sm:hidden text-right">
                  <Link
                    href={`/classements/${cat.slug}`}
                    className="inline-flex rounded-full btn-couleurs px-4 py-2 text-sm font-semibold"
                  >
                    Voir le classement complet →
                  </Link>
                </div>
              </section>
            </ScrollReveal>
          );
        })}
      </div>

      <section className="band band-white py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Pauvreté, chômage, salaires, air, loyers : les chiffres par ville</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {DATA_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="block h-full rounded-2xl bg-[var(--bg-canvas)] px-4 py-3 ring-1 ring-[var(--accent)]/15 hover:ring-[var(--accent)]/50"
                >
                  <span className="block font-semibold text-[var(--accent)]">{l.label}</span>
                  <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">{l.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">

        <FeedbackWidget />

      </div>

      <Footer />
    </main>
  );
}
