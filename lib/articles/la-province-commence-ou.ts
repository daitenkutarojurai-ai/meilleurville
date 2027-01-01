import { CITIES_SEED } from "@/data/cities-seed";
import { HOUSING } from "@/data/housing";
import type { Article, SeedCity } from "@/lib/articles/types";
import { andList, cityCell, dec, euro, int, km, median } from "@/lib/articles/format";
import { haversineKm } from "@/lib/distances";

const PETITE_COURONNE = new Set(["Hauts-de-Seine", "Seine-Saint-Denis", "Val-de-Marne"]);
const IDF = "Île-de-France";
/** Le « vrai loin » du débat : au-delà, ni Reims ni la côte normande. Un repère, pas une limite officielle. */
const FAR_KM = 200;

const isMetro = (c: SeedCity) =>
  c.latitude != null && c.longitude != null && c.latitude > 41 && c.latitude < 52 && c.longitude > -6 && c.longitude < 10;
const mean = (list: number[]) => list.reduce((s, v) => s + v, 0) / (list.length || 1);
const rentT2 = (c: SeedCity) => HOUSING[c.slug]?.avgRentT2 ?? null;

function facts(cities: SeedCity[]) {
  const rents = cities.flatMap((c) => rentT2(c) ?? []);
  return {
    n: cities.length,
    score: mean(cities.map((c) => c.scores.global)),
    transport: mean(cities.map((c) => c.scores.transport)),
    nature: mean(cities.map((c) => c.scores.nature)),
    safety: mean(cities.map((c) => c.scores.safety)),
    rent: median(rents),
  };
}

