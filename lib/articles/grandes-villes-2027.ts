import { CITIES_SEED } from "@/data/cities-seed";
import type { Article, SeedCity } from "@/lib/articles/types";
import type { CityScore } from "@/lib/types";
import { andList, cityCell, dec, int, note, ordinal, points, rankOf } from "@/lib/articles/format";

type Axis = Exclude<keyof CityScore, "global">;

const AXIS_LABEL: Record<Axis, string> = {
  life: "cadre de vie",
  transport: "transports",
  nature: "nature",
  cost: "coût de la vie",
  safety: "sécurité",
  culture: "culture",
  remoteWork: "télétravail",
  schools: "écoles",
};
const AXES = Object.keys(AXIS_LABEL) as Axis[];

/** Le même critère avec son article, pour une phrase : « pour la sécurité ». */
const AXIS_THE: Record<Axis, string> = {
  life: "le cadre de vie",
  transport: "les transports",
  nature: "la nature",
  cost: "le coût de la vie",
  safety: "la sécurité",
  culture: "la culture",
  remoteWork: "le télétravail",
  schools: "les écoles",
};

const byWeakest = (c: SeedCity) => [...AXES].sort((a, b) => c.scores[a] - c.scores[b]);
const byStrongest = (c: SeedCity) => [...AXES].sort((a, b) => c.scores[b] - c.scores[a]);
/** « sécurité 5,3/10 », pour une cellule de tableau. */
const weakest = (c: SeedCity, n: number) => byWeakest(c).slice(0, n).map((a) => `${AXIS_LABEL[a]} ${note(c.scores[a])}`);
/** « les transports (9,0/10), la culture (9,0/10) et le télétravail (9,0/10) ». */
const strongPhrase = (c: SeedCity, n: number) => andList(byStrongest(c).slice(0, n).map((a) => `${AXIS_THE[a]} (${note(c.scores[a])})`));
/** « 2,2/10 pour le coût de la vie, 2,3/10 pour la nature et 3,9/10 pour la sécurité ». */
const weakPhrase = (c: SeedCity, n: number) => andList(byWeakest(c).slice(0, n).map((a) => `${note(c.scores[a])} pour ${AXIS_THE[a]}`));

