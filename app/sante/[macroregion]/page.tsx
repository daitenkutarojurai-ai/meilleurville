import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MACRO_REGIONS, MACRO_REGION_SLUGS, getMacroRegion } from "@/lib/macro-regions";
import { citiesInMacroRegion } from "@/lib/macro-regions-rankings";
import {
  computeHealthcareAccess,
  HEALTH_LEVEL_LABEL,
  HEALTH_LEVEL_COLOR,
} from "@/lib/healthcare-access";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript } from "@/lib/jsonld";
import { pathAlternates } from "@/lib/i18n";
import { fitTitle } from "@/lib/brand";

export const revalidate = false;
export const dynamicParams = false;

type Props = { params: Promise<{ macroregion: string }> };

export function generateStaticParams() {
  return MACRO_REGION_SLUGS.map((slug) => ({ macroregion: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { macroregion } = await params;
  const macro = getMacroRegion(macroregion);
  if (!macro) return {};
  return {
    title: fitTitle(`Accès aux soins · ${macro.label} 2027`),
    description: `Classement composite accès aux soins (médecins, spécialistes, urgences, pharmacies) restreint aux villes de la macro-région ${macro.label}. Meilleur accès vs. déserts médicaux.`,
    alternates: pathAlternates(`/sante/${macro.slug}`, `/healthcare/${macro.slug}`),
    openGraph: {
      // Sans `images`, un openGraph de page remplace celui hérité de la racine
      // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
      images: ["/opengraph-image"],
      title: `Accès aux soins · ${macro.label}`,
      description: `Index composite par ville de la macro-région ${macro.label}.`,
    },
  };
}

const MIN_POP = 10_000;

export default async function MacroRegionHealthcarePage({ params }: Props) {
  const { macroregion } = await params;
  const macro = getMacroRegion(macroregion);
  if (!macro) notFound();

  const cities = citiesInMacroRegion(macro)
    .filter((c) => (c.population ?? 0) >= MIN_POP)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      region: c.region,
      department: c.department,
      access: computeHealthcareAccess(c),
    }));

  // Score faible = accès facile (composite 0-10, 10 = désert).
  const best = [...cities].sort((a, b) => a.access.composite - b.access.composite).slice(0, 15);
  const worst = [...cities].sort((a, b) => b.access.composite - a.access.composite).slice(0, 10);

  const n = cities.length || 1;
  const avgComposite = Math.round((cities.reduce((s, c) => s + c.access.composite, 0) / n) * 10) / 10;
  const avgMg = Math.round((cities.reduce((s, c) => s + c.access.generalistes.score, 0) / n) * 10) / 10;
  const avgSpe = Math.round((cities.reduce((s, c) => s + c.access.specialistes.score, 0) / n) * 10) / 10;
  const avgUrg = Math.round((cities.reduce((s, c) => s + c.access.urgences.score, 0) / n) * 10) / 10;
  const avgPharma = Math.round((cities.reduce((s, c) => s + c.access.pharmacies.score, 0) / n) * 10) / 10;

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Accès aux soins", path: "/sante" },
    { name: macro.label, path: `/sante/${macro.slug}` },
  ]);

  const faq = faqJsonLd([
    {
      q: `Quelles villes ont le meilleur accès aux soins en ${macro.label} ?`,
      a:
        best.length > 0
          ? `Top 3 selon le composite (10 = excellent accès aux soins) : ${best
              .slice(0, 3)
              .map((c) => `${c.name} (${(10 - c.access.composite).toFixed(1)}/10)`)
              .join(", ")}. Score élevé = bon accès.`
          : `Aucune ville de plus de 10 000 habitants n'est référencée pour cette macro-région.`,
    },
    {
      q: `Quel est le niveau moyen d'accès aux soins en ${macro.label} ?`,
      a: `Composite moyen ${(10 - avgComposite).toFixed(1)}/10 (10 = excellent accès aux soins). Détail moyenne par dimension : médecins généralistes ${(10 - avgMg).toFixed(1)}/10, spécialistes ${(10 - avgSpe).toFixed(1)}/10, urgences ${(10 - avgUrg).toFixed(1)}/10, pharmacies ${(10 - avgPharma).toFixed(1)}/10.`,
    },
    {
      q: `Comment ce classement est-il calculé ?`,
      a: `Composite agrégeant 4 dimensions : médecins généralistes (35 %, mesuré par l'accessibilité potentielle localisée de la DREES, 2024), spécialistes (25 %, estimé d'après la distance au CHU et la taille de la ville), urgences (25 %, service d'urgences recensé dans la commune par l'Insee, sinon distance mesurée au plus proche), pharmacies (15 %, pharmacies recensées par l'Insee rapportées à la population). Score 0-10, 10 = excellent accès aux soins. Aucun chiffre ne dit quels médecins prennent de nouveaux patients, et ce n'est pas le zonage ZIP/ZAC en vigueur.`,
    },
  ]);

  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faq)} />
      <Navbar />

      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <nav className="text-xs text-[var(--text-tertiary)] mb-3">
          <Link href="/" className="hover:underline">Accueil</Link> ·{" "}
          <Link href="/sante" className="hover:underline">Accès aux soins</Link>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          {macro.emoji} Accès aux soins — {macro.label}
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] max-w-3xl">
          Index composite restreint aux {cities.length} villes de la macro-région
          {" "}{macro.label} référencées de plus de 10 000 habitants. Quatre dimensions :
          médecins généralistes, spécialistes, urgences/SAU, pharmacies. Généralistes,
          urgences et pharmacies sont <strong>mesurés</strong> (DREES, Insee) ; les
          spécialistes sont <strong>estimés</strong>{" "}d&apos;après la distance au CHU et la
          taille de la ville.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Badge>Mesuré : DREES APL 2024 · Insee BPE 2025</Badge>
          <Badge>Spécialistes : estimation</Badge>
          <Badge>{cities.length} villes analysées</Badge>
          <Badge>Composite moyen : {(10 - avgComposite).toFixed(1)}/10</Badge>
        </div>

        {/* Macro-region aggregate */}
        <Card className="mt-6">
          <h2 className="text-sm uppercase tracking-wide text-[var(--text-tertiary)] font-semibold mb-3">
            Profil santé moyen de la macro-région
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { k: "Généralistes", v: avgMg, hint: "APL DREES 2024, mesuré" },
              { k: "Spécialistes", v: avgSpe, hint: "Estimé : CHU > agglo > moyenne > rural" },
              { k: "Urgences", v: avgUrg, hint: "Service recensé (Insee) + malus accès" },
              { k: "Pharmacies", v: avgPharma, hint: "Pharmacies recensées par habitant" },
            ].map((d) => (
              <div key={d.k} className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3">
                <div className="text-xs text-[var(--text-tertiary)]">{d.k}</div>
                <div className="text-xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
                  {(10 - d.v).toFixed(1)}
                  <span className="text-xs font-normal text-[var(--text-tertiary)] ml-0.5">/10</span>
                </div>
                <div className="text-[11px] text-[var(--text-tertiary)] mt-1 leading-tight">{d.hint}</div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[var(--text-tertiary)] mt-3">
            Sous-scores : 10 = accès aux soins excellent, 0 = désert médical.
          </p>
        </Card>

        {/* Top best access */}
        <h2 className="mt-10 text-2xl font-semibold text-[var(--text-primary)]">
          Top 15 — villes au meilleur accès aux soins en {macro.label}
        </h2>
        <Card className="mt-4 overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[var(--bg-elevated)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Ville</th>
                  <th className="px-3 py-2 text-left">Département</th>
                  <th className="px-3 py-2 text-right">Composite</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">MG</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Spé.</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Urg.</th>
                </tr>
              </thead>
              <tbody>
                {best.map((c, i) => (
                  <tr key={c.slug} className="border-t border-[var(--border)]">
                    <td className="px-3 py-2 text-[var(--text-tertiary)] tabular-nums">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/villes/${c.slug}/sante`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-tertiary)]">{c.department}</td>
                    <td className="px-3 py-2 text-right">
                      <span className={`font-bold tabular-nums ${HEALTH_LEVEL_COLOR[c.access.level]}`}>
                        {(10 - c.access.composite).toFixed(1)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-[var(--text-tertiary)] ml-1">
                        {HEALTH_LEVEL_LABEL[c.access.level]}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.access.generalistes.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.access.specialistes.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{(10 - c.access.urgences.score).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Worst */}
        <h2 className="mt-10 text-2xl font-semibold text-[var(--text-primary)]">
          Top 10 — villes en désert médical de {macro.label}
        </h2>
        <Card className="mt-4 overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[var(--bg-elevated)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Ville</th>
                  <th className="px-3 py-2 text-left">Département</th>
                  <th className="px-3 py-2 text-right">Composite</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">MG</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Spé.</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Urg.</th>
                </tr>
              </thead>
              <tbody>
                {worst.map((c, i) => (
                  <tr key={c.slug} className="border-t border-[var(--border)]">
                    <td className="px-3 py-2 text-[var(--text-tertiary)] tabular-nums">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/villes/${c.slug}/sante`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-tertiary)]">{c.department}</td>
                    <td className="px-3 py-2 text-right">
                      <span className="font-bold tabular-nums text-red-600">
                        {(10 - c.access.composite).toFixed(1)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-[var(--text-tertiary)] ml-1">/10</span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.access.generalistes.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.access.specialistes.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{(10 - c.access.urgences.score).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Other macro-regions */}
        <h2 className="mt-12 text-xl font-semibold text-[var(--text-primary)]">
          Autres macro-régions
        </h2>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {MACRO_REGIONS.filter((m) => m.slug !== macro.slug).map((m) => (
            <Link key={m.slug} href={`/sante/${m.slug}`} className="block">
              <Card className="hover:shadow-md transition-shadow h-full">
                <div className="text-2xl mb-1">{m.emoji}</div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{m.label}</div>
                <div className="text-xs text-[var(--text-tertiary)] mt-1">Accès aux soins</div>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-8 space-y-2 text-sm">
          <p>
            <Link href="/sante" className="text-[var(--accent)] hover:underline">
              → Voir le classement national accès aux soins complet
            </Link>
          </p>
          <p>
            <Link
              href="/red-flags/villes-vieillir-loin-des-soins"
              className="text-[var(--accent)] hover:underline"
            >
              → Pour une retraite longue : les villes où la part des très âgés est haute alors
              que l&apos;offre de généralistes reste faible
            </Link>
          </p>
          <p>
            <Link
              href="/pour-qui/suivi-medical-regulier"
              className="text-[var(--accent)] hover:underline"
            >
              → Quand les rendez-vous sont mensuels ou hebdomadaires : les villes
              classées sur l&apos;accès aux soins, mais aussi sur le trajet répété et
              son coût
            </Link>
          </p>
          <p>
            <Link
              href="/pour-qui/professionnels-de-sante"
              className="text-[var(--accent)] hover:underline"
            >
              → Vous êtes soignant et cherchez où ouvrir un cabinet : la même grille
              lue du côté de la pénurie
            </Link>
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
