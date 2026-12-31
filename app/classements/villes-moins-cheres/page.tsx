import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VideoSection } from "@/components/VideoSection";
import { AmbientBackground } from "@/components/AmbientBackground";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CHEAP_T2_MAX, CHEAPEST_CITIES as rows, MEDIAN_CITY_T2 } from "@/lib/cheapest-rents";
import { scoreColor } from "@/lib/utils";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { pathAlternates } from "@/lib/i18n";
import { clampMeta } from "@/lib/brand";
import { fr1 } from "@/lib/serp-lead";

export const metadata: Metadata = {
  title: "Villes les moins chères de France 2027 · Loyer T2",
  description:
    clampMeta(`Les ${rows.length} villes de France où un T2 se loue ${CHEAP_T2_MAX} € par mois ou moins, édition 2027. Loyers estimés d'après les observatoires des loyers.`),
  alternates: pathAlternates("/classements/villes-moins-cheres", "/cheapest-cities"),
  openGraph: {
    // Sans `images`, un openGraph de page remplace celui hérité de la racine
    // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
    images: ["/opengraph-image"],
    title: "Villes les moins chères de France 2027",
    description:
      `Les ${rows.length} villes où un T2 se loue ${CHEAP_T2_MAX} € par mois ou moins.`,
    type: "website",
  },
};

const breadcrumb = breadcrumbJsonLd([
  { name: "Accueil", path: "/" },
  { name: "Classements", path: "/classements" },
  { name: "Villes les moins chères", path: "/classements/villes-moins-cheres" },
]);

export default function VillesMoinsCheresPage() {
  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://www.mavilleideale.fr";

  return (
    <main id="main-content" className="min-h-screen relative">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Villes les moins chères de France 2027",
            itemListElement: rows.slice(0, 10).map((row, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: row.city.name,
              url: `${BASE_URL}/villes/${row.city.slug}`,
            })),
          }),
        }}
      />
      <AmbientBackground />
      <Navbar />

      <section className="pt-20 pb-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <Badge variant="accent" className="mb-3">
            <Link href="/classements" className="hover:underline">
              ← Classements
            </Link>
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-3 tracking-tight">
            Villes les moins chères de France
          </h1>
          <p className="text-[var(--text-secondary)] text-base max-w-2xl mx-auto">
            Les {rows.length} villes où un T2 se loue {CHEAP_T2_MAX} € par mois ou moins, édition 2027.
            Un seul critère de tri : notre estimation du loyer d&apos;un T2.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 space-y-6">
        <Card>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            <strong className="text-[var(--text-primary)]">Lecture :</strong> ce classement
            range les villes par loyer T2 croissant. Sans surprise, la tête de liste est
            occupée par des communes de la diagonale des faibles densités — Creuse, Cantal,
            Haute-Vienne — où un deux-pièces se loue souvent sous les 450 €/mois, soit
            largement en dessous de la ville médiane de notre base ({MEDIAN_CITY_T2.toLocaleString("fr-FR")}{" "}€).
            Loyer bas et marché de l&apos;emploi tendu vont souvent de pair : à confronter
            impérativement au score de qualité de vie affiché à droite de chaque ligne.
          </p>
          <p className="text-xs text-[var(--text-tertiary)] mt-2">
            Tri : loyer T2 estimé croissant, puis prix au m² croissant en cas d&apos;égalité.
            Le chiffre vert/orange à droite est la note de qualité de vie (sur 10), pas le loyer.
          </p>
        </Card>

        <ol className="space-y-2">
          {rows.map((row, i) => (
            <li key={row.city.slug}>
              <Link
                href={`/villes/${row.city.slug}`}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-3 hover:border-[var(--accent)]/40 transition-all"
              >
                <span className="font-mono-data text-sm text-[var(--text-tertiary)] w-8 flex-shrink-0">
                  #{i + 1}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="font-semibold text-[var(--text-primary)] block truncate">
                    {row.city.name}
                  </span>
                  <span className="text-xs text-[var(--text-tertiary)] truncate">
                    {row.city.region} · {(row.city.population ?? 0).toLocaleString("fr-FR")} hab. · T1 {row.rentT1}€ · T3 {row.rentT3}€ · achat {row.priceM2.toLocaleString("fr-FR")} €/m²
                  </span>
                </span>
                <span className="text-right flex-shrink-0">
                  <span className="font-mono-data font-bold text-[var(--accent)] block">
                    {row.rentT2}€
                  </span>
                  <span className="text-[10px] text-[var(--text-tertiary)]">loyer T2/mois</span>
                </span>
                <span className="text-right flex-shrink-0 w-12">
                  <span className={`font-mono-data font-bold ${scoreColor(row.city.scores.global)} block`}>
                    {fr1(row.city.scores.global)}
                  </span>
                  <span className="text-[10px] text-[var(--text-tertiary)]">qualité</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        {rows.length === 0 && (
          <Card>
            <p className="text-sm text-[var(--text-secondary)]">
              Aucune ville n&apos;est actuellement documentée dans l&apos;index logement.
            </p>
          </Card>
        )}

        <Card>
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
            Limites du classement
          </h3>
          <ul className="text-xs text-[var(--text-secondary)] space-y-1">
            <li>• Les loyers sont des estimations éditoriales par ville, calées sur les observatoires locaux des loyers, pas des médianes de transactions. D&apos;un quartier à l&apos;autre, l&apos;écart atteint facilement 25 %.</li>
            <li>• Un loyer bas n&apos;est pas un bon plan en soi : il reflète souvent une demande faible (population qui décline, peu d&apos;emplois). Croiser avec la note de qualité de vie et la fiche complète de la ville.</li>
            <li>• Le classement ne couvre que les villes pour lesquelles un loyer est documenté ; les communes hors index sont absentes.</li>
            <li>• Pour un raisonnement achat plutôt que location, voir le classement rapport qualité/prix ci-dessous.</li>
          </ul>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Sources</h3>
          <ul className="text-xs text-[var(--text-secondary)] space-y-1">
            <li>
              • Loyers : réseau des{" "}
              <a
                href="https://www.observatoires-des-loyers.org"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline"
              >
                Observatoires Locaux des Loyers
              </a>{" "}
              (OLL), piloté par l&apos;ANIL pour le Ministère du Logement.
            </li>
            <li>
              • Prix au m² : base{" "}
              <a
                href="https://www.data.gouv.fr/fr/datasets/demandes-de-valeurs-foncieres/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline"
              >
                Demandes de Valeurs Foncières (DVF)
              </a>{" "}
              publiée sur data.gouv.fr.
            </li>
            <li>• Population : recensement Insee.</li>
          </ul>
        </Card>

        <Card>
          <p className="text-sm text-[var(--text-secondary)]">
            Voir aussi :{" "}
            <Link href="/classements/meilleur-rapport-qualite-prix" className="underline text-[var(--accent)]">
              meilleur rapport qualité/prix
            </Link>{" "}
            ·{" "}
            <Link href="/classements/villes-sous-cotees" className="underline text-[var(--accent)]">
              villes sous-cotées
            </Link>{" "}
            ·{" "}
            <Link href="/classements/budget" className="underline text-[var(--accent)]">
              classement « moins chères » officiel
            </Link>
            .
          </p>
        </Card>
      </div>

      <VideoSection path="/classements/villes-moins-cheres" heading="Le sujet en vidéo" intro="Un T2 avec un seul SMIC : la carte en moins d'une minute." band="band-sky" max={2} moreHref="/videos" />

      <Footer />
    </main>
  );
}
