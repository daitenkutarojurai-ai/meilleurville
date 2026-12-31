import { Metadata } from "next";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { VideoSection } from "@/components/VideoSection";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AmbientBackground } from "@/components/AmbientBackground";
import { CommentSection } from "@/components/CommentSection";
import { RANKING_META, getRankedCities, type RankingSlug } from "@/lib/rankings";
import { CityCard } from "@/components/CityCard";
import { Card } from "@/components/ui/Card";
import { ArrowUpRight, BookOpen, CheckCircle, Info } from "lucide-react";
import { HOUSING } from "@/data/housing";
import { GUIDES } from "@/data/guides";
import { scoreColor } from "@/lib/utils";
import { clampMeta } from "@/lib/brand";
import { socialMeta } from "@/lib/social-meta";
import { RankingVerdict } from "@/components/RankingVerdict";
import { joinFr, tieSafeHead } from "@/lib/serp-lead";

// Titres de résultat Google quand le H1 (`headline`) dépasse ~60 caractères.
// Description de résultat propre à un classement dont le texte éditorial ouvre mal un extrait
// (2026-11-27, cibles § 7 : gastronomie 1 333 impr., CTR 0,75 %).
const SERP_DESC: Record<string, string> = {
  gastronomie:
    "Où manger le mieux en France ? Classement 2027 des villes par scène culinaire, marchés, terroir et prix d'un repas honnête. Score estimé : ni Michelin ni Bib comptés.",
};
const SERP_TITLE: Record<string, string> = {
  ecologie: "Villes les plus écologiques de France : nature, air, vélo",
  // 2026-11-23 : titres alignés sur les requêtes (docs/seo/cibles.md § 4 et § 7).
  budget: "Villes les moins chères où bien vivre : top 2027 et loyers",
  gastronomie: "Villes de France où l'on mange le mieux : classement 2027",
  "bord-de-mer": "Meilleures villes en bord de mer où vivre : classement 2027",
  // 2026-12-31 : l'année dans le titre des classements qui ne l'avaient pas (audit du site, édition 2027).
  teletravail: "Meilleures villes pour télétravailler : classement 2027",
  famille: "Meilleures villes pour une famille : classement 2027",
  nature: "Meilleures villes pour les amoureux de la nature : top 2027",
  etudiant: "Meilleures villes étudiantes de France : classement 2027",
  retraite: "Meilleures villes pour la retraite : classement 2027",
  soleil: "Villes les plus ensoleillées de France : classement 2027",
  securite: "Villes les plus sûres de France : classement 2027",
  culture: "Villes à la meilleure vie culturelle : classement 2027",
  mobilite: "Meilleures villes pour vivre sans voiture : classement 2027",
  investissement: "Meilleures villes où investir en immobilier : top 2027",
  sante: "Meilleures villes pour la santé et les soins : top 2027",
  climat: "Villes au climat le plus agréable : classement 2027",
};
/** Classement « moins chères » : les premières villes (ex æquo jamais coupés) avec leur loyer T2. */
function budgetLead(): { name: string; slug: string; rent: number }[] {
  const ranked = getRankedCities("budget");
  return tieSafeHead(ranked, (r) => Number(r.score.toFixed(1)), 5).flatMap((r) => {
    const rent = HOUSING[r.city.slug]?.avgRentT2;
    return rent ? [{ name: r.city.name, slug: r.city.slug, rent }] : [];
  });
}
import { hreflangLanguages } from "@/lib/i18n";
import { RankingTableTail, type RankingTailRow } from "./RankingTableTail";

