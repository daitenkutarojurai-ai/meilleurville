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
  computeSafetyDeep,
  SAFETY_LEVEL_LABEL,
  SAFETY_LEVEL_COLOR,
  SAFETY_LEVEL_BG,
  type SafetyDimension,
} from "@/lib/safety-deep";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript } from "@/lib/jsonld";
import { clampMeta, fitTitle } from "@/lib/brand";
import { cityAlternates } from "@/lib/i18n";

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
  const s = computeSafetyDeep(city);
  return {
    title: fitTitle(`Sécurité à ${city.name} — profil estimé`),
    description: clampMeta(`Profil estimé de la sécurité à ${city.name} (${city.department}) : atteintes biens ${SAFETY_LEVEL_LABEL[s.property.level].toLowerCase()}, personnes ${SAFETY_LEVEL_LABEL[s.persons.level].toLowerCase()}, nuit ${SAFETY_LEVEL_LABEL[s.nocturnal.level].toLowerCase()}, VFFS ${SAFETY_LEVEL_LABEL[s.vffs.level].toLowerCase()}. Score ${(10 - s.composite).toFixed(1)}/10 (10 = ville la plus sûre).`),
    alternates: cityAlternates("securite", slug),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: [cityPageShareImage(city.slug, city.name)],
      title: `Sécurité à ${city.name} — profil estimé`,
      description: `Biens, personnes, nuit, VFFS — décomposition pédagogique.`,
    },
  };
}

