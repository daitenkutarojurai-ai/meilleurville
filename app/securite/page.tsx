import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SAFETY_LEVEL_LABEL, SAFETY_LEVEL_COLOR } from "@/lib/safety-deep";
import { topSafest, topMostStressed } from "@/lib/safety-deep-rankings";
import { MACRO_REGIONS } from "@/lib/macro-regions";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CITIES_COUNT } from "@/lib/site-stats";
import { pathAlternates } from "@/lib/i18n";
import { clampMeta } from "@/lib/brand";

export const revalidate = false;

export const metadata: Metadata = {
  title: "Sécurité en France — villes calmes vs. tendues 2027",
  description:
    clampMeta("Classement des villes françaises selon la sécurité : atteintes aux biens, aux personnes, nuit, violences faites aux femmes. Estimation communale, pas les faits enregistrés."),
  alternates: pathAlternates("/securite", "/safety"),
  openGraph: {
    // Sans `images`, un openGraph de page remplace celui hérité de la racine
    // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
    images: ["/opengraph-image"],
    title: "Sécurité en France · palmarès 2027",
    description:
      "Top 30 villes les plus calmes vs. top 20 les plus tendues, 4 sous-axes estimés.",
  },
};

const MIN_POP = 15_000;

export default function SafetyHubPage() {
  const calmest = topSafest(30, MIN_POP);
  const stressed = topMostStressed(20, MIN_POP);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Sécurité", path: "/securite" },
  ]);

  const faq = faqJsonLd([
    {
      q: "Quelles sont les villes les plus calmes en France ?",
      a: `Selon notre composite F58 (atteintes biens 35 % + personnes 30 % + nuit 20 % + VFFS 15 %), les villes ≥ 15 000 hab. les plus calmes sont : ${calmest
        .slice(0, 5)
        .map((c) => `${c.name} (${(10 - c.safety.composite).toFixed(1)}/10)`)
        .join(", ")}. Score élevé = composite estimé sous la moyenne du corpus.`,
    },
    {
      q: "Quelles villes sont les plus tendues sur la sécurité ?",
      a: `Les villes ≥ 15 000 hab. au composite le plus bas sont : ${stressed
        .slice(0, 5)
        .map((c) => `${c.name} (${(10 - c.safety.composite).toFixed(1)}/10)`)
        .join(", ")}. Elles cumulent généralement atteintes aux biens (vols, cambriolages) et atteintes aux personnes au-dessus de la moyenne du corpus.`,
    },
    {
      q: "Comment ce classement est-il calculé ?",
      a: "Composite agrégeant 4 dimensions suivant le découpage du SSMSI : atteintes aux biens (35 %, cambriolages + vols véhicules + vols sans violence, moyenne nationale ~16,5 ‰), atteintes aux personnes (30 %, coups & blessures volontaires hors VFFS, moyenne ~4,3 ‰), sécurité nocturne (20 %, rixes & dégradations), violences faites aux femmes (15 %, signalements SSMSI). Score 0-10, 10 = ville la plus sûre. Les quatre sous-axes sont estimés depuis le score sécurité de la ville, sa taille et son profil : les catégories et les moyennes nationales citées viennent du SSMSI, mais aucun taux pour 1 000 habitants n'est ingéré — ce ne sont pas les faits enregistrés dans la commune.",
    },
    {
      q: "Où voir les vrais chiffres SSMSI ?",
      a: "Nos sous-scores sont estimés et ne reprennent aucun taux publié. Pour les vrais chiffres, le SSMSI (interstats.fr) publie chaque mois les indicateurs nationaux. Les données ouvertes data.gouv.fr proposent le détail communal pour les villes ≥ 10 000 hab. L'enquête Cadre de Vie et Sécurité (Insee, 14 000 ménages/an) ajoute la victimation ressentie. Pour l'analyse fine, l'état 4001 des préfectures fournit le détail par circonscription.",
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
          Sécurité en France — profils estimés
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] max-w-3xl">
          Index composite agrégeant quatre dimensions, suivant le découpage du SSMSI :
          atteintes aux biens, atteintes aux personnes, sécurité nocturne, violences faites
          aux femmes. Score 0-10, 10 = ville la plus sûre. Les quatre niveaux sont
          <strong>estimés</strong>{" "}depuis le score sécurité de chaque ville, sa taille et son
          profil — ce ne sont pas les faits enregistrés, et aucun taux pour 1 000 habitants
          n&apos;est repris. Filtre 15 000 habitants minimum.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Badge>Estimation structurelle</Badge>
          <Badge>Cadres de référence : SSMSI · Insee CVS</Badge>
          <Badge>4 dimensions · {CITIES_COUNT} villes</Badge>
          <Badge>Pondération biens 35 % · personnes 30 % · nuit 20 % · VFFS 15 %</Badge>
        </div>

        {/* Top safest */}
        <h2 className="mt-10 text-2xl font-semibold text-[var(--text-primary)]">
          Top 30 — villes les plus calmes
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Communes ≥ 15 000 hab. au composite SSMSI le plus élevé. Souvent : sous-préfectures
          tranquilles, villes moyennes hors zone urbaine dense, communes rurales structurées.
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
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Biens</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Personnes</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Nuit</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">VFFS</th>
                </tr>
              </thead>
              <tbody>
                {calmest.map((c, i) => (
                  <tr key={c.slug} className="border-t border-[var(--border)]">
                    <td className="px-3 py-2 text-[var(--text-tertiary)] tabular-nums">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/villes/${c.slug}/securite`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-tertiary)]">{c.region}</td>
                    <td className="px-3 py-2 text-right">
                      <span className={`font-bold tabular-nums ${SAFETY_LEVEL_COLOR[c.safety.level]}`}>
                        {(10 - c.safety.composite).toFixed(1)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-[var(--text-tertiary)] ml-1">
                        {SAFETY_LEVEL_LABEL[c.safety.level]}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.safety.property.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.safety.persons.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{(10 - c.safety.nocturnal.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{(10 - c.safety.vffs.score).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <p className="text-xs text-[var(--text-tertiary)] mt-2">
          Lecture des sous-scores : 10 = le plus sûr. Ce sont des estimations, pas des taux relevés.
        </p>

        {/* Stressed */}
        <h2 className="mt-12 text-2xl font-semibold text-[var(--text-primary)]">
          Top 20 — villes les plus tendues
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Communes ≥ 15 000 hab. cumulant atteintes biens + personnes au-dessus de la
          moyenne SSMSI. Majorité de métropoles tendues et anciens bassins industriels
          en reconversion.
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
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Biens</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Personnes</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Nuit</th>
                </tr>
              </thead>
              <tbody>
                {stressed.map((c, i) => (
                  <tr key={c.slug} className="border-t border-[var(--border)]">
                    <td className="px-3 py-2 text-[var(--text-tertiary)] tabular-nums">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/villes/${c.slug}/securite`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-tertiary)]">{c.region}</td>
                    <td className="px-3 py-2 text-right">
                      <span className="font-bold tabular-nums text-red-600">
                        {(10 - c.safety.composite).toFixed(1)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-[var(--text-tertiary)] ml-1">/10</span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.safety.property.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{(10 - c.safety.persons.score).toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{(10 - c.safety.nocturnal.score).toFixed(1)}</td>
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
              <strong className="text-[var(--text-primary)]">Atteintes aux biens (35 %)</strong> —
              cambriolages, vols véhicules, vols sans violence. Concentrés sur métropoles
              tendues (Paris, PACA, IDF dense) et destinations touristiques.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Atteintes aux personnes (30 %)</strong> —
              coups & blessures volontaires hors VFFS. Surcote dans les anciens bassins
              industriels en reconversion et les départements à fort gradient social.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Sécurité nocturne (20 %)</strong> —
              rixes, agressions, dégradations nocturnes. Concentré sur centres festifs,
              villes étudiantes, métropoles avec vie nocturne dense.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">VFFS (15 %)</strong>{" "}—
              dimension calée sur le suivi SSMSI des signalements, estimée ici. À
              interpréter avec
              prudence : un taux plus élevé peut refléter un meilleur dispositif de
              signalement plutôt qu&apos;une occurrence pure.
            </li>
          </ul>
          <p className="text-xs text-[var(--text-tertiary)] mt-4">
            Ce classement trie des <strong>estimations</strong>{" "}communales, pas des faits
            enregistrés : aucun taux pour 1 000 habitants n&apos;est ingéré ici. Au sein
            d&apos;une même ville, le ressenti varie d&apos;ailleurs fortement entre un
            quartier de gare et un quartier résidentiel apaisé. Pour les chiffres réels,
            l&apos;état 4001 des préfectures détaille par circonscription de police ou de
            gendarmerie, et le SSMSI publie mensuellement.
          </p>
        </Card>

        {/* Macro-region breakdown */}
        <h2 className="mt-12 text-xl font-semibold text-[var(--text-primary)]">
          Par macro-région
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Le profil sécurité varie fortement entre les côtes touristiques (cambriolages
          saisonniers) et l&apos;arc alpin résidentiel (composite très élevé). Vue restreinte
          à chaque grande zone.
        </p>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {MACRO_REGIONS.map((m) => (
            <Link key={m.slug} href={`/securite/${m.slug}`} className="block">
              <Card className="hover:shadow-md transition-shadow h-full">
                <div className="text-2xl mb-1">{m.emoji}</div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{m.label}</div>
                <div className="text-xs text-[var(--text-tertiary)] mt-1">Top calmes + tendues</div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Cross-links */}
        <h2 className="mt-12 text-xl font-semibold text-[var(--text-primary)]">
          Voir aussi
        </h2>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Link href="/cadre-de-vie" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🌿</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Cadre de vie</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Méga-index env + santé + emploi</div>
            </Card>
          </Link>
          <Link href="/classements/securite-nocturne" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🌙</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Sécurité nocturne</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Classement dédié owner-score</div>
            </Card>
          </Link>
          <Link href="/classements/securite-femme-seule" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">👤</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Sécurité femme seule</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Sécurité pondérée par le transport du soir</div>
            </Card>
          </Link>
          <Link href="/red-flags" className="block">
            <Card className="hover:shadow-md transition-shadow h-full">
              <div className="text-2xl mb-1">🚩</div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Red Flags</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">11 thèmes « ne pas y aller »</div>
            </Card>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
