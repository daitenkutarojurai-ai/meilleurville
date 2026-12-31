/**
 * Classements par taille de ville (2026-12-29) : une seule source pour
 * `/classements/grandes-villes`, `/classements/villes-moyennes` et
 * `/classements/petites-villes`, rendues par `components/SizeRankingPage.tsx`.
 *
 * **Taille** : population municipale Insee 2022 (`lib/city-population.ts`), jamais le champ
 * `population` du seed, saisi à la main (aligné sur le recensement le 2026-12-29, HQ-125).
 * Une ville sans mesure Insee sort des trois classements, elle n'est pas devinée.
 *
 * **Seuils** : 20 000 et 100 000 habitants. L'Insee (« Panorama des villes moyennes », 2011) retient
 * les aires centrées sur des villes de 20 000 à 100 000 habitants ; le programme national « Petites
 * villes de demain » vise les communes de moins de 20 000 habitants.
 *
 * **Note** : `scores.global` rendu (10 = le meilleur, sur tous les axes ; coût : 10 = le moins cher).
 * Les ex æquo partagent leur rang et un palier n'est jamais coupé (CLAUDE.md § Conventions).
 *
 * Module serveur : il tire le seed, les loyers et le recensement. Ne pas l'importer côté client.
 */
import type { Metadata } from "next";
import { CITIES_SEED } from "@/data/cities-seed";
import { getHousing } from "@/data/housing";
import { cityPopulation, INSEE_POP_YEAR } from "@/lib/city-population";
import { AXIS_LABEL } from "@/lib/palmares-departements";
import { clampMeta } from "@/lib/brand";
import { socialMeta } from "@/lib/social-meta";
import { fr1, joinFr, tieSafeHead } from "@/lib/serp-lead";
import { competitionRanks } from "@/lib/tie-rank";

export type SizeSlug = "grandes-villes" | "villes-moyennes" | "petites-villes";
export type SizeAxis = keyof typeof AXIS_LABEL;

export const SMALL_MAX = 20_000;
export const LARGE_MIN = 100_000;

/** Communes françaises de 20 000 à 100 000 habitants : 450 au relevé du 2026-12-29 (geo.api.gouv.fr). */
export const FRANCE_MID_SIZE_COMMUNES = 450;

const nf = (n: number) => n.toLocaleString("fr-FR");
const tenth = (n: number) => Math.round(n * 10);
const AXES = Object.keys(AXIS_LABEL) as SizeAxis[];

export interface SizeRankingDef {
  slug: SizeSlug;
  /** « petites villes » */
  plural: string;
  /** « petite ville » */
  singular: string;
  /** « de moins de 20 000 habitants » */
  range: string;
  emoji: string;
  /** Note plancher de la sélection « bien notées et moins chères ». */
  budgetMinScore: number;
}

export const SIZE_RANKINGS: readonly SizeRankingDef[] = [
  {
    slug: "grandes-villes",
    plural: "grandes villes",
    singular: "grande ville",
    range: `de ${nf(LARGE_MIN)} habitants et plus`,
    emoji: "🏙️",
    budgetMinScore: 6,
  },
  {
    slug: "villes-moyennes",
    plural: "villes moyennes",
    singular: "ville moyenne",
    range: `de ${nf(SMALL_MAX)} à ${nf(LARGE_MIN)} habitants`,
    emoji: "🏘️",
    budgetMinScore: 6.5,
  },
  {
    slug: "petites-villes",
    plural: "petites villes",
    singular: "petite ville",
    range: `de moins de ${nf(SMALL_MAX)} habitants`,
    emoji: "🏡",
    budgetMinScore: 7,
  },
];

export function sizeRankingDef(slug: SizeSlug): SizeRankingDef {
  return SIZE_RANKINGS.find((d) => d.slug === slug)!;
}

export interface AxisScore {
  key: SizeAxis;
  label: string;
  score: number;
}

export interface SizeCity {
  slug: string;
  name: string;
  region: string;
  population: number;
  score: number;
  /** Rang dans sa taille, ex æquo partagés (1, 2, 2, 4). */
  rank: number;
  tied: boolean;
  scores: Record<SizeAxis, number>;
  best: [AxisScore, AxisScore];
  worst: AxisScore;
  rentT2: number | null;
}

function sizeOf(population: number): SizeSlug {
  if (population < SMALL_MAX) return "petites-villes";
  return population < LARGE_MIN ? "villes-moyennes" : "grandes-villes";
}

