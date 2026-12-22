import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { JOB_LEVEL_LABEL, JOB_LEVEL_COLOR } from "@/lib/employment-market";
import { topMostFavorable, topMostDifficult } from "@/lib/employment-market-rankings";
import { MACRO_REGIONS } from "@/lib/macro-regions";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CITIES_COUNT } from "@/lib/site-stats";
import { pathAlternates } from "@/lib/i18n";

export const revalidate = false;

export const metadata: Metadata = {
  title: "Marché du travail en France · meilleures villes 2027",
  description:
    "Classement des villes françaises selon le marché du travail : chômage, emploi, salaires mesurés par l'Insee, mix sectoriel estimé.",
  alternates: pathAlternates("/emploi", "/employment"),
  openGraph: {
    // Sans `images`, un openGraph de page remplace celui hérité de la racine
    // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
    images: ["/opengraph-image"],
    title: "Marché du travail en France · meilleures villes 2027",
    description:
      "Top 30 marchés favorables vs. top 20 marchés difficiles. Chômage, emploi et salaires mesurés par l'Insee.",
  },
};

const MIN_POP = 15_000;

export default function EmploymentHubPage() {
  const best = topMostFavorable(30, MIN_POP);
  const worst = topMostDifficult(20, MIN_POP);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Emploi & marché du travail", path: "/emploi" },
  ]);

  const faq = faqJsonLd([
    {
      q: "Quelles villes françaises ont le marché du travail le plus favorable ?",
      a: `Selon notre composite F50 (chômage, dynamisme, mix sectoriel, salaire), les villes ≥ 15 000 hab. au marché le plus favorable sont : ${best
        .slice(0, 5)
        .map((c) => `${c.name} (${(10 - c.market.composite).toFixed(1)}/10)`)
        .join(", ")}. Score élevé = marché favorable.`,
    },
    {
      q: "Quelles villes ont le marché de l'emploi le plus difficile ?",
      a: `Les villes ≥ 15 000 hab. au composite le plus bas (donc le marché le plus difficile) sont : ${worst
        .slice(0, 5)
        .map((c) => `${c.name} (${(10 - c.market.composite).toFixed(1)}/10)`)
        .join(", ")}. Ces villes cumulent généralement chômage élevé, salaires bas et faible dynamisme entrepreneurial.`,
    },
    {
      q: "Comment ce classement est-il calculé ?",
      a: "Composite agrégeant 4 dimensions : chômage des 15-64 ans au recensement Insee 2023 (35 %, mesuré), salaire net moyen des emplois privés situés dans la commune, base tous salariés 2024 (25 %, mesuré), évolution des emplois situés dans la commune entre 2017 et 2023 (20 %, mesuré), mix sectoriel et résilience (20 %, estimé). Score 0-10, 10 = marché du travail dynamique. Le chômage du recensement est déclaratif et tourne plus haut que le taux trimestriel du BIT (France : 11,4 % sur cette mesure). Mamoudzou et Pierrefitte-sur-Seine, hors champ, gardent une estimation.",
    },
    {
      q: "Où trouver les offres d'emploi en temps réel ?",
      a: "France Travail (francetravail.fr) couvre 60-70 % des offres déclarées. Apec (apec.fr) pour les cadres. Hellowork, Indeed et Welcome to the Jungle pour le privé. Chaque grande métropole a aussi une bourse emploi locale (CCI, agence dev économique).",
    },
  ]);

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faq)} />
      <Navbar />

      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <nav className="text-xs text-[var(--text-tertiary)] mb-3">
          <Link href="/" className="hover:underline">Accueil</Link>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          Marché du travail en France
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] max-w-3xl">
          Index composite agrégeant quatre dimensions clés du marché du travail local :
          chômage, dynamisme, mix sectoriel (résilience) et salaires. Score 0-10, 10 = marché
          du travail dynamique. Le chômage, l&apos;évolution de l&apos;emploi et les salaires
          sont <strong>mesurés</strong>{" "}commune par commune par l&apos;Insee ; le mix sectoriel
          est <strong>estimé</strong>. Filtre 15 000 habitants minimum.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Badge>Mesuré : Insee, recensement 2023 · salaires 2024</Badge>
          <Badge>Mix sectoriel : estimation</Badge>
          <Badge>4 dimensions · {CITIES_COUNT} villes</Badge>
          <Badge>Pondération chômage 35 % · salaire 25 % · dynamisme 20 % · mix 20 %</Badge>
        </div>

        {/* Top most favorable */}
        <h2 className="mt-10 text-2xl font-semibold text-[var(--text-primary)]">
          Top 30 — villes au marché le plus favorable
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Grandes métropoles dynamiques, départements à faible chômage, salaires médians
          élevés. Score composite élevé = marché facile, opportunités larges.
        </p>
        <Card className="mt-4 overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[var(--bg-elevated)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Ville</th>
                  <th className="px-3 py-2 text-left">Région</th>
                  <th className="px-3 py-2 text-right">Composite</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Chômage</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Salaire</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Dynam.</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Mix</th>
                </tr>
              </thead>
              <tbody>
                {best.map((c, i) => (
                  <tr key={c.slug} className="border-t border-[var(--border)]">
                    <td className="px-3 py-2 text-[var(--text-tertiary)] tabular-nums">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/villes/${c.slug}/emploi`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-tertiary)]">{c.region}</td>
                    <td className="px-3 py-2 text-right">
                      <span className={`font-bold tabular-nums ${JOB_LEVEL_COLOR[c.market.level]}`}>
                        {(10 - c.market.composite).toFixed(1)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-[var(--text-tertiary)] ml-1">
                        {JOB_LEVEL_LABEL[c.market.level]}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.market.unemployment.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.market.salary.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{(10 - c.market.dynamism.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{(10 - c.market.sectorMix.score).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <p className="text-xs text-[var(--text-tertiary)] mt-2">
          Lecture des sous-scores : 10 = situation la plus favorable (chômage bas, salaire haut, fort dynamisme).
        </p>

        {/* Most difficult */}
        <h2 className="mt-12 text-2xl font-semibold text-[var(--text-primary)]">
          Top 20 — villes au marché le plus difficile
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Communes ≥ 15 000 hab. qui cumulent un chômage élevé, des salaires bas et des emplois
          qui stagnent ou reculent sur place. Marché tendu, transition économique souvent en
          cours.
        </p>
        <Card className="mt-4 overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[var(--bg-elevated)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Ville</th>
                  <th className="px-3 py-2 text-left">Région</th>
                  <th className="px-3 py-2 text-right">Composite</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Chômage</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Salaire</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Dynam.</th>
                </tr>
              </thead>
              <tbody>
                {worst.map((c, i) => (
                  <tr key={c.slug} className="border-t border-[var(--border)]">
                    <td className="px-3 py-2 text-[var(--text-tertiary)] tabular-nums">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/villes/${c.slug}/emploi`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-tertiary)]">{c.region}</td>
                    <td className="px-3 py-2 text-right">
                      <span className="font-bold tabular-nums text-red-600">
                        {(10 - c.market.composite).toFixed(1)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-[var(--text-tertiary)] ml-1">/10</span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.market.unemployment.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.market.salary.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{(10 - c.market.dynamism.score).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Methodology */}
        <h2 className="mt-12 text-xl font-semibold text-[var(--text-primary)]">Méthodologie</h2>
        <Card className="mt-3">
          <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            <li>
              <strong className="text-[var(--text-primary)]">Chômage (35 %)</strong> —
              <strong className="text-[var(--text-primary)]">mesuré</strong>{" "}: part des
              chômeurs parmi les actifs de 15 à 64 ans qui habitent la commune, au recensement
              Insee 2023. C&apos;est le chômage déclaré, plus haut que le taux trimestriel du
              BIT : la référence est la France sur la même mesure, 11,4 %.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Salaire (25 %)</strong> —
              <strong className="text-[var(--text-primary)]">mesuré</strong> : salaire net
              mensuel moyen en équivalent temps plein des emplois du secteur privé situés dans
              la commune (base tous salariés 2024). Salaire du lieu de travail, et moyenne :
              France 2 733 €, ville médiane du site autour de 2 400 €.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Dynamisme (20 %)</strong> —
              <strong className="text-[var(--text-primary)]">mesuré</strong>{" "}: évolution des
              emplois situés dans la commune entre 2017 et 2023 (France : +6,6 %). Le taux de
              création d&apos;entreprises a été écarté, gonflé par l&apos;auto-entreprenariat
              contraint (livraison, VTC).
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Mix sectoriel (20 %)</strong> —
              <strong className="text-[var(--text-primary)]">estimé</strong> : diversification du tissu. Pénalité mono-tourisme (saisonnalité), ancien
              bassin mono-industriel en reconversion, valorise diversification métropole.
            </li>
          </ul>
          <p className="text-xs text-[var(--text-tertiary)] mt-4">
            Le mix sectoriel reste une <strong>estimation</strong>. Les relevés décrivent la
            commune, pas le bassin d&apos;emploi : une ville-dortoir peut afficher peu
            d&apos;emplois et un salaire moyen bas alors que ses habitants travaillent à côté.
            Pour les offres en temps réel : France Travail, Apec, Hellowork.
          </p>
        </Card>

        {/* Macro-region breakdown */}
        <h2 className="mt-12 text-xl font-semibold text-[var(--text-primary)]">
          Par macro-région
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Le marché de l&apos;emploi varie fortement entre les métropoles dynamiques et
          les anciens bassins industriels. Vue restreinte à chaque grande zone géographique.
        </p>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {MACRO_REGIONS.map((m) => (
            <Link key={m.slug} href={`/emploi/${m.slug}`} className="block">
              <Card className="hover:shadow-md transition-shadow h-full">
                <div className="text-2xl mb-1">{m.emoji}</div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{m.label}</div>
                <div className="text-xs text-[var(--text-tertiary)] mt-1">Marché favorable + difficile</div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Cross-links */}
        <h2 className="mt-12 text-xl font-semibold text-[var(--text-primary)]">
          Voir aussi
        </h2>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Link href="/sante" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🩺</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Accès aux soins</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Médecins, urgences, déserts</div>
            </Card>
          </Link>
          <Link href="/environnement" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🌿</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Environnement</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Air, bruit, eau, risques</div>
            </Card>
          </Link>
          <Link href="/salaire-equivalent" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">💶</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Salaire équivalent</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Convertir entre villes</div>
            </Card>
          </Link>
          <Link href="/red-flags/villes-pauvrete-elevee" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">💸</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Pauvreté monétaire</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">
                L&apos;envers du marché de l&apos;emploi local, mesuré par l&apos;Insee
              </div>
            </Card>
          </Link>
          <Link href="/red-flags/villes-chomage-eleve" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">📉</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Chômage chronique</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">
                Les villes où chômage élevé, emplois en recul et salaires bas se cumulent
              </div>
            </Card>
          </Link>
          <Link href="/pour-qui/travailleurs-frontaliers" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🛂</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                Travailler de l&apos;autre côté
              </div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">
                Quand l&apos;employeur est suisse, luxembourgeois, allemand, belge ou
                monégasque, ce n&apos;est plus le marché local qui décide
              </div>
            </Card>
          </Link>
          <Link href="/pour-qui/navetteurs-hybrides" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🚆</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                Habiter loin, revenir deux jours
              </div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">
                En hybride, le bassin d&apos;emploi qui compte n&apos;est plus le local :
                c&apos;est le temps de trajet vers le plus proche des douze grands pôles,
                estimé et croisé avec le loyer
              </div>
            </Card>
          </Link>
          <Link href="/pour-qui/couples-a-deux-carrieres" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">💼</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                Deux carrières, une seule ville
              </div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">
                Quand les deux membres du couple doivent trouver un poste, c&apos;est la
                distance à un grand pôle d&apos;emploi qui départage les villes
              </div>
            </Card>
          </Link>
          <Link href="/classements/jeune-actif" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🚀</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Début de carrière</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">
                Ce qu&apos;un bassin d&apos;emploi ne dit pas : culture, télétravail et coût,
                à poids égal
              </div>
            </Card>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
