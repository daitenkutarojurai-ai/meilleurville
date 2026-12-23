import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EmojiBadge, toneFor } from "@/components/EmojiBadge";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { SPORT_LEVEL_LABEL, SPORT_LEVEL_COLOR } from "@/lib/sport-leisure";
import { topSportFriendly, bottomSportFriendly } from "@/lib/sport-leisure-rankings";
import { MACRO_REGIONS } from "@/lib/macro-regions";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CITIES_COUNT } from "@/lib/site-stats";
import { pathAlternates } from "@/lib/i18n";
import { clampMeta } from "@/lib/brand";

export const revalidate = false;

export const metadata: Metadata = {
  title: "Villes sportives en France · palmarès 2027",
  description:
    clampMeta("Classement national des villes françaises selon la pratique sportive quotidienne : équipements, cadre outdoor, vie associative, climat. Top 30 villes les plus sportives vs. top 20 les moins propices."),
  alternates: pathAlternates("/sport", "/sport"),
  openGraph: {
    // Sans `images`, un openGraph de page remplace celui hérité de la racine
    // — la carte sociale disparaissait entièrement au lieu de retomber dessus.
    images: ["/opengraph-image"],
    title: "Villes sportives en France 2027",
    description:
      "Top 30 villes où la pratique sportive est facile vs. top 20 où elle reste contraignante. INJEP · RES · CREPS · DRAJES.",
  },
};

const MIN_POP = 15_000;