function build(): { bySize: Record<SizeSlug, SizeCity[]>; unranked: { slug: string; name: string }[] } {
  const bySize: Record<SizeSlug, SizeCity[]> = { "grandes-villes": [], "villes-moyennes": [], "petites-villes": [] };
  const unranked: { slug: string; name: string }[] = [];
  for (const c of CITIES_SEED) {
    const pop = cityPopulation(c.slug);
    if (!pop) {
      unranked.push({ slug: c.slug, name: c.name });
      continue;
    }
    // Même ordre de départ que « En bref » sur la fiche ville : à égalité, les deux pages citent le même axe.
    const axes = (Object.keys(c.scores) as (SizeAxis | "global")[])
      .filter((k): k is SizeAxis => k !== "global")
      .map((key) => ({ key, label: AXIS_LABEL[key], score: c.scores[key] }))
      .sort((a, b) => b.score - a.score);
    bySize[sizeOf(pop.pop2022)].push({
      slug: c.slug,
      name: c.name,
      region: c.region,
      population: pop.pop2022,
      score: c.scores.global,
      rank: 0,
      tied: false,
      scores: Object.fromEntries(AXES.map((k) => [k, c.scores[k]])) as Record<SizeAxis, number>,
      best: [axes[0], axes[1]],
      worst: axes[axes.length - 1],
      rentT2: getHousing(c.slug)?.avgRentT2 ?? null,
    });
  }
  for (const list of Object.values(bySize)) {
    // Dans un palier, l'ordre alphabétique est un ordre stable, pas un départage.
    list.sort((a, b) => tenth(b.score) - tenth(a.score) || a.name.localeCompare(b.name, "fr"));
    const ranks = competitionRanks(list.map((c) => tenth(c.score)));
    list.forEach((c, i) => {
      c.rank = ranks[i];
      c.tied = ranks[i - 1] === ranks[i] || ranks[i + 1] === ranks[i];
    });
  }
  return { bySize, unranked };
}

const { bySize: BY_SIZE, unranked: UNRANKED } = build();

export const sizeCities = (slug: SizeSlug): readonly SizeCity[] => BY_SIZE[slug];
/** Villes notées mais sans population Insee : hors des trois classements. */
export const unrankedCities = (): readonly { slug: string; name: string }[] => UNRANKED;

export interface TieSafeList {
  rows: SizeCity[];
  /** Palier qui aurait débordé : combien de villes, à quelle valeur. `null` si rien ne suit. */
  next: { count: number; value: number } | null;
}

function tieSafeList(sorted: readonly SizeCity[], value: (c: SizeCity) => number, max: number): TieSafeList {
  const rows = tieSafeHead(sorted, value, max);
  if (rows.length === sorted.length) return { rows, next: null };
  const v = value(sorted[rows.length]);
  return { rows, next: { count: sorted.filter((c) => value(c) === v).length, value: v } };
}

/** Les villes affichées en tête de page : 50 au plus, sans couper un palier. */
export function sizeTop(slug: SizeSlug, max = 50): TieSafeList {
  return tieSafeList(BY_SIZE[slug], (c) => c.score, max);
}

/** Parmi les villes au-dessus de la note plancher, les loyers T2 estimés les plus bas. */
export function budgetPicks(slug: SizeSlug, max = 10): TieSafeList {
  const min = sizeRankingDef(slug).budgetMinScore;
  const pool = BY_SIZE[slug]
    .filter((c) => c.score >= min && c.rentT2 != null)
    .sort((a, b) => a.rentT2! - b.rentT2! || a.rank - b.rank || a.name.localeCompare(b.name, "fr"));
  return tieSafeList(pool, (c) => c.rentT2!, max);
}

/** Toutes les villes d'une taille, région par région, avec la ou les mieux notées de chaque région. */
export function sizeByRegion(slug: SizeSlug): { region: string; cities: SizeCity[]; leaders: SizeCity[] }[] {
  const map = new Map<string, SizeCity[]>();
  for (const c of BY_SIZE[slug]) map.set(c.region, [...(map.get(c.region) ?? []), c]);
  return [...map]
    .map(([region, cities]) => ({ region, cities, leaders: cities.filter((c) => c.score === cities[0].score) }))
    .sort((a, b) => a.region.localeCompare(b.region, "fr"));
}

// --- Comparaison des tailles -------------------------------------------------

