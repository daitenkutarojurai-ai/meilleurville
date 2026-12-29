import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EmojiBadge } from "@/components/EmojiBadge";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { INSEE_POP_SOURCE_URL, INSEE_POP_YEAR } from "@/lib/city-population";
import { breadcrumbJsonLd, faqJsonLd, jsonLdScript, SITE_URL } from "@/lib/jsonld";
import { fr1, joinFr, tieSafeHead } from "@/lib/serp-lead";
import { hasTieInTop } from "@/lib/tie-rank";
import { formatNumber, scoreColor } from "@/lib/utils";
import {
  budgetPicks,
  FRANCE_MID_SIZE_COMMUNES,
  LARGE_MIN,
  MID_SIZE_IDF,
  ordinal,
  SIZE_AXES,
  SIZE_H1,
  SIZE_MEDIANS,
  SIZE_RANKINGS,
  sizeByRegion,
  sizeCities,
  sizeFaq,
  sizeGaps,
  sizeLead,
  SMALL_MAX,
  sizeRankingDef,
  sizeTop,
  unrankedCities,
  type AxisGap,
  type SizeCity,
  type SizeSlug,
} from "@/lib/size-rankings";

const INSEE_PANORAMA_URL = "https://www.insee.fr/fr/statistiques/1380883";
const PVD_URL = "https://www.banquedesterritoires.fr/programmes/petites-villes-de-demain";

// L'île de Ré compte dix communes ; le site la mesure par son code Insee 17369, Saint-Martin-de-Ré.
// Sans cette précision, la ligne donnerait la population d'une commune pour celle de l'île.
const MEASURED_COMMUNE: Record<string, string> = { "ile-de-re": "Saint-Martin-de-Ré" };
const inhabitants = (c: SizeCity) =>
  `${formatNumber(c.population)} hab.${MEASURED_COMMUNE[c.slug] ? ` à ${MEASURED_COMMUNE[c.slug]}` : ""}`;

// Pourquoi une ville notée n'a pas de population Insee, donc pas de taille.
const UNRANKED_REASON: Record<string, string> = {
  mamoudzou: "Mayotte est absente du fichier Insee utilisé",
  "pierrefitte-sur-seine": "commune fusionnée avec Saint-Denis en 2025",
};

// Pages voisines : chaque lien répond à une autre question que le classement.
const RELATED: Record<SizeSlug, { href: string; label: string; text: string }[]> = {
  "grandes-villes": [
    { href: "/guides/ou-etudier-en-france-en-2027-grandes-villes-etudiantes", label: "Où étudier en 2027", text: "Les grandes villes étudiantes comparées." },
  ],
  "villes-moyennes": [
    { href: "/guides/villes-moyennes-ou-il-fait-bon-vivre-2027", label: "Villes moyennes où il fait bon vivre", text: "Laquelle choisir selon le budget, l'emploi et le profil." },
    { href: "/guides/vivre-campagne-vs-ville-moyenne-france-2025", label: "Campagne ou ville moyenne ?", text: "Ce que chaque choix change au quotidien." },
  ],
  "petites-villes": [
    { href: "/guides/petites-villes-50000-habitants-tout-france-2026", label: "Petites villes qui ont tout sur place", text: "TGV, hôpital, fibre, écoles : moins de 50 000 habitants." },
    { href: "/guides/petites-villes-qualite-de-vie-france-2025", label: "Petites villes et qualité de vie", text: "Une sélection commentée, ville par ville." },
    { href: "/classements/villes-sous-cotees", label: "Villes sous-cotées", text: "Bien notées et encore abordables à l'achat." },
  ],
};
const RELATED_ALL = [
  { href: "/guides/grande-ville-ou-ville-moyenne-ou-vit-on-le-mieux", label: "Grande ville, moyenne ou petite ?", text: "Le guide pour choisir une taille avant une ville." },
  { href: "/avis", label: "Notes et avis des villes", text: "Ce que mesure la note, et l'avis des habitants." },
  { href: "/leaderboard", label: "Classement général", text: "Toutes les villes notées, toutes tailles." },
];

const CARD = "rounded-2xl bg-white ring-1 ring-[var(--accent)]/15 shadow-[0_10px_28px_-22px_rgba(79,70,229,0.55)]";
const LINK = "font-medium text-[#4338CA] underline underline-offset-2 hover:text-[#BE185D]";

function SectionTitle({ emoji, tone, children }: {
  emoji: string;
  tone: "indigo" | "pink" | "sky" | "aqua" | "lilac";
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <EmojiBadge emoji={emoji} tone={tone} size="sm" />
      <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">{children}</h2>
    </div>
  );
}

