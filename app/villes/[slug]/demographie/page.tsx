import type { Metadata } from "next";
import { cityPageShareImage } from "@/lib/city-images";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { DiscussionCTA } from "@/components/DiscussionCTA";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CITIES_SEED } from "@/data/cities-seed";
import {
  computeDemography,
  DEMO_LEVEL_LABEL,
  DEMO_LEVEL_COLOR,
  DEMO_LEVEL_BG,
  type DemoDimension,
} from "@/lib/demography";
import {
  AGE_LABELS,
  INSEE_POP_BASE_YEAR,
  INSEE_POP_CREDIT,
  INSEE_POP_SOURCE_URL,
  INSEE_POP_YEAR,
  ageDistribution,
  cityPopulation,
  populationTrend,
  seniorShare,
  youthShare,
} from "@/lib/city-population";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript } from "@/lib/jsonld";
import { clampMeta, fitTitle } from "@/lib/brand";
import { cityAlternates } from "@/lib/i18n";
import { CITIES_COUNT, POPULATION_MEASURED_COUNT } from "@/lib/site-stats";

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CITIES_SEED.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) return {};
  const d = computeDemography(city);
  return {
    title: fitTitle(`Démographie de ${city.name} · vieillissement, jeunes actifs, trajectoire`),
    description: clampMeta(`Profil démographique de ${city.name} (${city.department}) : vieillissement ${DEMO_LEVEL_LABEL[d.ageing.level].toLowerCase()}, jeunes actifs ${DEMO_LEVEL_LABEL[d.youngActives.level].toLowerCase()}, trajectoire ${DEMO_LEVEL_LABEL[d.trajectory.level].toLowerCase()}. Score ${(10 - d.composite).toFixed(1)}/10 (10 = démographie dynamique).`),
    alternates: cityAlternates("demographie", slug),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: [cityPageShareImage(city.slug, city.name)],
      title: `Démographie de ${city.name}`,
      description: `Vieillissement et trajectoire mesurés au recensement Insee ; jeunes actifs et renouvellement estimés.`,
    },
  };
}

function DemoBlock({ dim, label }: { dim: DemoDimension; label: string }) {
  return (
    <div className={`rounded-2xl border p-4 ${DEMO_LEVEL_BG[dim.level]}`}>
      <div className="flex items-baseline justify-between mb-2">
        <div className="text-sm font-semibold text-[var(--text-primary)]">{label}</div>
        <div className={`text-xs font-bold uppercase tracking-wide ${DEMO_LEVEL_COLOR[dim.level]}`}>
          {DEMO_LEVEL_LABEL[dim.level]}
        </div>
      </div>
      <div className="flex items-baseline gap-2 mb-2">
        <div className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
          {(10 - dim.score).toFixed(1)}
          <span className="text-sm font-normal text-[var(--text-tertiary)] ml-0.5">/10</span>
        </div>
      </div>
      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{dim.reason}</p>
    </div>
  );
}