const IDF = "Île-de-France";
const OVERSEAS = new Set(["Guadeloupe", "Martinique", "Guyane", "La Réunion", "Mayotte"]);

/** Médiane ; à une décimale pour une note, calculée en dixièmes pour ne pas hériter du flottant. */
function median(values: readonly number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
const medianScore = (values: readonly number[]) => Math.round(median(values.map(tenth))) / 10;
const medianRent = (list: readonly SizeCity[]) =>
  Math.round(median(list.flatMap((c) => (c.rentT2 == null ? [] : [c.rentT2]))));

export interface SizeMedians {
  count: number;
  global: number;
  axes: Record<SizeAxis, number>;
  rentT2: number;
}

function mediansOf(list: readonly SizeCity[]): SizeMedians {
  return {
    count: list.length,
    global: medianScore(list.map((c) => c.score)),
    axes: Object.fromEntries(AXES.map((k) => [k, medianScore(list.map((c) => c.scores[k]))])) as Record<
      SizeAxis,
      number
    >,
    rentT2: medianRent(list),
  };
}

/**
 * Médianes par taille, en métropole hors Île-de-France — le même périmètre que le guide
 * « Grande ville, ville moyenne ou petite ville », qui publie des moyennes. Sans ce filtre, les
 * communes franciliennes pèsent deux villes moyennes sur cinq.
 */
export const SIZE_MEDIANS: Record<SizeSlug, SizeMedians> = Object.fromEntries(
  SIZE_RANKINGS.map((d) => [
    d.slug,
    mediansOf(BY_SIZE[d.slug].filter((c) => c.region !== IDF && !OVERSEAS.has(c.region))),
  ]),
) as Record<SizeSlug, SizeMedians>;

/** Poids de l'Île-de-France dans les villes moyennes, et ce qu'elle change au loyer. */
export const MID_SIZE_IDF = (() => {
  const all = BY_SIZE["villes-moyennes"];
  const idf = all.filter((c) => c.region === IDF);
  return {
    count: idf.length,
    total: all.length,
    pct: Math.round((idf.length / all.length) * 100),
    rentT2: medianRent(idf),
  };
})();

/** En dessous de 0,3 point entre deux médianes, on ne parle ni de gain ni de perte. */
const CLEAR_GAP = 3;

export interface AxisGap {
  label: string;
  mine: number;
  other: number;
}

/** Axes où `slug` est nettement au-dessus (`gains`) ou au-dessous (`losses`) de `other`. */
export function sizeGaps(slug: SizeSlug, other: SizeSlug): { gains: AxisGap[]; losses: AxisGap[] } {
  const a = SIZE_MEDIANS[slug].axes;
  const b = SIZE_MEDIANS[other].axes;
  const gaps = AXES.map((k) => ({ label: AXIS_LABEL[k], mine: a[k], other: b[k], d: tenth(a[k]) - tenth(b[k]) }));
  const strip = ({ label, mine, other: o }: (typeof gaps)[number]): AxisGap => ({ label, mine, other: o });
  return {
    gains: gaps.filter((g) => g.d >= CLEAR_GAP).sort((x, y) => y.d - x.d).map(strip),
    losses: gaps.filter((g) => g.d <= -CLEAR_GAP).sort((x, y) => x.d - y.d).map(strip),
  };
}

export const SIZE_AXES = AXES.map((key) => ({ key, label: AXIS_LABEL[key] }));

// --- Textes calculés ---------------------------------------------------------

export const ordinal = (n: number) => (n === 1 ? "1re" : `${n}e`);
const scored = (c: SizeCity) => `${c.name} (${fr1(c.score)})`;
const priced = (c: SizeCity) => `${c.name} (T2 estimé à ${nf(c.rentT2!)} €, note ${fr1(c.score)})`;

/** Têtes de classement à énoncer : jusqu'à 4 villes, jamais un palier coupé. */
export const sizeLead = (slug: SizeSlug): SizeCity[] => tieSafeHead(BY_SIZE[slug], (c) => c.score, 4);

const TITLES: Record<SizeSlug, string> = {
  "grandes-villes": "Meilleures grandes villes où vivre : classement 2027",
  "villes-moyennes": `Ville moyenne : définition et classement 2027 de ${BY_SIZE["villes-moyennes"].length} villes`,
  "petites-villes": "Petites villes où il fait bon vivre : classement 2027",
};

export const SIZE_H1: Record<SizeSlug, string> = {
  "grandes-villes": "Les meilleures grandes villes où vivre en 2027",
  "villes-moyennes": "Villes moyennes de France : définition, liste et classement 2027",
  "petites-villes": "Petites villes où il fait bon vivre : le classement 2027",
};

function description(slug: SizeSlug): string {
  const n = BY_SIZE[slug].length;
  const lead = joinFr(sizeLead(slug).map((c) => `${c.name} ${fr1(c.score)}`));
  if (slug === "villes-moyennes")
    return `De ${nf(SMALL_MAX)} à ${nf(LARGE_MIN)} habitants : ${n} villes moyennes notées sur 10. En tête : ${lead}. Loyers et liste par région.`;
  if (slug === "grandes-villes")
    return `${lead} : les ${n} villes de plus de ${nf(LARGE_MIN)} habitants notées sur 10, avec loyer estimé, points forts et point faible.`;
  return `${lead} : ${n} villes de moins de ${nf(SMALL_MAX)} habitants notées sur 10, loyer et points forts compris.`;
}

export function sizeRankingMetadata(slug: SizeSlug): Metadata {
  const title = TITLES[slug];
  const desc = clampMeta(description(slug), 160);
  return {
    title,
    description: desc,
    // Pas de jumelle EN (création de pages EN en pause, HQ-52) : canonical nu, aucun hreflang.
    alternates: { canonical: `/classements/${slug}` },
    // Chacune des trois pages a son `opengraph-image.tsx` : la tête du classement et sa note.
    ...socialMeta({ title, description: desc, path: `/classements/${slug}`, imageFile: true }),
  };
}

export interface SizeFaq {
  q: string;
  a: string;
}

/** Toutes les villes à la valeur extrême d'un critère (`list` non vide). */
function extremes(list: readonly SizeCity[], value: (c: SizeCity) => number, dir: 1 | -1): SizeCity[] {
  const target = list.reduce((m, c) => (dir * value(c) > dir * m ? value(c) : m), value(list[0]));
  return list.filter((c) => value(c) === target);
}

function budgetAnswer(slug: SizeSlug): string {
  const def = sizeRankingDef(slug);
  const { rows } = budgetPicks(slug);
  const head = tieSafeHead(rows, (c) => c.rentT2!, 3);
  const cited = head.length ? head : rows;
  return `Les loyers estimés les plus bas parmi les ${def.plural} notées ${fr1(def.budgetMinScore)} ou plus : ${joinFr(cited.map(priced))}. Ce sont nos estimations moyennes par ville, pas des annonces.`;
}

export function sizeFaq(slug: SizeSlug): SizeFaq[] {
  const list = BY_SIZE[slug];
  const lead = sizeLead(slug);
  const first = extremes(list, (c) => c.score, 1);
  const top = first.length === 1 ? first[0] : null;
  const def = sizeRankingDef(slug);
  const best: SizeFaq = {
    q: `Quelle est la meilleure ${def.singular} où vivre en 2027 ?`,
    a: top
      ? `${top.name}, avec ${fr1(top.score)}/10, est la mieux notée de nos ${list.length} ${def.plural} ${def.range}. Ses points forts : ${top.best.map((x) => `${x.label} (${fr1(x.score)})`).join(" et ")} ; son point faible : ${top.worst.label} (${fr1(top.worst.score)}).${lead.length > 1 ? ` Viennent ensuite ${joinFr(lead.slice(1).map(scored))}.` : ""}`
      : `${joinFr(first.map((c) => c.name))} sont à égalité en tête, avec ${fr1(first[0].score)}/10.`,
  };

  if (slug === "grandes-villes") {
    const safest = extremes(list, (c) => c.scores.safety, 1);
    const cheapest = extremes(list.filter((c) => c.rentT2 != null), (c) => c.rentT2!, -1);
    const big3 = ["paris", "lyon", "marseille"].flatMap((s) => list.find((c) => c.slug === s) ?? []);
    return [
      best,
      {
        q: `Combien de villes françaises dépassent ${nf(LARGE_MIN)} habitants ?`,
        a: `${list.length} communes au recensement Insee ${INSEE_POP_YEAR}, outre-mer compris. Elles sont toutes dans ce classement.`,
      },
      {
        q: "Où se situent Paris, Lyon et Marseille ?",
        a: `${big3.map((c) => `${c.name} est ${ordinal(c.rank)}${c.tied ? " ex æquo" : ""} sur ${list.length} (${fr1(c.score)}/10) : point fort ${c.best[0].label} (${fr1(c.best[0].score)}), point faible ${c.worst.label} (${fr1(c.worst.score)})`).join(". ")}.`,
      },
      {
        q: "Quelle grande ville est la mieux notée en sécurité ?",
        a: `${joinFr(safest.map((c) => c.name))}, avec ${fr1(safest[0].scores.safety)}/10 sur cet axe. La médiane des ${list.length} grandes villes est à ${fr1(medianScore(list.map((c) => c.scores.safety)))}.`,
      },
      {
        q: "Quelle grande ville est la moins chère pour se loger ?",
        a: `${joinFr(cheapest.map(scored))}, avec un T2 que nous estimons à ${nf(cheapest[0].rentT2!)} € par mois. ${budgetAnswer(slug)}`,
      },
    ];
  }

  if (slug === "villes-moyennes") {
    const vsLarge = sizeGaps(slug, "grandes-villes");
    const vsSmall = sizeGaps(slug, "petites-villes");
    const say = (g: AxisGap[]) => joinFr(g.slice(0, 3).map((x) => `${x.label} (${fr1(x.mine)} contre ${fr1(x.other)})`));
    return [
      {
        q: "Qu'est-ce qu'une ville moyenne ?",
        a: `Le plus souvent, une ville de ${nf(SMALL_MAX)} à ${nf(LARGE_MIN)} habitants. C'est la fourchette que l'Insee a retenue dans son Panorama des villes moyennes (2011), mais aucun texte ne fixe la définition.`,
      },
      {
        q: "Combien y a-t-il de villes moyennes en France ?",
        a: `Environ ${FRANCE_MID_SIZE_COMMUNES} communes comptent de ${nf(SMALL_MAX)} à ${nf(LARGE_MIN)} habitants, banlieues comprises. Nous en notons ${list.length}, dont ${MID_SIZE_IDF.count} en Île-de-France.`,
      },
      best,
      { q: "Quelle ville moyenne est bien notée et pas chère ?", a: budgetAnswer(slug) },
      {
        q: "Ville moyenne ou grande ville : que perd-on ?",
        a: `En médiane et hors Île-de-France, ${vsLarge.losses.length ? `ce qu'elle perd surtout : ${say(vsLarge.losses)}` : "elle ne perd rien de net"}. ${vsLarge.gains.length ? `Ce qu'elle gagne : ${say(vsLarge.gains)}.` : "Elle ne gagne rien de net."} Le T2 estimé y est à ${nf(SIZE_MEDIANS[slug].rentT2)} € contre ${nf(SIZE_MEDIANS["grandes-villes"].rentT2)} €.${vsSmall.gains.length ? ` Face à une petite ville, ses avantages : ${say(vsSmall.gains)}.` : ""}`,
      },
    ];
  }

  const connected = list.filter((c) => c.scores.transport >= 7).sort((a, b) => b.scores.transport - a.scores.transport);
  return [
    best,
    {
      q: "Jusqu'à combien d'habitants parle-t-on de petite ville ?",
      a: `Nous plaçons la limite à ${nf(SMALL_MAX)} habitants, comme le programme national Petites villes de demain. Au-dessus, on entre dans les villes moyennes. La plus petite commune classée ici, ${extremes(list, (c) => c.population, -1)[0].name}, compte ${nf(extremes(list, (c) => c.population, -1)[0].population)} habitants.`,
    },
    { q: "Quelle petite ville est bien notée et pas chère ?", a: budgetAnswer(slug) },
    {
      q: "Peut-on vivre sans voiture dans une petite ville ?",
      a: `Rarement. La note médiane en transports est de ${fr1(medianScore(list.map((c) => c.scores.transport)))}/10 et ${connected.length === 0 ? `aucune des ${list.length} petites villes n'atteint 7` : `${connected.length} sur ${list.length} ${connected.length > 1 ? "atteignent" : "atteint"} 7${connected.length <= 6 ? ` : ${joinFr(connected.map((c) => `${c.name} (${fr1(c.scores.transport)})`))}` : ""}`}.`,
    },
    {
      q: "Toutes les petites villes de France sont-elles classées ?",
      a: `Non. La France compte des milliers de communes de cette taille et nous en notons ${list.length}. Une petite ville absente de la liste n'est pas mal notée : elle n'est pas encore suivie.`,
    },
  ];
}