function CityRow({ city }: { city: SizeCity }) {
  return (
    <li className={`${CARD} px-3 py-3 sm:px-4`}>
      <div className="flex items-start gap-3">
        <span className="w-9 shrink-0 pt-0.5 text-center font-mono-data text-sm font-bold text-[#4338CA]">
          {city.rank}
          {city.tied && <span className="block text-[10px] font-normal leading-tight text-[var(--text-tertiary)]">ex æquo</span>}
        </span>
        <div className="min-w-0 flex-1">
          <Link href={`/villes/${city.slug}`} className="font-semibold text-[var(--text-primary)] hover:text-[#4338CA] hover:underline">
            {city.name}
          </Link>
          <p className="text-xs text-[var(--text-tertiary)]">
            {city.region} · {inhabitants(city)}
            {city.rentT2 != null && <> · T2 estimé ≈&nbsp;{formatNumber(city.rentT2)}&nbsp;€</>}
          </p>
          <p className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
            {city.best.map((a) => (
              <span key={a.key} className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800 ring-1 ring-emerald-200">
                + {a.label} {fr1(a.score)}
              </span>
            ))}
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-800 ring-1 ring-rose-200">
              − {city.worst.label} {fr1(city.worst.score)}
            </span>
          </p>
        </div>
        <span className={`shrink-0 font-mono-data text-xl font-bold ${scoreColor(city.score)}`}>{fr1(city.score)}</span>
      </div>
    </li>
  );
}

