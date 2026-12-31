import { CITIES_SEED } from "@/data/cities-seed";
import { coastDistanceKm } from "@/lib/city-coast";
import type { Article, SeedCity } from "@/lib/articles/types";
import { andList, cityCell, inRegion, int, km, median } from "@/lib/articles/format";

const isMetro = (c: SeedCity) =>
  c.latitude != null && c.longitude != null && c.latitude > 41 && c.latitude < 52 && c.longitude > -6 && c.longitude < 10;

/** Les paliers de la vidéo : jusqu'où la mer doit avancer. */
const STEPS = [10, 50, 100, 150, 200, 250, 300, 400];

export function plusLoinDeLaMer(): Article {
  const rows = CITIES_SEED.filter(isMetro)
    .flatMap((c) => {
      const d = coastDistanceKm(c.slug);
      return d == null ? [] : [{ c, d }];
    })
    .sort((a, b) => b.d - a.d || a.c.name.localeCompare(b.c.name, "fr"));
  const n = rows.length;
  const first = rows[0];
  const get = (slug: string) => rows.find((r) => r.c.slug === slug);
  const rankOf = (d: number) => rows.filter((r) => r.d > d).length + 1;

  const clermont = get("clermont-ferrand");
  const bourges = get("bourges");
  const paris = get("paris");
  const lyon = get("lyon");
  const strasbourg = get("strasbourg");
  const over300 = rows.filter((r) => r.d >= 300);
  const over400 = rows.filter((r) => r.d >= 400);
  const under10 = rows.filter((r) => r.d < 10);
  const med = median(rows.map((r) => r.d));

  const regionOf = (list: typeof rows) => {
    const count = new Map<string, number>();
    for (const r of list) if (r.c.region) count.set(r.c.region, (count.get(r.c.region) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  };
  const farRegions = regionOf(over400);

  const byRegion = new Map<string, (typeof rows)[number]>();
  for (const r of rows) if (r.c.region && !byRegion.has(r.c.region)) byRegion.set(r.c.region, r);
  const regionTop = [...byRegion.entries()].sort((a, b) => b[1].d - a[1].d);

  const big = ["paris", "marseille", "lyon", "toulouse", "nice", "nantes", "montpellier", "strasbourg", "bordeaux", "lille", "rennes"]
    .map(get)
    .filter((r): r is (typeof rows)[number] => Boolean(r))
    .sort((a, b) => b.d - a.d);

  return {
    slug: "ville-la-plus-loin-de-la-mer",
    kind: "etude",
    emoji: "🌊",
    publishedAt: "2027-01-02T12:30:00+01:00",
    title: `La ville la plus loin de la mer n'est pas en Auvergne : c'est ${first.c.name}, à ${km(first.d)}`,
    metaTitle: `Ville la plus loin de la mer : ${first.c.name}, ${km(first.d)}`,
    description: `Clermont-Ferrand est à ${clermont ? km(clermont.d) : "moins de 300 km"} de la mer, ${first.c.name} à ${km(first.d)}. Le classement des ${n} villes de métropole du site, et la plus éloignée de chaque région.`,
    figure: { value: km(first.d), label: `de ${first.c.name} à la mer la plus proche` },
    lead: `Demandez autour de vous quelle ville de France est la plus loin de la mer : on vous répondra Clermont-Ferrand, Bourges, ou « quelque part au centre ». C'est faux. Sur les ${n} villes de métropole du site, la plus éloignée est ${first.c.name}, à ${km(first.d)} à vol d'oiseau de la mer la plus proche. ${clermont ? `Clermont-Ferrand n'est qu'à ${km(clermont.d)}, au ${int(rankOf(clermont.d))}e rang.` : ""}`,
    blocks: [
      {
        type: "stats",
        items: [
          { value: km(first.d), label: `${first.c.name}, la plus loin de la mer` },
          { value: `${over300.length}`, label: `villes sur ${n} à plus de 300 km de la mer` },
          { value: km(med), label: "la distance médiane d'une ville à la mer" },
        ],
      },
      { type: "h2", id: "pourquoi-l-alsace", text: "Pourquoi l'Alsace, et pas le centre" },
      {
        type: "p",
        text: `Le centre géographique du pays n'est pas son point le plus sec, parce que la France a de la mer sur trois côtés${bourges ? ` : Bourges est à ${km(bourges.d)} de l'Atlantique` : ""}${clermont ? `, Clermont-Ferrand à ${km(clermont.d)} de la Méditerranée` : ""}. L'Est, lui, est adossé au continent. ${farRegions.length > 0 ? `Les ${over400.length} villes du site à plus de 400 km de la mer sont ${andList(farRegions.map(([r, c]) => `${inRegion(r)} (${c})`))}.` : ""}`,
      },
      {
        type: "p",
        text: `Et la mer la plus proche de l'Alsace n'est pas française. À vol d'oiseau, depuis Colmar, c'est le golfe de Gênes, en Italie, de l'autre côté des Alpes. ${strasbourg ? `Depuis Strasbourg, à ${km(strasbourg.d)}, c'est la mer du Nord, du côté de l'estuaire de l'Escaut, aux Pays-Bas.` : ""} La côte française la plus proche de Colmar, du côté de Menton, est à environ 480 km.`,
      },
      {
        type: "table",
        caption: "Les quinze villes du site les plus éloignées de la mer",
        head: ["Rang", "Ville", "Région", "Distance à la mer"],
        right: [0, 3],
        rows: rows.slice(0, 15).map((r) => [`${rankOf(r.d)}`, cityCell(r.c), r.c.region ?? "", km(r.d)]),
      },
      { type: "h2", id: "si-la-mer-avancait", text: "Si la mer avançait dans les terres" },
      {
        type: "p",
        text: `Pour se rendre compte, faisons avancer la mer. ${paris ? `À ${km(Math.ceil(paris.d / 10) * 10)}, Paris a la plage.` : ""} ${lyon ? `À ${km(Math.ceil(lyon.d / 10) * 10)}, Lyon a les pieds dans l'eau.` : ""} Il faut dépasser 400 km pour toucher les dernières villes au sec.`,
      },
      {
        type: "table",
        caption: `Combien des ${n} villes sont à moins de… de la mer`,
        head: ["Distance à la mer", "Villes concernées", "Part des villes"],
        right: [1, 2],
        rows: STEPS.map((s) => {
          const count = rows.filter((r) => r.d < s).length;
          return [`moins de ${km(s)}`, `${count}`, `${Math.round((count / n) * 100)} %`];
        }),
        note: `${under10.length} villes du site sont à moins de 10 km de la mer.`,
      },
      {
        type: "table",
        caption: "Les grandes villes, de la plus loin à la plus près de la mer",
        head: ["Ville", "Distance à la mer"],
        right: [1],
        rows: big.map((r) => [cityCell(r.c), r.d < 1 ? "sur la côte" : km(r.d)]),
      },
      { type: "h2", id: "par-region", text: "La ville la plus loin de la mer, région par région" },
      {
        type: "table",
        caption: "La ville du site la plus éloignée de la mer dans chaque région de métropole",
        head: ["Région", "Ville", "Distance à la mer"],
        right: [2],
        rows: regionTop.map(([region, r]) => [region, cityCell(r.c), km(r.d)]),
      },
      {
        type: "callout",
        title: "À vol d'oiseau, pas par la route",
        text: "Ces distances sont des lignes droites jusqu'à la mer ouverte la plus proche, côtes étrangères comprises. Un estuaire ou un fleuve ne compte pas : Bordeaux et Nantes ne sont pas au bord de la mer. Par la route, comptez nettement plus, surtout s'il y a les Alpes au milieu.",
      },
    ],
    question: "Votre ville est à combien de kilomètres de la mer ? Et ça vous manque, ou pas du tout ?",
    method: [
      `Distance à vol d'oiseau entre le centre de chacune des ${n} villes de métropole du site et la mer ouverte la plus proche, côtes étrangères comprises.`,
      "Trait de côte : Natural Earth, échelle 1:10 000 000. Les fleuves et les estuaires étroits sont écartés, seules les étendues d'eau larges d'environ 10 km comptent comme la mer.",
      "Le classement porte sur les villes du site, pas sur les 35 000 communes : un village peut être un peu plus loin que la ville la plus éloignée de notre liste.",
      "Outre-mer exclu de ce classement : ses villes sont sur une île ou près de la côte.",
    ],
    sources: [
      { label: "Natural Earth, données cartographiques libres", href: "https://www.naturalearthdata.com/" },
      { label: "Notre méthode", href: "/methode" },
    ],
    related: [
      { label: "Les meilleures villes en bord de mer", href: "/classements/bord-de-mer" },
      { label: `La fiche de ${first.c.name}`, href: `/villes/${first.c.slug}` },
      { label: "Toutes les villes du Grand Est", href: "/regions/grand-est" },
    ],
  };
}