export default function SportHubPage() {
  const best = topSportFriendly(30, MIN_POP);
  const worst = bottomSportFriendly(20, MIN_POP);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Sport & loisirs", path: "/sport" },
  ]);

  const faq = faqJsonLd([
    {
      q: "Quelles sont les villes les plus sportives de France ?",
      a: `Selon notre composite F70 (équipements, outdoor, clubs, climat), les villes ≥ 15 000 hab. les plus propices à la pratique sportive régulière sont : ${best
        .slice(0, 5)
        .map((c) => `${c.name} (${c.sport.composite}/10)`)
        .join(", ")}. Toutes cumulent maillage municipal dense, cadre naturel exploitable et tissu associatif vivant.`,
    },
    {
      q: "Quelles villes sont les moins propices au sport ?",
      a: `Les villes ≥ 15 000 hab. au composite le plus bas sont : ${worst
        .slice(0, 5)
        .map((c) => `${c.name} (${c.sport.composite}/10)`)
        .join(", ")}. Elles cumulent généralement maillage d'équipements limité, cadre naturel peu varié et climat contrasté.`,
    },
    {
      q: "Comment ce classement est-il calculé ?",
      a: "Composite agrégeant 4 dimensions : équipements (35 %, RES INJEP + bonus CREPS / INSEP), cadre outdoor (30 %, montagne / mer / forêt / lac), vie associative (20 %, densité clubs + identité régionale), climat (15 %, soleil + chaleur estivale + froid hivernal). Score 0-10, 10 = excellent. Sources : INJEP, RES, sports.gouv.fr, CREPS, DRAJES, FFRandonnée.",
    },
    {
      q: "Où voir le RES officiel ?",
      a: "Le Recensement des Équipements Sportifs (equipements.sports.gouv.fr) publie la carte officielle des piscines, stades, salles couvertes et terrains de pratique commune par commune. data.gouv.fr met le jeu de données complet à disposition. Pour les pôles élite, voir le réseau CREPS et l'INSEP.",
    },
  ]);

  return (
    <main id="main-content" className="min-h-screen relative bg-[var(--bg-canvas)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faq)} />
      <Navbar />

      <section className="relative overflow-hidden bg-aurora pt-20 pb-12 sm:pb-14">
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        <nav className="flex items-center gap-2 text-xs text-[var(--text-tertiary)] mb-5">
          <Link href="/" className="hover:text-[var(--text-secondary)] transition-colors">Accueil</Link>
          <span>/</span>
          <span className="text-[var(--text-secondary)]">Sport &amp; loisirs</span>
        </nav>

        <div className="flex items-center gap-3 mb-3">
          <EmojiBadge emoji="🏅" tone="pink" />
          <span className="inline-flex items-center rounded-full grad-head-0 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
            Sport &amp; loisirs
          </span>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)] mb-1">
          Villes sportives <span className="font-display gradient-text-anim italic">en France</span>
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] max-w-3xl">
          Index composite agrégeant quatre dimensions clés de la pratique sportive
          régulière : équipements municipaux, cadre outdoor, vie associative et climat
          propice. Score 0-10, 10 = excellent. Filtre 15 000 habitants minimum pour
          pertinence des indicateurs.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center rounded-full bg-white/85 px-3 py-1 font-semibold text-[#4338CA] ring-1 ring-[#C7D2FE]">Synthèse pédagogique</span>
          <span className="inline-flex items-center rounded-full bg-white/85 px-3 py-1 font-semibold text-[#4338CA] ring-1 ring-[#C7D2FE]">4 dimensions · {CITIES_COUNT} villes</span>
          <span className="inline-flex items-center rounded-full bg-white/85 px-3 py-1 font-semibold text-[#4338CA] ring-1 ring-[#C7D2FE]">Pondération équipements 35 % · outdoor 30 % · clubs 20 % · climat 15 %</span>
        </div>

        </div>
      </section>

      <section className="band band-indigo py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Top sportive */}
        <h2 className="text-2xl font-bold gradient-text">
          Top 30 — villes les plus sportives
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Communes cumulant pôle d&apos;excellence (CREPS / INSEP), tissu associatif
          dense, cadre naturel exploitable et climat propice à l&apos;activité régulière.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EEF2FF] text-xs uppercase tracking-wide text-[#4338CA]">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Ville</th>
                  <th className="px-3 py-2 text-left">Région</th>
                  <th className="px-3 py-2 text-right">Composite</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Équip.</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Outdoor</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Clubs</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Climat</th>
                </tr>
              </thead>
              <tbody>
                {best.map((c, i) => (
                  <tr key={c.slug} className="border-t border-[#E0E7FF]">
                    <td className="px-3 py-2 font-bold tabular-nums text-[#4338CA]">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/villes/${c.slug}/sport`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-tertiary)]">{c.region}</td>
                    <td className="px-3 py-2 text-right">
                      <span className={`font-bold tabular-nums ${SPORT_LEVEL_COLOR[c.sport.level]}`}>
                        {c.sport.composite.toFixed(1)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-[var(--text-tertiary)] ml-1">
                        {SPORT_LEVEL_LABEL[c.sport.level]}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{c.sport.facilities.score.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{c.sport.outdoor.score.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{c.sport.clubs.score.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{c.sport.climate.score.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-xs text-[var(--text-tertiary)] mt-2">
          Lecture : 10 = idéal pour la pratique sportive régulière. Score &gt; 7 = ville
          profondément sportive (terrain de jeu complet).
        </p>

        </div>
      </section>

      <section className="band band-pink py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Worst */}
        <h2 className="text-2xl font-bold gradient-text">
          Top 20 — villes les moins propices au sport
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Communes ≥ 15 000 hab. cumulant équipements limités, cadre naturel monotone
          et tissu associatif fragile. La pratique reste possible mais nécessite
          déplacement ou installation privée.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_-18px_rgba(219,39,119,0.45)]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FCE7F3] text-xs uppercase tracking-wide text-[#9D174D]">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Ville</th>
                  <th className="px-3 py-2 text-left">Région</th>
                  <th className="px-3 py-2 text-right">Composite</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Équip.</th>
                  <th className="px-3 py-2 text-right hidden sm:table-cell">Outdoor</th>
                  <th className="px-3 py-2 text-right hidden md:table-cell">Clubs</th>
                </tr>
              </thead>
              <tbody>
                {worst.map((c, i) => (
                  <tr key={c.slug} className="border-t border-[#FCE7F3]">
                    <td className="px-3 py-2 font-bold tabular-nums text-[#9D174D]">{i + 1}</td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/villes/${c.slug}/sport`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-[var(--text-tertiary)]">{c.region}</td>
                    <td className="px-3 py-2 text-right">
                      <span className="font-bold tabular-nums text-red-600">
                        {c.sport.composite.toFixed(1)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-[var(--text-tertiary)] ml-1">/10</span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{c.sport.facilities.score.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden sm:table-cell">{c.sport.outdoor.score.toFixed(1)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)] hidden md:table-cell">{c.sport.clubs.score.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        </div>
      </section>

      <section className="band band-sky py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Methodology */}
        <h2 className="text-xl font-bold gradient-text">Méthodologie</h2>
        <div className="mt-3 rounded-2xl bg-white p-5 sm:p-6 shadow-[0_10px_28px_-18px_rgba(8,145,178,0.5)]">
          <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            <li>
              <strong className="text-[var(--text-primary)]">Équipements (35 %)</strong>{" "}—
              proxy dérivé du Recensement des Équipements Sportifs INJEP (piscines,
              stades, salles couvertes, terrains polyvalents) corrélé à la population et
              au statut métropolitain. Bonus pôle d&apos;excellence (CREPS Vichy / Talence
              / Strasbourg / Châtenay-Malabry / Nantes / Poitiers, INSEP Vincennes, ENVSN
              Saint-Pierre-Quiberon, stations élite Tignes / Val d&apos;Isère, etc.).
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Cadre outdoor (30 %)</strong>{" "}—
              cumul des terrains de jeu naturels accessibles : montagne (Alpes, Pyrénées,
              Massif Central, Vosges, Jura, Corse), façade côtière (Manche, Atlantique,
              Méditerranée, DROM), massif forestier majeur, lac alpin ou fleuve navigable.
              Au moins deux atouts cumulés = score &gt; 8/10.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Vie associative (20 %)</strong> —
              densité du tissu sportif. Bonus départements à identité sportive marquée
              (Pays Basque, Auvergne-Rhône-Alpes, Bretagne, PACA, Sud-Ouest rugby).
              Malus rural ultra-isolé Centre/Est en déprise (Creuse, Cantal, Lozère…) et
              DROM les plus tendus (Mayotte, Guyane).
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Climat (15 %)</strong>{" "}—
              ensoleillement annuel + température hivernale + température estivale. Bonus
              arc méditerranéen et façade atlantique sud (saison sportive quasi-annuelle).
              Malus canicule (juillet &gt; 27 °C en moyenne) et hivers très froids.
            </li>
          </ul>
          <p className="text-xs text-[var(--text-tertiary)] mt-4">
            Score à l&apos;échelle communale. L&apos;expérience dépend aussi du quartier
            (proximité d&apos;un complexe ou non) et de la discipline pratiquée. Pour
            l&apos;offre détaillée commune par commune, consulter la carte officielle
            sur{" "}
            <a href="https://equipements.sports.gouv.fr" target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline">
              equipements.sports.gouv.fr
            </a>
            .
          </p>
        </div>

        </div>
      </section>

      <section className="band band-lilac py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Macro-region breakdown */}
        <h2 className="text-xl font-bold gradient-text">
          Par macro-région
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          La praticabilité sportive varie fortement entre l&apos;arc alpin (cadre outdoor
          exceptionnel) et l&apos;Île-de-France élargie (équipements denses mais cadre
          naturel limité). Vue restreinte à chaque grande zone géographique.
        </p>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {MACRO_REGIONS.map((m) => (
            <Link key={m.slug} href={`/sport/${m.slug}`} className="group block">
              <div className="h-full rounded-2xl bg-white p-4 ring-1 ring-transparent shadow-[0_10px_28px_-18px_rgba(124,58,237,0.45)] transition-all group-hover:-translate-y-0.5 group-hover:ring-[#D8B4FE]">
                <EmojiBadge emoji={m.emoji} tone={toneFor(m.slug)} size="sm" className="mb-2" />
                <div className="text-sm font-semibold text-[var(--text-primary)]">{m.label}</div>
                <div className="text-xs text-[var(--text-tertiary)] mt-1">Top sportives + moins propices</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Cross-links */}
        <h2 className="mt-12 text-xl font-bold gradient-text">
          Voir aussi
        </h2>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Link href="/velo" className="group block">
            <div className="h-full rounded-2xl bg-white p-4 ring-1 ring-transparent shadow-[0_10px_28px_-18px_rgba(124,58,237,0.45)] transition-all group-hover:-translate-y-0.5 group-hover:ring-[#D8B4FE]">
              <EmojiBadge emoji="🚲" tone="sky" size="sm" className="mb-2" />
              <div className="text-sm font-semibold text-[var(--text-primary)]">Mobilité vélo</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Cyclabilité quotidienne</div>
            </div>
          </Link>
          <Link href="/cadre-de-vie" className="group block">
            <div className="h-full rounded-2xl bg-white p-4 ring-1 ring-transparent shadow-[0_10px_28px_-18px_rgba(124,58,237,0.45)] transition-all group-hover:-translate-y-0.5 group-hover:ring-[#D8B4FE]">
              <EmojiBadge emoji="🌿" tone="aqua" size="sm" className="mb-2" />
              <div className="text-sm font-semibold text-[var(--text-primary)]">Cadre de vie</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Méga-index env + santé + emploi</div>
            </div>
          </Link>
          <Link href="/palmares" className="group block">
            <div className="h-full rounded-2xl bg-white p-4 ring-1 ring-transparent shadow-[0_10px_28px_-18px_rgba(124,58,237,0.45)] transition-all group-hover:-translate-y-0.5 group-hover:ring-[#D8B4FE]">
              <EmojiBadge emoji="🏆" tone="indigo" size="sm" className="mb-2" />
              <div className="text-sm font-semibold text-[var(--text-primary)]">Palmarès synthèse 8 axes</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Classement national universel</div>
            </div>
          </Link>
          {/* Le cadre outdoor de ce composite (30 %) additionne montagne, côte,
              forêt et plan d'eau : deux atouts quelconques suffisent à faire
              monter la note. Le profil montagne ne retient que le relief. */}
          <Link href="/pour-qui/amateurs-de-montagne" className="group block">
            <div className="h-full rounded-2xl bg-white p-4 ring-1 ring-transparent shadow-[0_10px_28px_-18px_rgba(124,58,237,0.45)] transition-all group-hover:-translate-y-0.5 group-hover:ring-[#D8B4FE]">
              <EmojiBadge emoji="🏔️" tone="peach" size="sm" className="mb-2" />
              <div className="text-sm font-semibold text-[var(--text-primary)]">Vivre au pied d&apos;un massif</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Le relief seul, sans le reste de l&apos;outdoor</div>
            </div>
          </Link>
          {/* Ce composite est d'abord un inventaire de ce que la commune
              finance : équipements et clubs pèsent plus lourd, ensemble, que le
              cadre naturel et le climat réunis. Le profil plein air part de
              l'autre bout — l'axe nature du seed en tête, puis l'air et le
              confort d'été — et ne compte ni salle, ni licencié, ni piscine
              municipale. C'est le seul des 36 profils dont l'axe nature est le
              poids cardinal. */}
          <Link href="/pour-qui/amateurs-de-plein-air" className="group block">
            <div className="h-full rounded-2xl bg-white p-4 ring-1 ring-transparent shadow-[0_10px_28px_-18px_rgba(124,58,237,0.45)] transition-all group-hover:-translate-y-0.5 group-hover:ring-[#D8B4FE]">
              <EmojiBadge emoji="🥾" tone="pink" size="sm" className="mb-2" />
              <div className="text-sm font-semibold text-[var(--text-primary)]">Vivre dehors sans club ni licence</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">Le cadre naturel avant les équipements</div>
            </div>
          </Link>
        </div>
        </div>
      </section>

      <section className="band band-white py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <FeedbackWidget />
        </div>
      </section>

      <Footer />
    </main>
  );
}