export function grandesVilles2027(): Article {
  const all = CITIES_SEED.map((c) => c.scores.global);
  const total = CITIES_SEED.length;
  const rank = (c: SeedCity) => rankOf(c.scores.global, all);
  const mean = all.reduce((s, v) => s + v, 0) / total;

  const big = CITIES_SEED.filter((c) => (c.population ?? 0) >= 100_000).sort((a, b) => (b.population ?? 0) - (a.population ?? 0));
  const bigByScore = [...big].sort((a, b) => b.scores.global - a.scores.global || a.name.localeCompare(b.name, "fr"));
  const inTop100 = bigByScore.filter((c) => rank(c) <= 100);
  const bottomHalf = big.filter((c) => rank(c) > total / 2);
  const bigMean = big.reduce((s, c) => s + c.scores.global, 0) / big.length;

  const paris = CITIES_SEED.find((c) => c.slug === "paris")!;
  const marseille = CITIES_SEED.find((c) => c.slug === "marseille")!;
  const best = bigByScore[0];
  const podium = bigByScore.slice(0, 5);
  const last = [...bigByScore].reverse().slice(0, 5);
  const first = [...CITIES_SEED].sort((a, b) => b.scores.global - a.scores.global)[0];

  const bigAxisGap = AXES.map((a) => ({
    a,
    gap: big.reduce((s, c) => s + c.scores[a], 0) / big.length - CITIES_SEED.reduce((s, c) => s + c.scores[a], 0) / total,
  })).sort((x, y) => x.gap - y.gap);
  const worstAxis = bigAxisGap[0];
  const bestAxis = bigAxisGap[bigAxisGap.length - 1];

  return {
    slug: "classement-grandes-villes-2027",
    kind: "classement",
    emoji: "🏙️",
    publishedAt: "2027-01-04T12:30:00+01:00",
    title: `Paris ${ordinal(rank(paris))}, Marseille ${ordinal(rank(marseille))} : le classement 2027 des grandes villes`,
    metaTitle: `Grandes villes 2027 : Paris ${ordinal(rank(paris))}, Marseille ${ordinal(rank(marseille))}`,
    description: `${rank(paris) - 1} villes font mieux que Paris. ${best.name} est la première grande ville (${ordinal(rank(best))}). Le classement 2027 des ${big.length} villes de plus de 100 000 habitants.`,
    figure: { value: ordinal(rank(paris)), label: `la place de Paris sur ${total} villes` },
    lead: `Notre classement 2027 note ${total} villes sur huit critères. Paris y est ${ordinal(rank(paris))} avec ${note(paris.scores.global)}, Marseille ${ordinal(rank(marseille))} avec ${note(marseille.scores.global)}. Les grandes villes ne sont pourtant pas condamnées au fond du tableau : ${best.name} est ${ordinal(rank(best))}, et ${inTop100.length} des ${big.length} villes de plus de 100 000 habitants entrent dans les cent premières.`,
    blocks: [
      {
        type: "stats",
        items: [
          { value: `${int(rank(paris) - 1)}`, label: "villes mieux notées que Paris" },
          { value: ordinal(rank(best)), label: `${best.name}, première des grandes villes` },
          { value: `${bottomHalf.length} sur ${big.length}`, label: "grandes villes dans la seconde moitié du classement" },
        ],
      },
      { type: "h2", id: "paris-marseille", text: "Paris et Marseille, plombées par leurs points faibles" },
      {
        type: "p",
        text: `Notre note globale n'est pas une simple moyenne : une ville très faible sur un critère perd des points, parce qu'on ne vit pas dans une moyenne. C'est ce qui arrive aux deux plus grandes villes du pays. **Paris** est au sommet pour ${strongPhrase(paris, 3)}, mais tombe à ${weakPhrase(paris, 3)}. **Marseille** a pour elle ${strongPhrase(marseille, 2)}, mais tombe à ${weakPhrase(marseille, 2)}.`,
      },
      {
        type: "p",
        text: `Résultat : ${int(rank(paris) - 1)} villes font mieux que la capitale, et la première du classement est ${first.name}, ${int(first.population ?? 0)} habitants, ${note(first.scores.global)}. On peut trouver le barème sévère. Il est public, et il est le même pour tout le monde.`,
      },
      { type: "h2", id: "celles-qui-s-en-sortent", text: "Les grandes villes qui s'en sortent" },
      {
        type: "p",
        text: `Les ${big.length} villes de plus de 100 000 habitants ont une note moyenne de ${dec(bigMean)}, contre ${dec(mean)} pour l'ensemble des ${total} villes. En moyenne, elles gagnent le plus de points sur le critère ${AXIS_LABEL[bestAxis.a]} (${points(bestAxis.gap)} au-dessus de l'ensemble) et en perdent le plus sur le critère ${AXIS_LABEL[worstAxis.a]} (${points(worstAxis.gap)} en dessous). Les cinq mieux classées : ${andList(podium.map((c) => `${c.name} (${ordinal(rank(c))})`))}.`,
      },
      {
        type: "table",
        caption: `Les ${big.length} villes de plus de 100 000 habitants, de la mieux à la moins bien notée`,
        head: ["Ville", "Note 2027", `Rang sur ${total}`, "Point faible"],
        right: [1, 2],
        rows: bigByScore.map((c) => [cityCell(c), note(c.scores.global), ordinal(rank(c)), weakest(c, 1)[0]]),
        note: "Deux villes à la même note ont le même rang. À note égale, l'ordre des lignes est alphabétique.",
      },
      { type: "h2", id: "fond-du-tableau", text: "Le fond du tableau" },
      {
        type: "p",
        text: `À l'autre bout, ${andList(last.map((c) => `${c.name} (${note(c.scores.global)})`))} ferment la marche des grandes villes. Le critère qui leur coûte le plus cher se lit dans la dernière colonne du tableau. Une note basse ne dit pas qu'on y vit mal partout : elle dit que sur au moins un critère, la ville est loin derrière les autres. Une commune se note en entier, alors qu'on habite un quartier.`,
      },
      {
        type: "callout",
        title: "Pas d'accord avec la note de votre ville ?",
        text: "C'est fait pour ça. Chaque fiche ville détaille les huit critères et leurs sources, et la méthode est publique. Si un chiffre vous semble faux, signalez-le : nous corrigeons, et nous le disons.",
      },
    ],
    question: "Votre grande ville mérite-t-elle sa place ? Dites-nous laquelle est sous-notée, et pourquoi.",
    method: [
      `Note globale 2027 de chacune des ${total} villes du site : huit critères (cadre de vie, transports, nature, coût de la vie, sécurité, culture, télétravail, écoles), avec une pénalité quand un critère est très bas.`,
      "Grande ville : commune de plus de 100 000 habitants (population municipale, Insee). Les communes sont notées une par une, pas les agglomérations.",
      "Rang de compétition : nombre de villes strictement mieux notées, plus un. Les notes ont une décimale, donc les ex æquo sont fréquents.",
      "Les chiffres de cette page sont recalculés à chaque mise à jour des notes.",
    ],
    sources: [
      { label: "Notre méthode de notation et ses sources", href: "/methode" },
      { label: "Le classement complet des villes", href: "/classements" },
    ],
    related: [
      { label: "Le classement des grandes villes, critère par critère", href: "/classements/grandes-villes" },
      { label: "Paris ou Marseille : la comparaison complète", href: "/comparer/paris-vs-marseille" },
      { label: "Les villes moyennes les mieux notées", href: "/classements/villes-moyennes" },
    ],
  };
}