export function laProvinceCommenceOu(): Article {
  const paris = CITIES_SEED.find((c) => c.slug === "paris")!;
  const marseille = CITIES_SEED.find((c) => c.slug === "marseille")!;
  const fromParis = (c: SeedCity) =>
    haversineKm({ lat: paris.latitude!, lon: paris.longitude! }, { lat: c.latitude!, lon: c.longitude! });

  const rest = CITIES_SEED.filter((c) => isMetro(c) && c.slug !== "paris");
  const near = rest.filter((c) => c.region === IDF && PETITE_COURONNE.has(c.department));
  const outer = rest.filter((c) => c.region === IDF && !PETITE_COURONNE.has(c.department));
  const province = rest.filter((c) => c.region !== IDF);
  const far = province.filter((c) => fromParis(c) > FAR_KM);

  const fNear = facts(near);
  const fOuter = facts(outer);
  const fProvince = facts(province);
  const parisRent = rentT2(paris)!;

  const borders = [
    { where: "Le périphérique", who: "Pour un Parisien", f: facts(rest) },
    { where: "La fin de la petite couronne", who: "Pour un banlieusard proche", f: facts([...outer, ...province]) },
    { where: "La fin de l'Île-de-France", who: "Pour les statistiques", f: fProvince },
    { where: `À plus de ${km(FAR_KM)} de Paris`, who: "Pour qui va à Deauville le week-end", f: facts(far) },
  ];

  // Le paradoxe de la carte : la ville francilienne la plus lointaine, et la ville de province la plus proche.
  const farthestIdf = [...outer].sort((a, b) => fromParis(b) - fromParis(a))[0];
  const nearestProvince = [...province].sort((a, b) => fromParis(a) - fromParis(b))[0];
  const closerThanIt = province
    .filter((c) => fromParis(c) < fromParis(farthestIdf))
    .sort((a, b) => fromParis(a) - fromParis(b));

  // Où le loyer saute : entre les deux couronnes, ou à la sortie de la région ?
  const stepInside = fNear.rent - fOuter.rent;
  const stepOut = fOuter.rent - fProvince.rent;
  const dearer = province.filter((c) => (rentT2(c) ?? 0) > fOuter.rent).sort((a, b) => (rentT2(b) ?? 0) - (rentT2(a) ?? 0));
  const aboveParis = province.filter((c) => c.scores.global > paris.scores.global).length;
  const reims = province.find((c) => c.slug === "reims")!;

  return {
    slug: "la-province-commence-ou",
    kind: "debat",
    emoji: "🐄",
    publishedAt: "2027-01-12T12:30:00+01:00",
    title: "La province, ça commence où ? Quatre frontières et ce que disent les loyers",
    metaTitle: "La province, ça commence où ? Quatre frontières",
    description: `Au périph' ou après l'Île-de-France ? ${nearestProvince.name} est en province à ${km(fromParis(nearestProvince))} de Paris, ${farthestIdf.name} n'y est pas à ${km(fromParis(farthestIdf))}. Les chiffres.`,
    figure: { value: km(fromParis(nearestProvince)), label: `de Paris à ${nearestProvince.name}, la ville de province la plus proche sur le site` },
    lead: `Pour un Parisien, la province commence au périphérique. Pour les statistiques, elle commence après l'Île-de-France. Cette frontière a ses bizarreries : ${nearestProvince.name}, à ${km(fromParis(nearestProvince))} de Paris à vol d'oiseau, est en province, alors que ${farthestIdf.name}, à ${km(fromParis(farthestIdf))}, n'y est pas. Nous avons regardé ce que change chaque frontière pour les villes du site.`,
    blocks: [
      {
        type: "stats",
        items: [
          { value: int(fProvince.n), label: "villes du site en province, au sens des statistiques" },
          { value: `${euro(fOuter.rent)} → ${euro(fProvince.rent)}`, label: "loyer médian d'un T2, en grande couronne puis en province" },
          { value: `${aboveParis} sur ${fProvince.n}`, label: "villes de province mieux notées que Paris" },
        ],
      },
      { type: "h2", id: "quatre-frontieres", text: "Quatre frontières, quatre provinces" },
      {
        type: "table",
        caption: "Ce que contient la province selon la frontière retenue (villes du site, métropole et Corse)",
        head: ["La frontière", "Qui la défend", "Villes", "Note moyenne", "Loyer médian d'un T2"],
        right: [2, 3, 4],
        rows: borders.map((b) => [b.where, b.who, int(b.f.n), dec(b.f.score), euro(b.f.rent)]),
        note: `Paris n'est compté nulle part. La ligne des ${km(FAR_KM)} est un repère du débat, pas une limite officielle.`,
      },
      { type: "h2", id: "la-carte", text: `${nearestProvince.name} en province, ${farthestIdf.name} en Île-de-France` },
      {
        type: "p",
        text: `La limite de la région ne suit pas la distance. ${farthestIdf.name} est la ville d'Île-de-France la plus éloignée de Paris sur le site. Pourtant, ${closerThanIt.length} villes de province sont plus près de la capitale qu'elle${closerThanIt.length >= 5 ? `, dont ${andList(closerThanIt.slice(0, 5).map((c) => `${c.name} (${km(fromParis(c))})`))}` : ""}.`,
      },
      {
        type: "p",
        text: `Et la distance ne dit pas tout non plus. ${reims.name} est à ${km(fromParis(reims))}, mais le TGV le plus rapide relie les deux villes en 46 minutes.`,
      },
      { type: "h2", id: "les-loyers", text: "Et si c'était le loyer qui traçait la frontière ?" },
      {
        type: "table",
        caption: "De Paris à la province, couronne par couronne",
        head: ["Zone", "Villes", "Loyer médian d'un T2", "Note moyenne", "Transports", "Nature", "Sécurité"],
        right: [1, 2, 3, 4, 5, 6],
        rows: [
          [cityCell(paris), "1", euro(parisRent), dec(paris.scores.global), dec(paris.scores.transport), dec(paris.scores.nature), dec(paris.scores.safety)],
          ...[
            { z: "Petite couronne", f: fNear },
            { z: "Grande couronne", f: fOuter },
            { z: "Province (hors Île-de-France)", f: fProvince },
          ].map(({ z, f }) => [z, int(f.n), euro(f.rent), dec(f.score), dec(f.transport), dec(f.nature), dec(f.safety)]),
        ],
        note: "Pour Paris, le loyer moyen estimé d'un T2 dans la ville. Notes sur 10, moyenne simple des villes de la zone.",
      },
      {
        type: "p",
        text: `${stepOut > stepInside ? `Sur les loyers, les statistiques ont plutôt raison : entre la petite et la grande couronne, le T2 médian baisse de ${euro(stepInside)}. À la sortie de l'Île-de-France, il baisse de ${euro(stepOut)}.` : `Sur les loyers, la marche est plus haute entre les deux couronnes (${euro(stepInside)}) qu'à la sortie de l'Île-de-France (${euro(stepOut)}).`} ${fProvince.transport < fOuter.transport && fProvince.nature > fOuter.nature ? "Les notes racontent l'échange : en passant la limite de la région, on perd des points sur les transports et on en gagne sur la nature." : ""}`.trim(),
      },
      ...(dearer.length >= 5
        ? [
            {
              type: "p" as const,
              text: `Il y a des exceptions. Dans ${dearer.length} villes de province sur ${fProvince.n}, un T2 se loue plus cher que le T2 médian de la grande couronne. En tête : ${andList(dearer.slice(0, 5).map((c) => `${c.name} (${euro(rentT2(c)!)})`))}.`,
            },
          ]
        : []),
      {
        type: "callout",
        title: "Et vu de Marseille ?",
        text: `Pour un Marseillais, la capitale, c'est Marseille, et la province, c'est Paris. Le T2 lui donne un argument : ${euro(rentT2(marseille)!)} à Marseille, ${euro(parisRent)} à Paris. ${marseille.scores.global < paris.scores.global ? `Notre note, non : ${dec(marseille.scores.global)} pour Marseille, ${dec(paris.scores.global)} pour Paris.` : `Notre note aussi : ${dec(marseille.scores.global)} pour Marseille, ${dec(paris.scores.global)} pour Paris.`}`,
      },
    ],
    question: "Et pour vous, la province commence où ? Dites-nous d'où vous répondez.",
    method: [
      `Les villes sont celles notées sur le site, en métropole et en Corse : ${near.length} en petite couronne, ${outer.length} en grande couronne, ${province.length} hors de l'Île-de-France. Ce ne sont pas toutes les communes. L'outre-mer n'est pas compté : dans les statistiques, la province désigne la France métropolitaine hors Île-de-France.`,
      "Distances à vol d'oiseau, de ville à ville.",
      "Loyer : médiane des loyers moyens estimés d'un T2 dans les villes de la zone. Note : moyenne simple des notes des villes, sans pondérer par la population.",
      "Temps de train : trajet direct le plus rapide annoncé par SNCF Connect, relevé le 1er janvier 2027.",
    ],
    sources: [
      { label: "SNCF Connect : Paris-Reims en train", href: "https://www.sncf-connect.com/train/trajet/paris/reims" },
      { label: "Insee : l'essentiel sur l'Île-de-France", href: "https://www.insee.fr/fr/statistiques/4481962" },
      { label: "Notre méthode de notation", href: "/methode" },
    ],
    related: [
      { label: "Paris ou la province : le comparatif de la qualité de vie", href: "/guides/paris-vs-province-qualite-de-vie-2025" },
      { label: "Vivre près de Paris pour moins cher", href: "/guides/vivre-ile-de-france-alternatives-pas-cheres-2025" },
      { label: "Toutes les villes d'Île-de-France", href: "/regions/ile-de-france" },
    ],
  };
}