// ISR Reads optimization: pure SSG (no Vercel Data Cache layer).
// revalidate=false → page built once at deploy, served from static edge cache.
export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(RANKING_META).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!(slug in RANKING_META)) return {};
  const meta = RANKING_META[slug as RankingSlug];
  // meta.description doubles as the on-page intro, so it runs 250–515 chars —
  // fine as body copy, three times what a SERP renders. Clamp the tag only.
  const metaDesc =
    slug === "budget"
      ? clampMeta(`Loyer d'un T2 : ${joinFr(budgetLead().map((c) => `${c.rent} € à ${c.name}`))}. Prix bas et qualité de vie croisés.`, 165)
      : clampMeta(SERP_DESC[slug] ?? meta.description);
  return {
    // `headline` est aussi le H1 : un titre de résultat plus court se déclare ici.
    title: SERP_TITLE[slug] ?? meta.headline,
    description: metaDesc,
    alternates: { canonical: `/classements/${slug}`, languages: hreflangLanguages(`/classements/${slug}`) },
    // Carte du classement (opengraph-image.tsx voisin) : son nom, sa ville de tête et sa note.
    ...socialMeta({
      title: meta.headline.length <= 60 ? meta.headline : (SERP_TITLE[slug] ?? meta.headline),
      description: metaDesc,
      path: `/classements/${slug}`,
      imageFile: true,
    }),
  };
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://www.mavilleideale.fr";