function GapList({ title, gaps, empty }: { title: string; gaps: AxisGap[]; empty: string }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
      {gaps.length === 0 ? (
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{empty}</p>
      ) : (
        <ul className="mt-1 space-y-0.5 text-sm text-[var(--text-secondary)]">
          {gaps.map((g) => (
            <li key={g.label}>
              {g.label} : <strong className="text-[var(--text-primary)]">{fr1(g.mine)}</strong> contre {fr1(g.other)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Definition({ slug }: { slug: SizeSlug }) {
  // Communes que l'on range souvent parmi les villes moyennes et que le recensement met en dessous.
  const justUnder = sizeCities("petites-villes").filter((c) => c.slug === "fontainebleau" || c.slug === "saint-die-des-vosges");
  return (
    <section className="band band-lilac py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <SectionTitle emoji="📏" tone="lilac">
          {slug === "villes-moyennes" ? "Qu'est-ce qu'une ville moyenne ?" : "Où commence une grande ville, où finit une petite ?"}
        </SectionTitle>
        <div className="space-y-3 text-[var(--text-secondary)] leading-relaxed">
          <p>
            Le plus souvent, une ville moyenne compte de {formatNumber(SMALL_MAX)} à {formatNumber(LARGE_MIN)} habitants.
            C&apos;est la fourchette que l&apos;Insee a retenue dans son{" "}
            <a href={INSEE_PANORAMA_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
              Panorama des villes moyennes
            </a>{" "}
            (2011). En dessous, on parle de petite ville : le programme national{" "}
            <a href={PVD_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
              Petites villes de demain
            </a>{" "}
            vise les communes de moins de {formatNumber(SMALL_MAX)} habitants. Au-dessus de {formatNumber(LARGE_MIN)}, de
            grande ville.
          </p>
          <p>
            Nous appliquons ces seuils à la <strong>commune</strong>, avec la population du{" "}
            <a href={INSEE_POP_SOURCE_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
              recensement Insee {INSEE_POP_YEAR}
            </a>
            . Une commune de banlieue de {formatNumber(30_000)} habitants est donc comptée comme ville moyenne, même au milieu d&apos;une
            métropole.
          </p>
          {slug === "villes-moyennes" && (
            <p>
              La France compte environ {FRANCE_MID_SIZE_COMMUNES} communes de cette taille ; nous en notons{" "}
              {sizeCities("villes-moyennes").length}, dont {MID_SIZE_IDF.count} en Île-de-France.
              {justUnder.length > 0 && (
                <>
                  {" "}
                  {joinFr(justUnder.map((c) => `${c.name} (${formatNumber(c.population)} habitants)`))}{" "}
                  {justUnder.length > 1 ? "sont" : "est"} sous le seuil :{" "}
                  {justUnder.length > 1 ? "elles figurent" : "elle figure"} dans le{" "}
                  <Link href="/classements/petites-villes" className={LINK}>classement des petites villes</Link>.
                </>
              )}
            </p>
          )}
          {unrankedCities().length > 0 && (
            <p className="text-sm text-[var(--text-tertiary)]">
              Notées sur le site mais hors classement par taille :{" "}
              {joinFr(unrankedCities().map((c) => (UNRANKED_REASON[c.slug] ? `${c.name} (${UNRANKED_REASON[c.slug]})` : c.name)))}.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function SizeRankingPage({ slug }: { slug: SizeSlug }) {
  const def = sizeRankingDef(slug);
  const all = sizeCities(slug);
  const top = sizeTop(slug);
  const lead = sizeLead(slug);
  const budget = budgetPicks(slug);
  const regions = sizeByRegion(slug);
  const faq = sizeFaq(slug);
  const others = SIZE_RANKINGS.filter((d) => d.slug !== slug);
  const values = all.map((c) => c.score);
  // Ordre publié en données structurées seulement si aucune des dix premières n'est ex æquo.
  const tied = hasTieInTop(values, 10);
  const listed = tieSafeHead(all, (c) => c.score, 10);
  const medianCount = SIZE_RANKINGS.map((d) => `${formatNumber(SIZE_MEDIANS[d.slug].count)} ${d.plural}`);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Classements", path: "/classements" },
    { name: `${def.plural[0].toUpperCase()}${def.plural.slice(1)}`, path: `/classements/${slug}` },
  ]);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: SIZE_H1[slug],
    url: `${SITE_URL}/classements/${slug}`,
    numberOfItems: listed.length,
    itemListOrder: tied ? "https://schema.org/ItemListUnordered" : "https://schema.org/ItemListOrderDescending",
    itemListElement: listed.map((c, i) => ({
      "@type": "ListItem",
      ...(tied ? {} : { position: i + 1 }),
      name: c.name,
      url: `${SITE_URL}/villes/${c.slug}`,
    })),
  };

  return (
    <main id="main-content" className="min-h-screen relative">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemList)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd(faq))} />
      <Navbar />

      <section className="relative overflow-hidden bg-aurora pt-20 pb-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <nav aria-label="Fil d'Ariane" className="mb-4 text-xs text-[var(--text-tertiary)]">
            <Link href="/" className="hover:underline">Accueil</Link>
            <span className="mx-1" aria-hidden>›</span>
            <Link href="/classements" className="hover:underline">Classements</Link>
          </nav>
          <div className="flex items-start gap-4">
            <span className="hidden sm:block"><EmojiBadge emoji={def.emoji} tone="indigo" size="lg" /></span>
            <div className="min-w-0">
              <p className="mb-2 inline-flex rounded-full grad-head-0 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
                Édition 2027 · {all.length} villes
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight gradient-text leading-[1.1] pb-1">{SIZE_H1[slug]}</h1>
            </div>
          </div>
          <p className="mt-4 text-lg text-[var(--text-secondary)] leading-relaxed">
            {lead.map((c, i) => (
              <span key={c.slug}>
                {i > 0 ? (i === lead.length - 1 ? " et " : ", ") : ""}
                <Link href={`/villes/${c.slug}`} className="font-semibold text-[var(--accent)] hover:underline">{c.name}</Link>{" "}
                ({fr1(c.score)}/10)
              </span>
            ))}{" "}
            {lead.length > 1 ? "ont les meilleures notes" : "a la meilleure note"} de nos {all.length} {def.plural}{" "}
            {def.range}. Pour chacune : la note, la population, le loyer estimé d&apos;un T2, les deux points forts et le
            point faible.
          </p>
          <nav aria-label="Autres tailles de ville" className="mt-5 flex flex-wrap gap-2">
            {SIZE_RANKINGS.map((d) =>
              d.slug === slug ? (
                <span key={d.slug} aria-current="page" className="rounded-full grad-head-0 px-4 py-2 text-sm font-semibold">
                  {d.emoji} {d.plural}
                </span>
              ) : (
                <Link
                  key={d.slug}
                  href={`/classements/${d.slug}`}
                  className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#4338CA] ring-1 ring-[#C7D2FE] hover:ring-[#4F46E5]"
                >
                  {d.emoji} {d.plural}
                </Link>
              ),
            )}
          </nav>
        </div>
      </section>

      {/* « ville moyenne » est d'abord une question de définition : elle passe avant le classement. */}
      {slug === "villes-moyennes" && <Definition slug={slug} />}

      <section className="band band-indigo py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <SectionTitle emoji="🏆" tone="indigo">
            {top.next ? `Les ${top.rows.length} ${def.plural} les mieux notées` : `Les ${top.rows.length} ${def.plural}, de la mieux à la moins bien notée`}
          </SectionTitle>
          <p className="mb-5 text-sm text-[var(--text-secondary)]">
            Note globale sur 10, 10 = le meilleur ; pour le coût de la vie, 10 = le moins cher. Les villes ex æquo ont le
            même rang : dans un palier, l&apos;ordre alphabétique ne départage rien.
          </p>
          <ol className="list-none space-y-2">
            {top.rows.map((c) => <CityRow key={c.slug} city={c} />)}
          </ol>
          {top.next && (
            <p className="mt-4 text-sm text-[var(--text-secondary)]">
              {top.next.count > 1
                ? `La liste s'arrête ici : les ${top.next.count} villes suivantes sont toutes à ${fr1(top.next.value)}, en publier une partie serait choisir au hasard.`
                : `La ville suivante est à ${fr1(top.next.value)}.`}{" "}
              Les {all.length} {def.plural} sont <a href="#regions" className={LINK}>rangées par région plus bas</a>, avec leur rang.
            </p>
          )}
        </div>
      </section>

      <section className="band band-pink py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <SectionTitle emoji="⚖️" tone="pink">Ce qu&apos;on gagne et ce qu&apos;on perd</SectionTitle>
          <p className="mb-5 text-sm text-[var(--text-secondary)]">
            Notes médianes de {joinFr(medianCount)}, en métropole hors Île-de-France. Les communes franciliennes pèsent{" "}
            {MID_SIZE_IDF.pct} % de nos villes moyennes, avec un T2 estimé à {formatNumber(MID_SIZE_IDF.rentT2)} € en
            médiane contre {formatNumber(SIZE_MEDIANS["villes-moyennes"].rentT2)} € pour les autres : les inclure
            fausserait la comparaison. Un écart de moins de 0,3 point n&apos;est pas compté.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {others.map((o, i) => {
              const { gains, losses } = sizeGaps(slug, o.slug);
              return (
                <div key={o.slug} className={`${CARD} overflow-hidden`}>
                  <h3 className={`grad-head-${i + 1} px-4 py-2 text-sm font-bold`}>Face aux {o.plural}</h3>
                  <div className="grid gap-3 p-4">
                    <GapList title="On gagne" gaps={gains} empty="Rien de net sur les 8 axes." />
                    <GapList title="On perd" gaps={losses} empty="Rien de net sur les 8 axes." />
                    <p className="text-sm text-[var(--text-secondary)]">
                      Loyer T2 estimé : <strong className="text-[var(--text-primary)]">{formatNumber(SIZE_MEDIANS[slug].rentT2)} €</strong>{" "}
                      contre {formatNumber(SIZE_MEDIANS[o.slug].rentT2)} €.
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className={`${CARD} mt-4 overflow-hidden`}>
            <table className="w-full text-sm">
              <caption className="sr-only">Notes médianes par taille de ville, en métropole hors Île-de-France</caption>
              <thead className="bg-[#EEF2FF] text-xs text-[#3730A3]">
                <tr>
                  <th scope="col" className="px-2 py-2 text-left sm:px-4">Médiane</th>
                  {SIZE_RANKINGS.map((d) => (
                    <th key={d.slug} scope="col" className={`px-2 py-2 text-right sm:px-4 ${d.slug === slug ? "bg-[#C7D2FE]" : ""}`}>
                      {d.plural.replace("villes", "").trim()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[{ key: "global" as const, label: "note globale" }, ...SIZE_AXES].map((a) => (
                  <tr key={a.key} className="border-t border-[var(--border)]">
                    <th scope="row" className="px-2 py-2 text-left font-medium text-[var(--text-primary)] sm:px-4">{a.label}</th>
                    {SIZE_RANKINGS.map((d) => {
                      const v = a.key === "global" ? SIZE_MEDIANS[d.slug].global : SIZE_MEDIANS[d.slug].axes[a.key];
                      return (
                        <td key={d.slug} className={`px-2 py-2 text-right font-mono-data font-semibold sm:px-4 ${scoreColor(v)} ${d.slug === slug ? "bg-[#EEF2FF]" : ""}`}>
                          {fr1(v)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="border-t border-[var(--border)]">
                  <th scope="row" className="px-2 py-2 text-left font-medium text-[var(--text-primary)] sm:px-4">T2 estimé</th>
                  {SIZE_RANKINGS.map((d) => (
                    <td key={d.slug} className={`px-2 py-2 text-right font-mono-data text-[var(--text-primary)] sm:px-4 ${d.slug === slug ? "bg-[#EEF2FF]" : ""}`}>
                      {formatNumber(SIZE_MEDIANS[d.slug].rentT2)} €
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {budget.rows.length > 0 && (
        <section className="band band-sky py-12">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <SectionTitle emoji="💶" tone="sky">Bien notées et moins chères</SectionTitle>
            <p className="mb-5 text-sm text-[var(--text-secondary)]">
              Les loyers T2 estimés les plus bas parmi les {def.plural} notées {fr1(def.budgetMinScore)} ou plus. Ce sont nos
              estimations moyennes par ville, pas des annonces.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {budget.rows.map((c) => (
                <li key={c.slug} className={`${CARD} flex items-baseline justify-between gap-3 px-4 py-3`}>
                  <span className="min-w-0">
                    <Link href={`/villes/${c.slug}`} className="font-semibold text-[var(--text-primary)] hover:text-[#4338CA] hover:underline">{c.name}</Link>
                    <span className="block text-xs text-[var(--text-tertiary)]">
                      note <span className={`font-semibold ${scoreColor(c.score)}`}>{fr1(c.score)}</span>, point faible : {c.worst.label} {fr1(c.worst.score)}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono-data font-bold text-[#4338CA]">≈&nbsp;{formatNumber(c.rentT2!)}&nbsp;€</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-[var(--text-secondary)]">
              {budget.next && (
                <>
                  {budget.next.count > 1 ? `${budget.next.count} autres villes suivent` : "Une autre ville suit"} à{" "}
                  {formatNumber(budget.next.value)} €.{" "}
                </>
              )}
              Sans condition de note, voir les{" "}
              <Link href="/classements/villes-moins-cheres" className={LINK}>villes les moins chères de France</Link>.
            </p>
          </div>
        </section>
      )}

      <section id="regions" className="band band-aqua scroll-mt-24 py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <SectionTitle emoji="🗺️" tone="aqua">Les {all.length} {def.plural} par région</SectionTitle>
          <p className="mb-5 text-sm text-[var(--text-secondary)]">
            La mieux notée de chaque région, puis toutes les autres avec leur rang parmi les {def.plural}.
          </p>
          <div className="space-y-2">
            {regions.map((r) => (
              <details key={r.region} className={CARD}>
                <summary className="cursor-pointer px-4 py-3 text-sm">
                  <span className="font-semibold text-[var(--text-primary)]">{r.region}</span>{" "}
                  <span className="text-[var(--text-secondary)]">
                    · {r.cities.length} {r.cities.length > 1 ? "villes" : "ville"} ·{" "}
                    {r.leaders.length > 3
                      ? `${r.leaders.length} ex æquo à ${fr1(r.leaders[0].score)}`
                      : `${joinFr(r.leaders.map((c) => c.name))} (${fr1(r.leaders[0].score)})`}
                  </span>
                </summary>
                <ul className="columns-1 gap-x-6 px-4 pb-4 text-sm text-[var(--text-tertiary)] sm:columns-2 [&_a]:inline-block [&_a]:py-1 [&_a]:text-[var(--text-primary)] [&_a:hover]:text-[#4338CA]">
                  {r.cities.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/villes/${c.slug}`}>{c.name}</Link> {fr1(c.score)} · {ordinal(c.rank)}
                      {c.tied ? " ex æquo" : ""} · {inhabitants(c)}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>
      </section>

      {slug !== "villes-moyennes" && <Definition slug={slug} />}

      <section className="band band-white py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <SectionTitle emoji="❓" tone="indigo">Questions fréquentes</SectionTitle>
          <div className="space-y-5">
            {faq.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold text-[var(--text-primary)]">{f.q}</h3>
                <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-[var(--text-tertiary)]">
            La note agrège 8 axes et retranche une pénalité sur le plus faible : le calcul est sur la{" "}
            <Link href="/methode" className={LINK}>page méthode</Link>. Elle porte sur la commune, pas sur son
            agglomération, et l&apos;emploi local n&apos;y entre pas.
          </p>

          <h2 className="mt-10 text-xl font-bold text-[var(--text-primary)]">Pour aller plus loin</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {[...RELATED[slug], ...RELATED_ALL].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block h-full rounded-2xl bg-[var(--bg-canvas)] px-4 py-3 ring-1 ring-[var(--accent)]/15 hover:ring-[var(--accent)]/50">
                  <span className="block font-semibold text-[var(--accent)]">{l.label}</span>
                  <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">{l.text}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <FeedbackWidget />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