export default async function DemographiePage({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();
  const d = computeDemography(city);
  const pop = cityPopulation(city.slug);
  const trend = populationTrend(city.slug);
  const seniors = seniorShare(city.slug);
  const youth = youthShare(city.slug);
  const ages = ageDistribution(city.slug);
  // Vieillissement et trajectoire sont lus dans le recensement pour 538 des 540
  // villes ; Mamoudzou et Pierrefitte-sur-Seine retombent sur le proxy
  // départemental de lib/demography, et la page doit le dire plutôt que de leur
  // promettre une mesure communale.
  const measured = seniors !== null && trend !== null;

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Villes", path: "/villes" },
    { name: city.name, path: `/villes/${city.slug}` },
    { name: "Démographie", path: `/villes/${city.slug}/demographie` },
  ]);

  const faq = faqJsonLd([
    {
      q: `Quel est le profil démographique de ${city.name} ?`,
      a: `${city.name} (${city.department}) affiche un composite démographique ${(10 - d.composite).toFixed(1)}/10 (10 = démographie dynamique). Détail : vieillissement ${(10 - d.ageing.score).toFixed(1)}/10, jeunes actifs ${(10 - d.youngActives.score).toFixed(1)}/10, trajectoire ${(10 - d.trajectory.score).toFixed(1)}/10, renouvellement ${(10 - d.renewal.score).toFixed(1)}/10. ${d.signature}`,
    },
    {
      q: `Quels chiffres viennent vraiment de l'INSEE pour ${city.name} ?`,
      a: `Le vieillissement et la trajectoire le sont : ils sont lus dans le recensement, commune par commune. Les deux autres dimensions — jeunes actifs et renouvellement — sont estimées depuis le département et le profil de la commune, et aucune projection n'est ingérée. L'INSEE publie chaque année le recensement de population (RP) avec structure par âge par commune et département. Les projections OMPHALE 2070 sont disponibles par zone d'emploi. Le Bilan démographique annuel (insee.fr) détaille solde naturel + solde migratoire.`,
    },
    {
      q: `Que signifie le score de vieillissement ?`,
      a: d.ageing.reason,
    },
    {
      q: `${city.name} est-elle en croissance ou en décroissance ?`,
      a: d.trajectory.reason + ` Nous ne projetons rien au-delà : pour un horizon 2050, OMPHALE (INSEE) modélise par zone d'emploi, et ce modèle n'est pas repris ici.`,
    },
  ]);

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faq)} />
      <Navbar />

      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
        <nav className="text-xs text-[var(--text-tertiary)] mb-3">
          <Link href="/" className="hover:underline">Accueil</Link> ·{" "}
          <Link href="/villes" className="hover:underline">Villes</Link> ·{" "}
          <Link href={`/villes/${city.slug}`} className="hover:underline">{city.name}</Link>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          Démographie de {city.name}
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Quatre dimensions de la démographie locale, et elles ne sont pas de même
          nature.{" "}
          {measured ? (
            <>
              Le vieillissement et la trajectoire sont <strong>mesurés</strong> : ils sont
              lus commune par commune dans le recensement, donc {city.name} y a sa part
              réelle de 60 ans et plus et son évolution réelle depuis{" "}
              {INSEE_POP_BASE_YEAR}.
            </>
          ) : (
            <>
              {city.name}{" "}est l&apos;une des deux communes du site que le fichier Insee ne
              couvre pas : ici, le vieillissement et la trajectoire sont eux aussi{" "}
              <strong>estimés</strong> depuis le département, faute de mesure communale.
            </>
          )}{" "}
          L&apos;attractivité des jeunes actifs et le renouvellement sont dans tous les cas{" "}
          <strong>estimés</strong>{" "}depuis le département et le profil de la commune : ce ne
          sont ni une part d&apos;âge relevée ici, ni un taux de natalité communal. Et rien
          n&apos;est projeté — les chiffres mesurés viennent du{" "}
          <a
            href="https://www.insee.fr/fr/statistiques/serie/001893337"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            INSEE RP
          </a>.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Badge>{measured ? "2 dimensions mesurées · 2 estimées" : "4 dimensions estimées"}</Badge>
          {measured ? <Badge>Recensement Insee {INSEE_POP_YEAR}</Badge> : null}
        </div>

        {/* Composite hero */}
        <Card className={`mt-6 border-l-4 ${DEMO_LEVEL_BG[d.level].replace('bg-', 'border-l-').replace('-50', '-500').split(' ')[0]}`}>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-sm uppercase tracking-wide text-[var(--text-tertiary)] font-semibold">Score composite</h2>
            <span className={`text-xs font-bold uppercase ${DEMO_LEVEL_COLOR[d.level]}`}>
              Démographie {DEMO_LEVEL_LABEL[d.level].toLowerCase()}
            </span>
          </div>
          <div className="text-4xl font-bold tabular-nums text-[var(--text-primary)] mb-3">
            {(10 - d.composite).toFixed(1)}
            <span className="text-lg font-normal text-[var(--text-tertiary)] ml-1">/10</span>
          </div>
          <p className="text-xs text-[var(--text-tertiary)] mb-2">10 = démographie dynamique · 0 = décroissance critique.</p>
          <p className="text-sm text-[var(--text-primary)] leading-relaxed">{d.signature}</p>
        </Card>

        {/* Chiffres mesurés du recensement — pas des estimations */}
        {pop ? (
          <>
            <h2 className="mt-10 text-xl font-semibold text-[var(--text-primary)]">
              Les chiffres du recensement
            </h2>
            <Card className="mt-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <div className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {pop.pop2022.toLocaleString("fr-FR")}
                  </div>
                  <div className="text-xs text-[var(--text-tertiary)]">habitants en {INSEE_POP_YEAR}</div>
                </div>
                {trend ? (
                  <div>
                    <div
                      className={`text-2xl font-bold tabular-nums ${
                        trend.direction === "hausse"
                          ? "text-emerald-600"
                          : trend.direction === "baisse"
                            ? "text-orange-600"
                            : "text-[var(--text-primary)]"
                      }`}
                    >
                      {trend.changePct > 0 ? "+" : ""}
                      {trend.changePct.toFixed(1).replace(".", ",")} %
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)]">
                      depuis {INSEE_POP_BASE_YEAR} ({trend.gained > 0 ? "+" : ""}
                      {trend.gained.toLocaleString("fr-FR")} hab.)
                    </div>
                  </div>
                ) : null}
                {seniors !== null ? (
                  <div>
                    <div className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                      {seniors.toFixed(1).replace(".", ",")} %
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)]">
                      ont 60 ans ou plus <span className="opacity-70">(France ≈ 28 %)</span>
                    </div>
                  </div>
                ) : null}
                {youth !== null ? (
                  <div>
                    <div className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                      {youth.toFixed(1).replace(".", ",")} %
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)]">
                      ont moins de 30 ans <span className="opacity-70">(France ≈ 34 %)</span>
                    </div>
                  </div>
                ) : null}
              </div>

              {ages ? (
                <div className="mt-6 space-y-1.5">
                  {ages.map((a) => (
                    <div key={a.key} className="flex items-center gap-3 text-xs">
                      <span className="w-24 shrink-0 text-[var(--text-tertiary)]">
                        {AGE_LABELS[a.key]}
                      </span>
                      <span className="flex-1 h-3 rounded bg-[var(--bg-subtle)] overflow-hidden">
                        <span
                          className="block h-full rounded bg-[var(--accent)]"
                          style={{ width: `${Math.min(100, a.share * 3)}%` }}
                        />
                      </span>
                      <span className="w-24 shrink-0 text-right tabular-nums text-[var(--text-secondary)]">
                        {a.share.toFixed(1).replace(".", ",")} %
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              <p className="mt-4 text-xs text-[var(--text-tertiary)]">
                Chiffres mesurés commune par commune, pas estimés. Source :{" "}
                <a
                  href={INSEE_POP_SOURCE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--accent)] hover:underline"
                >
                  {INSEE_POP_CREDIT}
                </a>{" "}
                (Licence Ouverte Etalab). Le recensement pondère ses effectifs : les
                tranches d&apos;âge ne tombent pas sur des entiers.
              </p>
            </Card>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              Une évolution ne veut pas dire grand-chose isolée : le classement des{" "}
              <Link href="/villes-qui-grandissent" className="text-[var(--accent)] hover:underline">
                communes qui gagnent et qui perdent le plus d&apos;habitants
              </Link>{" "}
              situe {city.name} face aux autres villes de plus de 15 000 habitants, à
              partir du même fichier Insee et de la même période.
            </p>
          </>
        ) : (
          <p className="mt-10 text-sm text-[var(--text-tertiary)]">
            Le recensement Insee 2022 ne publie pas de série pour cette commune (hors
            champ du fichier ou commune fusionnée). Les dimensions ci-dessous restent
            estimées depuis le département.
          </p>
        )}

        {/* 4 dimensions */}
        <h2 className="mt-10 text-xl font-semibold text-[var(--text-primary)]">Les quatre dimensions</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <DemoBlock dim={d.ageing} label="Vieillissement" />
          <DemoBlock dim={d.youngActives} label="Jeunes actifs 25-35" />
          <DemoBlock dim={d.trajectory} label="Trajectoire population" />
          <DemoBlock dim={d.renewal} label="Renouvellement (natalité)" />
        </div>

        {/* Methodology */}
        <h2 className="mt-10 text-xl font-semibold text-[var(--text-primary)]">Méthodologie</h2>
        <Card className="mt-3">
          <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            <li>
              <strong className="text-[var(--text-primary)]">Vieillissement (30 %) :</strong>{" "}
              part des 60 ans et plus dans la population totale, <strong>mesurée</strong>{" "}
              au recensement Insee {INSEE_POP_YEAR} pour {POPULATION_MEASURED_COUNT} des {CITIES_COUNT} villes du site. Médiane
              nationale ~28 %. Très âgé : Creuse, Lot, Cantal, Limousin entier ;
              très jeune : DROM hors Antilles.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Jeunes actifs 25-35 (25 %) :</strong>{" "}
              <strong>estimé</strong>{" "}depuis le département et le profil de la commune,
              pas relevé : métropoles étudiantes et IDF dense en tête, bourgs ruraux en
              queue. Indicateur d&apos;attractivité économique long-terme.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Trajectoire (30 %) :</strong>{" "}
              évolution de la population municipale entre {INSEE_POP_BASE_YEAR} et{" "}
              {INSEE_POP_YEAR}, <strong>mesurée</strong> au recensement Insee — pas la
              tendance du département. Façade atlantique, Sud et métropoles en hausse ;
              Centre et Est ruraux, bassins industriels en décroissance.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Renouvellement (15 %) :</strong>{" "}
              <strong>estimé</strong>{" "}depuis le département et les tags de la commune,
              calé sur les ordres de grandeur du taux brut de natalité (France ~10,5 ‰,
              DROM au-delà de 14 ‰, rural âgé sous 8 ‰). Aucun taux communal n&apos;est
              relevé.
            </li>
          </ul>
          <p className="text-xs text-[var(--text-tertiary)] mt-4">
            Deux dimensions sur quatre — vieillissement et trajectoire, soit 60 % du
            composite — sont <strong>mesurées</strong> au recensement Insee, commune par
            commune, pour {POPULATION_MEASURED_COUNT} des {CITIES_COUNT} villes du site (Mamoudzou et
            Pierrefitte-sur-Seine sont hors fichier et retombent sur le département). Les deux autres sont des <strong>estimations</strong>{" "}par département
            et profil. Et rien ici n&apos;est une projection : pour un horizon 2050,
            OMPHALE (INSEE) modélise par zone d&apos;emploi, et la CNAV publie ses
            projections seniors par EPCI — ni l&apos;un ni l&apos;autre n&apos;est repris.
          </p>
        </Card>

        {/* Cross-links */}
        <h2 className="mt-10 text-xl font-semibold text-[var(--text-primary)]">Aller plus loin</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link href={`/villes/${city.slug}/sante`} className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2"><span aria-hidden>🩺</span><span>Accès aux soins</span></div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Médecins, urgences, déserts</div>
            </Card>
          </Link>
          <Link href={`/villes/${city.slug}/emploi`} className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2"><span aria-hidden>💼</span><span>Marché du travail</span></div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Chômage, salaires, dynamisme</div>
            </Card>
          </Link>
          <Link href={`/villes/${city.slug}/climat-2040`} className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2"><span aria-hidden>🌡️</span><span>Climat 2040</span></div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Projection ARPEGE</div>
            </Card>
          </Link>
          <Link href={`/villes/${city.slug}/ecoles`} className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2"><span aria-hidden>🎓</span><span>Écoles</span></div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Université, CPGE</div>
            </Card>
          </Link>
        </div>

        <div className="mt-8 text-sm space-y-2">
          <div>
            <Link href="/demographie" className="text-[var(--accent)] hover:underline">
              → Classement national démographique
            </Link>
          </div>
          <div>
            <Link href="/red-flags/villes-qui-se-vident" className="text-[var(--accent)] hover:underline">
              → Les villes dont la population recule depuis 2011
            </Link>
          </div>
          <div>
            <Link href="/classements/lien-social" className="text-[var(--accent)] hover:underline">
              → Où la part des ménages d&apos;une seule personne reste la plus basse
            </Link>
          </div>
          <div>
            <Link href="/red-flags/villes-isolement-social" className="text-[var(--accent)] hover:underline">
              → Les villes où le lien social est le plus fragile
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 sm:px-6 pb-8">
        <DiscussionCTA citySlug={city.slug} cityName={city.name} />
      </section>

      <Footer />
    </main>
  );
}