export default async function RankingPage({ params }: Props) {
  const { slug } = await params;
  if (!(slug in RANKING_META)) notFound();

  const meta = RANKING_META[slug as RankingSlug];
  const ranked = getRankedCities(slug as RankingSlug);
  const top3 = ranked.slice(0, 3);
  const TOP_VISIBLE = 100;
  const head = ranked.slice(0, TOP_VISIBLE);
  const tailRows: RankingTailRow[] = ranked.slice(TOP_VISIBLE).map((entry) => ({
    rank: entry.rank,
    slug: entry.city.slug,
    name: entry.city.name,
    region: entry.city.region,
    score: entry.score,
    global: entry.city.scores.global,
    rentT2: HOUSING[entry.city.slug]?.avgRentT2 ?? null,
  }));

  // Map ranking category to relevant guide categories
  const guideCategoryMap: Record<string, string[]> = {
    teletravail: ["teletravail"],
    famille: ["famille"],
    nature: ["lifestyle", "region"],
    etudiant: ["lifestyle"],
    retraite: ["lifestyle"],
    budget: ["budget"],
    soleil: ["lifestyle", "region"],
    securite: ["famille"],
    culture: ["lifestyle", "region"],
    mobilite: ["teletravail", "lifestyle"],
    investissement: ["budget"],
    sante: ["lifestyle", "famille"],
    ecologie: ["lifestyle", "region"],
    climat: ["lifestyle", "region"],
    logement: ["budget", "lifestyle"],
    "jeunes-actifs": ["lifestyle", "budget", "teletravail"],
    gastronomie: ["lifestyle", "region"],
    cyclistes: ["lifestyle", "region", "teletravail"],
    "bord-de-mer": ["lifestyle", "region", "comparaison"],
  };
  const allowedCategories = guideCategoryMap[slug] ?? ["lifestyle"];
  const topCitySlugs = new Set(ranked.slice(0, 10).map((r) => r.city.slug));
  // Guides épinglés en tête des « Guides associés » : pages déjà classées en
  // position 8-20 (Search Console, docs/seo/cibles.md § 4 et § 7) qui répondent
  // à la même intention que le classement. Le classement est une page forte
  // (position ≈ 9, CTR 2,4 %) ; ce lien contextuel est le plus court chemin
  // d'autorité vers elles. Routine 2, chantier D, 2026-11-24.
  const pinnedGuideSlugs: Record<string, string[]> = {
    budget: [
      "villes-france-moins-cheres-2026-top-10",
      "vivre-ile-de-france-alternatives-pas-cheres-2025",
      "vivre-en-zrr-aides-fiscales-zones-rurales-france-2026",
    ],
    logement: [
      "villes-france-moins-cheres-2026-top-10",
      "vivre-ile-de-france-alternatives-pas-cheres-2025",
    ],
    investissement: ["vivre-en-zrr-aides-fiscales-zones-rurales-france-2026"],
    climat: ["soleil-france-guide"],
    ecologie: ["meilleures-villes-qualite-air-nature-france-2025"],
    retraite: ["villes-les-plus-agees-de-france-part-des-75-ans-et-plus-2026"],
    "bord-de-mer": ["meilleures-villes-bord-de-mer-france-2025"],
    soleil: ["soleil-france-guide", "vivre-en-var-guide-2026", "meilleures-villes-bord-de-mer-france-2025"],
    famille: ["villes-france-ecoles-alternatives-montessori-2026"],
    "jeunes-actifs": [
      "grande-ville-ou-ville-moyenne-ou-vit-on-le-mieux",
      "petites-villes-50000-habitants-tout-france-2026",
    ],
    teletravail: [
      "petites-villes-50000-habitants-tout-france-2026",
      "vivre-en-zrr-aides-fiscales-zones-rurales-france-2026",
    ],
  };
  const pinned = (pinnedGuideSlugs[slug] ?? [])
    .map((s) => GUIDES.find((g) => g.slug === s))
    .filter((g): g is (typeof GUIDES)[number] => Boolean(g));
  const pinnedSet = new Set(pinned.map((g) => g.slug));
  const relatedGuides = [...pinned, ...GUIDES.filter((g) => allowedCategories.includes(g.category) && !pinnedSet.has(g.slug))
    .map((g) => {
      const overlap = g.relatedCities.filter((s) => topCitySlugs.has(s)).length;
      return { g, score: overlap * 2, date: new Date(g.updatedAt).getTime() };
    })
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : b.date - a.date))
    .slice(0, Math.max(3, 6 - pinned.length))
    .map((x) => x.g)];

  const topName = ranked[0]?.city.name ?? "—";
  const topScore = ranked[0]?.score ?? 0;
  const secondName = ranked[1]?.city.name ?? "—";

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "MaVilleIdéale", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Classements", item: `${BASE_URL}/classements` },
          { "@type": "ListItem", position: 3, name: meta.headline, item: `${BASE_URL}/classements/${slug}` },
        ],
      },
      {
        "@type": "ItemList",
        name: meta.headline,
        description: meta.description,
        url: `${BASE_URL}/classements/${slug}`,
        numberOfItems: ranked.length,
        itemListElement: ranked.slice(0, 10).map((entry, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: entry.city.name,
          url: `${BASE_URL}/villes/${entry.city.slug}`,
          description: `Score ${entry.score.toFixed(1)}/10 — ${entry.city.region ?? ""}`,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `Quelle est la meilleure ville pour le classement ${meta.headline.toLowerCase()} en 2027 ?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `D'après notre algorithme, ${topName} arrive en tête du classement « ${meta.headline} » avec un score de ${topScore.toFixed(1)}/10, devant ${secondName}.`,
            },
          },
          {
            "@type": "Question",
            name: `Combien de villes sont comparées dans ce classement ?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${ranked.length} villes françaises sont notées et triées pour ce classement.`,
            },
          },
          {
            "@type": "Question",
            name: `Comment est calculé le classement « ${meta.headline} » ?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Chaque ville reçoit une note de 0 à 10 sur 8 axes (vie, sécurité, coût, nature, transport, culture, écoles, télétravail). Le classement « ${meta.headline} » combine ces axes selon une pondération spécifique au thème, calibrée sur les données Insee, SSMSI (Ministère de l'Intérieur) et observatoires des loyers. Méthodologie complète : ${BASE_URL}/methode.`,
            },
          },
          {
            "@type": "Question",
            name: `Ce classement est-il payant ou influencé par les villes elles-mêmes ?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Aucune ville ne peut payer pour son classement ou modifier son score. Les données sont 100% issues de sources ouvertes et publiques.`,
            },
          },
        ],
      },
    ],
  };

  const rankingSlugs = Object.keys(RANKING_META);
  const sheetNo = String(rankingSlugs.indexOf(slug) + 1).padStart(2, "0");
  const sheetTotal = String(rankingSlugs.length).padStart(2, "0");

  return (
    <main id="main-content" className="min-h-screen relative">
      <AmbientBackground />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <Navbar />

      {/* Hero « Couleurs » — aurora wash, vivid numbered tile (same rotation
          as the /classements hub: grad-head-N by index), pill with the sheet
          number. The tile gradients stay in the indigo / violet / pink / cyan
          families: greens are reserved for score tiers. */}
      <section className="relative overflow-hidden pt-16 pb-12 bg-aurora">
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
          <div
            className={`grad-head-${(Number(sheetNo) - 1) % 6} mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl font-mono-data text-lg font-bold shadow-[0_10px_24px_-10px_rgba(79,70,229,0.8)]`}
            aria-hidden
          >
            {sheetNo}
          </div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 font-mono-data text-[11px] uppercase tracking-[0.14em] text-[var(--accent-hover)] font-semibold ring-1 ring-[var(--accent)]/20 shadow-sm">
            Classement {sheetNo} / {sheetTotal} · Édition 2027 · {ranked.length} villes
          </p>
          <h1 className="mb-4 text-3xl sm:text-5xl font-bold text-[var(--text-primary)] tracking-tight leading-[1.05]">
            <span className="font-display gradient-text-anim italic">{meta.headline}</span>
          </h1>
          <p className="max-w-2xl mx-auto text-[var(--text-secondary)] text-lg">
            {slug === "budget"
              ? `Un T2 se loue ${joinFr(budgetLead().map((c) => `${c.rent} € à ${c.name}`))} : ce sont les villes en tête quand on croise prix bas, qualité de vie et sécurité.`
              : meta.description}
          </p>
          <RankingVerdict top={ranked.slice(0, 3)} total={ranked.length} />
        </div>
      </section>

      {/* Ranking body — its own indigo band; the table and the sidebar cards
          sit on it in white. */}
      <section className="band band-indigo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-10 lg:grid-cols-3">
        {/* Main list */}
        <div className="lg:col-span-2 space-y-8">
          {/* Podium */}
          <div>
            <h2 className="mb-4 inline-flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-pink)]" aria-hidden />
              Top 3
            </h2>
            <div className="grid gap-4 sm:grid-cols-3 auto-rows-fr">
              {top3.map((entry) => (
                <CityCard
                  key={entry.city.slug}
                  city={entry.city}
                  rank={entry.rank}
                  className="h-full"
                />
              ))}
            </div>
          </div>

          {/* Full table */}
          <div>
            <h2 id="classement-complet" className="mb-4 inline-flex scroll-mt-24 items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" aria-hidden />
              Classement complet
            </h2>
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-[var(--accent)]/15 shadow-[0_14px_36px_-20px_rgba(79,70,229,0.55)]">
              <table className="w-full text-sm">
                <thead>
                  {/* Vivid header row: white on the indigo → violet gradient
                      (grad-head-0), the column labels redefined to white. */}
                  <tr className="grad-head-0 [--text-secondary:rgba(255,255,255,0.92)]">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">
                      Ville
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--text-secondary)]">
                      Score
                    </th>
                    <th className="hidden sm:table-cell px-4 py-3 text-right text-xs font-semibold text-[var(--text-secondary)]">
                      Global
                    </th>
                    <th className="hidden lg:table-cell px-4 py-3 text-right text-xs font-semibold text-[var(--text-secondary)]">
                      Loyer T2
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {head.map((entry, i) => (
                    <tr
                      key={entry.city.slug}
                      className={`border-b border-[var(--border)] last:border-0 transition-colors hover:bg-[var(--bg-elevated)] ${
                        i < 3 ? "bg-[var(--band-indigo)]/40" : "bg-white"
                      }`}
                    >
                      <td className="px-4 py-3">
                        {entry.rank <= 3 ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-soft)] font-bold font-mono-data text-[var(--accent-hover)] ring-1 ring-[var(--accent)]/20">
                            {entry.rank}
                          </span>
                        ) : (
                          <span className="font-bold font-mono-data text-[var(--text-secondary)]">
                            {entry.rank}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={`/villes/${entry.city.slug}`}
                          className="inline-block py-1.5 font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                        >
                          {entry.city.name}
                        </a>
                        <div className="text-xs text-[var(--text-secondary)]">
                          {entry.city.region}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`font-bold font-mono-data ${scoreColor(entry.score)}`}
                        >
                          {entry.score.toFixed(1)}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-4 py-3 text-right">
                        <span className={`text-xs font-mono-data ${scoreColor(entry.city.scores.global)}`}>
                          {entry.city.scores.global.toFixed(1)}
                        </span>
                      </td>
                      <td className="hidden lg:table-cell px-4 py-3 text-right">
                        <span className="text-xs font-mono-data text-[var(--text-secondary)]">
                          {HOUSING[entry.city.slug]?.avgRentT2 ? `${HOUSING[entry.city.slug].avgRentT2}€` : "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <RankingTableTail rows={tailRows} />
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Methodology */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Info className="h-4 w-4 text-[var(--accent)]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Méthodologie
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mb-4 leading-relaxed">
              {meta.methodology}
            </p>
            <div className="space-y-2">
              {meta.why.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                >
                  <CheckCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[var(--accent)]" />
                  {item}
                </div>
              ))}
            </div>
          </Card>

          {/* Weights */}
          <Card>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
              Poids des critères
            </h3>
            <div className="space-y-3">
              {Object.entries(meta.weights)
                .sort((a, b) => b[1] - a[1])
                .map(([key, w]) => {
                  const maxW = Math.max(...Object.values(meta.weights));
                  const pct = (w / maxW) * 100;
                  const labels: Record<string, string> = {
                    remoteWork: "Télétravail",
                    life: "Qualité vie",
                    cost: "Coût de vie",
                    transport: "Transport",
                    culture: "Culture",
                    schools: "Écoles",
                    safety: "Sécurité",
                    nature: "Nature",
                  };
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[var(--text-secondary)]">
                          {labels[key] ?? key}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          ×{w}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </Card>

          {/* Voisin de barème — les deux classements mobilité mesurent l'offre
              de déplacement ; celui de la vie sans voiture y ajoute la pénalité
              des petites communes et publie ses ex æquo à égalité. */}
          {(slug === "mobilite" || slug === "cyclistes") && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Classement voisin
              </p>
              <Link
                href="/classements/sans-voiture"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Se passer de voiture au quotidien
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Même matière, autre question : non pas quelle ville se déplace le mieux,
                    mais laquelle rend le permis facultatif.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Voisin de barème — le classement sécurité agrège l'axe SSMSI seul ;
              celui de la sécurité femme seule repart du même socle et y ajoute la
              desserte du soir, ce qui redistribue les grandes villes bien
              desservies face aux petites communes tranquilles mais sans réseau. */}
          {slug === "securite" && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Classement voisin
              </p>
              <Link
                href="/classements/securite-femme-seule"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Sécurité pour une femme seule : une estimation
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Même note de sécurité, plus la desserte en transports : où l&apos;on se déplace
                    sans dépendre d&apos;une voiture.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Voisin de barème — le classement retraite pondère les axes du seed
              (santé, calme, coût, climat) ; celui du lien social repart d'une
              mesure du recensement, la part des ménages d'une personne, qui est
              le risque que ces axes ne voient pas : bien vieillir quelque part
              suppose quelqu'un à qui parler. */}
          {slug === "retraite" && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Classement voisin
              </p>
              <Link
                href="/classements/lien-social"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Les villes où l&apos;on vit le moins souvent seul
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Autre matière, autre question : non pas quelle ville accueille le mieux une
                    retraite, mais où la part des ménages d&apos;une seule personne reste basse.
                    Tous les départements n&apos;y sont pas classés, et la page le dit.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Voisin de barème — le classement famille pondère cinq axes, coût
              et transport compris, ce qui remonte les métropoles bien
              desservies ; le composite propriétaire ne retient qu'écoles,
              sécurité et nature puis retranche une pénalité aux villes les plus
              chères, si bien que son haut de tableau est fait de communes
              moyennes. Même sujet, arbitrage inverse sur le prix. */}
          {slug === "famille" && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Classement voisin
              </p>
              <Link
                href="/classements/famille-proprietaire"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Élever des enfants sans que le loyer décide de tout
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Même sujet, arbitrage inverse : écoles, sécurité et nature seules, moins une
                    pénalité pour les villes les plus chères. Les ex æquo y sont donnés par
                    paliers plutôt que numérotés un à un.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Voisin de barème — le classement jeunes actifs pondère cinq axes,
              transport et qualité de vie compris, ce qui suppose une métropole
              desservie ; le composite propriétaire n'en garde que trois — culture,
              télétravail, coût — à poids égal, si bien qu'une petite ville bon
              marché et vivante peut y devancer une capitale régionale. Même
              sujet, deux idées différentes de ce qu'un début de carrière exige. */}
          {slug === "jeunes-actifs" && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Classement voisin
              </p>
              <Link
                href="/classements/jeune-actif"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Démarrer sa carrière ailleurs que dans une métropole
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Même sujet, arbitrage plus étroit : culture, télétravail et coût à poids
                    égal, sans axe transport, plus un bonus forfaitaire au-dessus de
                    100 000 habitants. Des communes petites et vivantes y côtoient les
                    métropoles, et les ex æquo sont publiés par paliers.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Profil voisin — l'axe `nature` du seed est un composite : forêts,
              lacs, montagne et mer y comptent ensemble, si bien qu'une ville de
              bord de mer et une ville de piémont peuvent sortir à la même note
              pour des raisons opposées. Le profil montagne repart d'une seule
              mesure, la distance à la porte d'entrée du massif le plus proche,
              et laisse donc le littoral au classement bord-de-mer. */}
          {slug === "nature" && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Profil voisin
              </p>
              <Link
                href="/pour-qui/amateurs-de-montagne"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Quand c&apos;est le relief que vous cherchez, pas la nature en général
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Ici forêts, lacs, montagne et mer pèsent dans le même axe : une ville
                    littorale et une ville de piémont peuvent sortir à égalité pour des
                    raisons opposées. Le profil montagne ne garde que la distance au massif
                    le plus proche, mesurée à vol d&apos;oiseau depuis sa porte d&apos;entrée
                    basse, ce qui sous-évalue le temps de route en relief.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Profil voisin — ce classement-ci sélectionne ses villes par
              caractère maritime (tags mer / plage / balnéaire / océan / surf),
              ce que sa propre méthodologie assume : il retient 55 communes,
              dont quelques-unes à plus de dix kilomètres du rivage. Le profil
              littoral part de l'autre bout — une distance, appliquée aux 540
              villes — et les deux listes divergent réellement : la moitié
              seulement du haut de tableau est commune aux deux (mesuré en
              exécutant les deux moteurs). C'est aussi le seul des 36 profils qui
              pondère `coastalProximity`, vérifié sur PROFILE_PAGES. */}
          {slug === "bord-de-mer" && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Profil voisin
              </p>
              <Link
                href="/pour-qui/amateurs-de-littoral"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Trier par distance à la mer plutôt que par caractère maritime
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Ce classement-ci part de l&apos;identité d&apos;une ville, et le dit :
                    le filtre par tags fait entrer des communes que leur histoire rattache
                    à la mer sans qu&apos;on y aille à pied. Le profil littoral part
                    d&apos;une distance et l&apos;applique à tout le corpus, puis ajoute la
                    résistance canicule et la qualité de l&apos;air, si bien que les deux hauts
                    de tableau ne se recouvrent qu&apos;à moitié. La mesure a sa limite
                    symétrique : elle vise une courte liste de ports de référence, donc
                    elle surestime l&apos;éloignement d&apos;un bourg côtier installé loin
                    d&apos;eux, et laisse la Corse et les DROM hors barème.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Profil voisin — ce barème-ci garde l'axe écoles à côté de la
              culture, héritage d'une lecture où la vie culturelle d'une ville se
              confond avec son offre d'enseignement. Le profil culture le retire
              et met à la place ce qui décide vraiment d'une semaine commandée par
              la programmation : pouvoir sortir à pied le soir. Les deux tops se
              ressemblent — ce qui change est la raison d'y figurer. */}
          {slug === "culture" && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Profil voisin
              </p>
              <Link
                href="/pour-qui/amateurs-de-culture"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Quand c&apos;est la programmation qui commande la semaine
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Ce classement-ci compte l&apos;axe écoles avec la culture, ce qui n&apos;a
                    guère de sens pour qui choisit sa ville sur une saison lyrique. Le
                    profil culture-first l&apos;écarte et pondère à la place la
                    praticabilité sans voiture et la sécurité du retour de spectacle.
                    Il reste bâti sur la même mesure d&apos;équipements et de patrimoine,
                    qui ne dit rien de la programmation d&apos;une saison donnée.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Profil voisin — ce classement pondère remoteWork, qualité de vie,
              coût, transport et culture : cinq axes, dont aucun ne mesure la
              distance à un siège. C'est le bon barème quand on ne revient
              jamais ; il ne dit rien de l'hybride, où le trajet du mardi et du
              jeudi est le premier poste. */}
          {slug === "teletravail" && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Profil voisin
              </p>
              <Link
                href="/pour-qui/navetteurs-hybrides"
                className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
              >
                <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    Et si l&apos;on revient au bureau deux ou trois jours par semaine
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Ce classement-ci ne mesure aucune distance : il vaut pour qui ne
                    revient jamais. Le profil hybride part du trajet estimé vers le plus
                    proche des douze grands bassins d&apos;emploi, puis le confronte au
                    loyer. L&apos;estimation sous-évalue le relief, et vaut zéro en Corse
                    et dans les DROM, faute de navette hebdomadaire.
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Related guides */}
          {relatedGuides.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-tertiary)] font-semibold mb-3">
                Guides associés
              </p>
              <div className="space-y-2">
                {relatedGuides.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/guides/${g.slug}`}
                    className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/40 p-3 transition-colors group"
                  >
                    <BookOpen className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--accent)]" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors line-clamp-2 leading-snug">
                        {g.title}
                      </p>
                      <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{g.readMinutes} min</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* CTA — the page's single bold block (band-bold redefines the text
              variables to white). */}
          <div className="band-bold rounded-2xl p-5 shadow-[0_14px_32px_-16px_rgba(109,63,216,0.8)]">
            <p className="text-sm text-[var(--text-secondary)] mb-3">
              Vous souhaitez une analyse personnalisée ?
            </p>
            <Link
              href="/city-match"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--accent-hover)] hover:bg-white/90 transition-colors"
            >
              Lancer le quiz IA →
            </Link>
          </div>
        </div>
      </div>
      </section>

      <VideoSection path={`/classements/${slug}`} heading="Ce classement en vidéo" intro="Le top 5, révélé du dernier au premier, en moins d'une minute." band="band-sky" />

      <section className="band band-pink">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <CommentSection
          topic={`ranking:${slug}`}
          title="Vous n'êtes pas d'accord ?"
          emptyHint="Donnez votre avis sur ce classement, ajoutez une ville qui manque, ou racontez votre expérience."
        />
      </div>
      </section>

      <section className="band band-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
        <FeedbackWidget />
      </div>
      </section>

      <Footer />
    </main>
  );
}