function SafetyBlock({ dim, label }: { dim: SafetyDimension; label: string }) {
  return (
    <div className={`rounded-2xl border p-4 ${SAFETY_LEVEL_BG[dim.level]}`}>
      <div className="flex items-baseline justify-between mb-2">
        <div className="text-sm font-semibold text-[var(--text-primary)]">{label}</div>
        <div className={`text-xs font-bold uppercase tracking-wide ${SAFETY_LEVEL_COLOR[dim.level]}`}>
          {SAFETY_LEVEL_LABEL[dim.level]}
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

export default async function SecuritePage({ params }: Props) {
  const { slug } = await params;
  const city = CITIES_SEED.find((c) => c.slug === slug);
  if (!city) notFound();
  const s = computeSafetyDeep(city);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Villes", path: "/villes" },
    { name: city.name, path: `/villes/${city.slug}` },
    { name: "Sécurité", path: `/villes/${city.slug}/securite` },
  ]);

  const faq = faqJsonLd([
    {
      q: `${city.name} est-elle une ville sûre ?`,
      a: `${city.name} (${city.department}) affiche un composite sécurité estimé de ${(10 - s.composite).toFixed(1)}/10 (10 = ville la plus sûre). Détail : atteintes biens ${(10 - s.property.score).toFixed(1)}/10, personnes ${(10 - s.persons.score).toFixed(1)}/10, nuit ${(10 - s.nocturnal.score).toFixed(1)}/10, VFFS ${(10 - s.vffs.score).toFixed(1)}/10. ${s.signature}`,
    },
    {
      q: `Où voir les vrais chiffres SSMSI pour ${city.name} ?`,
      a: `Nos quatre sous-scores sont estimés et ne reprennent aucun taux publié — pour les vrais chiffres, le SSMSI (interstats.fr) publie chaque mois les indicateurs de délinquance par département et par commune ≥ 10 000 hab. Les données ouvertes data.gouv.fr proposent le détail par taux pour 1 000 hab. L'enquête « Cadre de Vie et Sécurité » (Insee, 14 000 ménages/an) complète avec la victimation ressentie.`,
    },
    {
      q: `Comment lire les 4 sous-axes ?`,
      a: `Atteintes biens = cambriolages + vols véhicules + vols sans violence (concentré sur métropoles touristiques et IDF dense). Atteintes personnes = coups & blessures volontaires hors VFFS (concentré sur métropoles + bassins industriels en tension). Sécurité nocturne = rixes, agressions, dégradations nocturnes (concentré sur centres festifs/étudiants). VFFS = violences faites aux femmes, dimension calée sur le suivi SSMSI des signalements. Les quatre sous-axes sont estimés depuis le score sécurité de la ville, sa taille et son profil : aucun taux pour 1 000 habitants n'est ingéré.`,
    },
    {
      q: `Que faire si je trouve la ville plus tendue qu'attendu ?`,
      a: `Consulter la fiche détaillée préfecture (état 4001) + la cartographie data.gouv.fr par commune (geo.api.gouv.fr/sites/datasecu). Pour un projet d'achat, prendre rendez-vous avec la mairie (service tranquillité publique) pour connaître les zones « politique de la ville » et les programmes locaux de prévention.`,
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
          Sécurité à {city.name} — profil estimé
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Décomposition du score sécurité en 4 sous-axes : atteintes aux biens, atteintes
          aux personnes, sécurité nocturne, violences faites aux femmes. Ces quatre niveaux
          sont <strong>estimés</strong> depuis le score sécurité de {city.name}, sa taille et
          son profil de commune — le découpage suit les catégories du SSMSI, mais{" "}
          <strong>aucun taux pour 1 000 habitants n&apos;est repris</strong> : ce ne sont pas
          les faits enregistrés dans la commune. Les chiffres réels sont publiés par{" "}
          <a
            href="https://www.interstats.interieur.gouv.fr/"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            SSMSI
          </a>.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Badge>Estimation structurelle</Badge>
          <Badge>Cadres de référence : SSMSI · Insee CVS</Badge>
        </div>

        {/* Composite hero */}
        <Card className={`mt-6 border-l-4 ${SAFETY_LEVEL_BG[s.level].replace('bg-', 'border-l-').replace('-50', '-500').split(' ')[0]}`}>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-sm uppercase tracking-wide text-[var(--text-tertiary)] font-semibold">Score composite</h2>
            <span className={`text-xs font-bold uppercase ${SAFETY_LEVEL_COLOR[s.level]}`}>
              Sécurité {SAFETY_LEVEL_LABEL[s.level].toLowerCase()}
            </span>
          </div>
          {/* Le moteur note 10 = insécurité maximale ; l'affichage est inversé
              pour suivre la convention du site (10 = excellent partout). */}
          <div className="text-4xl font-bold tabular-nums text-[var(--text-primary)] mb-3">
            {(10 - s.composite).toFixed(1)}
            <span className="text-lg font-normal text-[var(--text-tertiary)] ml-1">/10</span>
          </div>
          <p className="text-xs text-[var(--text-tertiary)] mb-2">10 = ville la plus sûre · estimation communale suivant le découpage SSMSI, pas les faits enregistrés.</p>
          {/* Le composite n'est pas l'axe sécurité de la fiche ville, et les deux
              chiffres diffèrent (écart médian 0,5, jusqu'à 2,2 points — run
              intégrité du 2026-11-20) : le dire, sinon la page contredit la fiche. */}
          <p className="text-xs text-[var(--text-tertiary)] mb-2">
            Le score sécurité de la fiche {city.name} est de {city.scores.safety.toFixed(1).replace(".", ",")}/10 ; ce
            composite part de ce score et l&apos;ajuste selon la taille, le profil (métropole, tourisme, passé
            industriel) et le territoire de la commune, d&apos;où l&apos;écart.
          </p>
          <p className="text-sm text-[var(--text-primary)] leading-relaxed">{s.signature}</p>
        </Card>

        {/* 4 dimensions */}
        <h2 className="mt-10 text-xl font-semibold text-[var(--text-primary)]">Les quatre dimensions</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <SafetyBlock dim={s.property} label="Atteintes aux biens" />
          <SafetyBlock dim={s.persons} label="Atteintes aux personnes" />
          <SafetyBlock dim={s.nocturnal} label="Sécurité nocturne" />
          <SafetyBlock dim={s.vffs} label="Violences sexistes (VFFS)" />
        </div>

        {/* Methodology */}
        <h2 className="mt-10 text-xl font-semibold text-[var(--text-primary)]">Méthodologie</h2>
        <Card className="mt-3">
          <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            <li>
              <strong className="text-[var(--text-primary)]">Atteintes aux biens (35 %) :</strong>{" "}
              cambriolages, vols véhicules, vols sans violence. Proxy population × statut
              métropolitain × tags tourisme, sans reprendre de taux enregistré. Repère
              national SSMSI des vols sans violence, pour situer l&apos;échelle : ~16,5 ‰.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Atteintes aux personnes (30 %) :</strong>{" "}
              coups & blessures volontaires (hors VFFS), estimés — repère national SSMSI
              ~4,3 ‰, cité pour l&apos;échelle et non relevé ici. Surcote
              dans les anciens bassins industriels en reconversion et les métropoles tendues.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Sécurité nocturne (20 %) :</strong>{" "}
              rixes, agressions et dégradations nocturnes. Concentré sur centres festifs,
              villes étudiantes, métropoles avec vie nocturne dense.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">VFFS (15 %) :</strong>{" "}
              dimension calée sur le suivi SSMSI des signalements, estimée ici. À
              interpréter avec
              prudence : un taux plus élevé peut refléter un meilleur dispositif de
              signalement plutôt qu&apos;une occurrence pure.
            </li>
          </ul>
          <p className="text-xs text-[var(--text-tertiary)] mt-4">
            Ces quatre sous-scores sont des <strong>estimations</strong>{" "}à l&apos;échelle
            communale, dérivées du score sécurité de la ville plus des ajustements de
            département et de tags : aucun fait enregistré, aucun taux pour 1 000 habitants
            n&apos;est ingéré ici. À l&apos;adresse, l&apos;expérience varie d&apos;ailleurs
            fortement selon le quartier. Pour les chiffres réels, l&apos;état 4001 de la
            préfecture et les publications du SSMSI font foi.
          </p>
        </Card>

        {/* Cross-links */}
        <h2 className="mt-10 text-xl font-semibold text-[var(--text-primary)]">Aller plus loin</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link href={`/villes/${city.slug}/quartiers`} className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2"><span aria-hidden>🏘️</span><span>Quartiers</span></div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Détail par zone & ambiance</div>
            </Card>
          </Link>
          <Link href={`/villes/${city.slug}/avis-honnete`} className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2"><span aria-hidden>🧭</span><span>Avis honnête</span></div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Coups de cœur + vigilances</div>
            </Card>
          </Link>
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
        </div>

        <div className="mt-8 text-sm space-y-2">
          <div>
            <Link href="/securite" className="text-[var(--accent)] hover:underline">
              → Classement national de la sécurité
            </Link>
          </div>
          <div>
            <Link href="/classements/securite-femme-seule" className="text-[var(--accent)] hover:underline">
              → Sécurité pour une femme seule : notre estimation
            </Link>
            <span className="text-[var(--text-tertiary)]">
              {" "}— la sécurité y reste dominante, la desserte du soir fait le reste de l&apos;écart.
            </span>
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
