import { CITIES_SEED } from "@/data/cities-seed";
import { cityPropertyPrices, PRICE_YEARS } from "@/lib/property-prices";
import type { Article, SeedCity } from "@/lib/articles/types";
import type { CityScore } from "@/lib/types";
import { andList, cityCell, euro, inRegion, note, pct, points, quantile } from "@/lib/articles/format";

type Axis = Exclude<keyof CityScore, "global">;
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
const AXES = Object.keys(AXIS_THE) as Axis[];
const mean = (list: number[]) => list.reduce((s, v) => s + v, 0) / (list.length || 1);

type Row = { c: SeedCity; m2: number; score: number };

export function villesSurcotees2027(): Article {
  const total = CITIES_SEED.length;
  const rows: Row[] = CITIES_SEED.flatMap((c) => {
    const m2 = cityPropertyPrices(c.slug)?.apartment?.medianM2;
    return m2 ? [{ c, m2, score: c.scores.global }] : [];
  });
  const n = rows.length;
  const prices = rows.map((r) => r.m2);
  const scores = rows.map((r) => r.score);
  const priceQ3 = quantile(prices, 0.75);
  const priceMed = quantile(prices, 0.5);
  const scoreMed = quantile(scores, 0.5);
  const scoreQ3 = quantile(scores, 0.75);

  // Surcotée : dans le quart le plus cher, avec une note sous la médiane.
  const over = rows
    .filter((r) => r.m2 >= priceQ3 && r.score < scoreMed)
    .sort((a, b) => b.m2 - a.m2 || a.c.name.localeCompare(b.c.name, "fr"));
  // Bonne affaire : prix sous la médiane, note dans le quart le mieux noté.
  const under = rows
    .filter((r) => r.m2 <= priceMed && r.score >= scoreQ3)
    .sort((a, b) => a.m2 - b.m2 || a.c.name.localeCompare(b.c.name, "fr"));

  const dear = rows.filter((r) => r.m2 >= priceQ3);
  const dearGood = dear.filter((r) => r.score >= scoreQ3).sort((a, b) => b.score - a.score || b.m2 - a.m2);
  const overRegions = new Map<string, number>();
  for (const r of over) if (r.c.region) overRegions.set(r.c.region, (overRegions.get(r.c.region) ?? 0) + 1);
  const topRegions = [...overRegions.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
  const topRegion = topRegions[0];
  const paris = rows.find((r) => r.c.slug === "paris");
  const sameScoreCheaper = paris ? rows.filter((r) => r.score >= paris.score && r.m2 <= paris.m2 / 3) : [];
  const years = `${PRICE_YEARS[0]}-${PRICE_YEARS[PRICE_YEARS.length - 1]}`;
  // Sur quels critères les villes surcotées décrochent, en moyenne, par rapport aux villes comparées.
  const gaps = AXES.map((a) => ({ a, gap: mean(over.map((r) => r.c.scores[a])) - mean(rows.map((r) => r.c.scores[a])) })).sort((x, y) => x.gap - y.gap);
  const losing = gaps.filter((g) => g.gap <= -0.3).slice(0, 3);
  const winning = [...gaps].reverse().filter((g) => g.gap >= 0.3).slice(0, 2);
  const underSmall = under.filter((r) => (r.c.population ?? 0) < 20_000).length;

  return {
    slug: "villes-surcotees-2027",
    kind: "classement",
    emoji: "💸",
    publishedAt: "2027-01-06T12:30:00+01:00",
    title: `Villes surcotées en 2027 : ${over.length} villes où la qualité de vie ne suit pas le prix`,
    metaTitle: `Villes surcotées 2027 : ${over.length} villes trop chères`,
    description: `Prix au m² dans le quart le plus cher, note de qualité de vie sous la médiane : ${over.length} villes sur ${n} cochent les deux cases. La liste, et ${under.length} bonnes affaires.`,
    figure: { value: `${over.length}`, label: "villes chères et notées sous la médiane" },
    lead: `Un prix élevé devrait acheter une ville où l'on vit bien. Ce n'est pas toujours le cas. Nous avons croisé le prix de vente réel des appartements et notre note de qualité de vie dans ${n} villes : ${over.length} sont dans le quart le plus cher tout en étant notées sous la médiane. À l'inverse, ${under.length} villes sont dans la moitié la moins chère avec une note du meilleur quart.`,
    blocks: [
      {
        type: "stats",
        items: [
          { value: `${over.length}`, label: `villes surcotées sur ${n}` },
          { value: euro(priceQ3), label: "le m² à partir duquel une ville entre dans le quart le plus cher" },
          { value: `${under.length}`, label: "bonnes affaires : prix bas, note haute" },
        ],
      },
      { type: "h2", id: "definition", text: "Ce que nous appelons une ville surcotée" },
      {
        type: "p",
        text: `Deux conditions, toutes deux mesurées. Un : le prix médian des appartements vendus en ${years} est d'au moins ${euro(priceQ3)} le m², ce qui place la ville dans le quart le plus cher. Deux : sa note globale 2027 est inférieure à ${note(scoreMed)}, la médiane des ${n} villes comparées. « Surcotée » ne veut pas dire qu'on y vit mal. Cela veut dire que, sur nos huit critères, le prix demandé n'achète pas plus que la moyenne.`,
      },
      {
        type: "p",
        text: `Sur les ${dear.length} villes du quart le plus cher, ${over.length} sont dans ce cas. ${topRegion ? `${topRegion[1]} sont ${inRegion(topRegion[0])}${topRegions[1] ? `, ${andList(topRegions.slice(1, 3).map(([r, c]) => `${c} ${inRegion(r)}`))}` : ""}.` : ""} ${losing.length > 0 ? `En moyenne, ces ${over.length} villes sont en dessous des autres pour ${andList(losing.map((g) => `${AXIS_THE[g.a]} (${points(g.gap)} de moins)`))}.` : ""}${winning.length > 0 ? ` Elles sont au-dessus pour ${andList(winning.map((g) => `${AXIS_THE[g.a]} (${points(g.gap)} de plus)`))} : on y paie l'adresse et ce qui va avec.` : ""}`,
      },
      {
        type: "table",
        caption: `Les vingt villes surcotées les plus chères (appartements, ventes ${years})`,
        head: ["Ville", "Région", "Prix médian au m²", "Note 2027"],
        right: [2, 3],
        rows: over.slice(0, 20).map((r) => [cityCell(r.c), r.c.region ?? "", euro(r.m2), note(r.score)]),
        note: `${over.length} villes au total. Classées par prix, pas par note.`,
      },
      ...(paris
        ? [
            {
              type: "p" as const,
              text: `La plus chère de la liste est **Paris** : ${euro(paris.m2)} le m² pour une note de ${note(paris.score)}. ${sameScoreCheaper.length} villes du site ont une note au moins égale pour un prix au m² au moins trois fois plus bas.`,
            },
          ]
        : []),
      { type: "h2", id: "cheres-et-bien-notees", text: "Chères, mais elles le valent" },
      {
        type: "p",
        text: `Cher ne veut pas dire surcoté. ${dearGood.length} villes du quart le plus cher ont aussi une note du meilleur quart (${note(scoreQ3)} ou plus) : ${andList(dearGood.slice(0, 6).map((r) => `${r.c.name} (${note(r.score)})`))}${dearGood.length > 6 ? ", entre autres" : ""}. On y paie cher, et on en a pour son argent.`,
      },
      { type: "h2", id: "bonnes-affaires", text: "Les bonnes affaires : prix bas, note haute" },
      {
        type: "p",
        text: `À l'autre bout, ${under.length} villes ont un prix médian sous ${euro(priceMed)} le m² et une note d'au moins ${note(scoreQ3)}. ${underSmall} sur ${under.length} ont moins de 20 000 habitants. Un prix bas a souvent une raison, l'emploi ou l'éloignement : regardez la fiche de la ville avant de signer.`,
      },
      {
        type: "table",
        caption: "Les quinze bonnes affaires les moins chères",
        head: ["Ville", "Région", "Prix médian au m²", "Note 2027"],
        right: [2, 3],
        rows: under.slice(0, 15).map((r) => [cityCell(r.c), r.c.region ?? "", euro(r.m2), note(r.score)]),
      },
      {
        type: "callout",
        title: "Les limites de l'exercice",
        text: `${total - n} villes du site n'ont pas de prix publiable et sortent du calcul : l'Alsace et la Moselle, dont les ventes relèvent du livre foncier, et les villes où trop peu d'appartements ont été vendus. Le prix est une médiane sur toute la commune, pas celui d'un quartier. Et une note sur huit critères ne mesure pas ce qui fait qu'on aime une ville.`,
      },
    ],
    question: "Votre ville est dans la liste ? Dites-nous si le prix est mérité, et ce que notre note ne voit pas.",
    method: [
      `Prix : médiane du prix au m² des appartements réellement vendus en ${years}, d'après les Demandes de valeurs foncières (DVF) de la DGFiP. ${n} villes ont assez de ventes pour publier un prix.`,
      `Note : note globale 2027 du site, sur huit critères. Médiane des ${n} villes : ${note(scoreMed)}. Seuil du meilleur quart : ${note(scoreQ3)}.`,
      `Surcotée : prix dans le quart le plus cher (${euro(priceQ3)} le m² ou plus) et note sous la médiane. Bonne affaire : prix sous la médiane (${euro(priceMed)}) et note dans le meilleur quart.`,
      `Les seuils sont des quartiles, recalculés à chaque mise à jour des prix et des notes : la liste peut bouger d'une publication à l'autre. Aujourd'hui, ${pct((over.length / n) * 100)} des villes comparées sont dans la liste.`,
    ],
    sources: [
      { label: "DGFiP, Demandes de valeurs foncières (DVF géolocalisé, Etalab)", href: "https://files.data.gouv.fr/geo-dvf/latest/csv/" },
      { label: "Notre méthode de notation", href: "/methode" },
    ],
    related: [
      { label: "Le classement des villes sous-cotées", href: "/classements/villes-sous-cotees" },
      { label: "Le meilleur rapport qualité-prix", href: "/classements/meilleur-rapport-qualite-prix" },
      { label: "Simuler un achat dans une ville", href: "/simulateur-achat" },
    ],
  };
}
