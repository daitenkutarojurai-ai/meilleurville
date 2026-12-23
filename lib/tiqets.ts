import { awinLink } from "@/lib/awin";

/**
 * Billets Tiqets (Awin, mid 7437), par ville.
 *
 * Seulement les villes où Tiqets vend des visites sur place, relevées une à une sur tiqets.com le
 * 2026-12-23. Ailleurs, rien : un lien vers un catalogue vide n'aide personne. Ne jamais deviner
 * une adresse à partir du nom : chez Tiqets, « valence » est Valencia et « vienne » est Vienne en
 * Autriche. Strasbourg est écartée (un seul billet local).
 *
 * Règles du programme : aucun code promo, aucun e-mail sans leur accord, aucune publicité sur leur nom.
 */
const TIQETS_MID = 7437;

const TIQETS_CITIES: Record<string, { path: string; examples: string }> = {
  paris: { path: "activites-attractions-paris-c66746", examples: "musée d'Orsay, Arc de Triomphe, croisières sur la Seine" },
  versailles: { path: "activites-attractions-versailles-c66594", examples: "château, jardins, domaine de Trianon" },
  "saint-denis": { path: "activites-attractions-saint-denis-c66699", examples: "basilique cathédrale, coulisses du Stade de France" },
  vincennes: { path: "billets-chateau-de-vincennes-l145866", examples: "château de Vincennes" },
  fontainebleau: { path: "billets-chateau-de-fontainebleau-l145848", examples: "château de Fontainebleau" },
  chantilly: { path: "billets-chateau-de-chantilly-l148595", examples: "château de Chantilly" },
  lyon: { path: "les-choses-a-faire-a-lyon-c66838", examples: "aquarium, musée des Illusions, expériences immersives" },
  marseille: { path: "activites-attractions-marseille-c66825", examples: "Mucem, château d'If, grotte Cosquer" },
  "aix-en-provence": { path: "activites-attractions-aix-en-provence-c67168", examples: "Caumont-Centre d'Art, excursions dans le Luberon" },
  arles: { path: "activites-attractions-arles-c67146", examples: "abbaye de Montmajour, visites en Camargue" },
  avignon: { path: "activites-attractions-avignon-c184100", examples: "palais des Papes, pont d'Avignon" },
  nimes: { path: "activites-attractions-nimes-c66769", examples: "arènes, musée de la Romanité, pont du Gard" },
  nice: { path: "activites-attractions-nice-c66770", examples: "villa Ephrussi de Rothschild, musée national du Sport" },
  cannes: { path: "activites-attractions-cannes-c67075", examples: "sorties en bateau dans l'Estérel, visites guidées" },
  toulouse: { path: "activites-attractions-toulouse-c66619", examples: "Cité de l'espace, Aeroscopia, Halle de La Machine" },
  carcassonne: { path: "activites-attractions-carcassonne-c67073", examples: "château et remparts de la Cité" },
  bordeaux: { path: "activites-attractions-bordeaux-c67101", examples: "Cité du Vin, Bassins des Lumières" },
  "la-rochelle": { path: "activites-attractions-la-rochelle-c66897", examples: "tours de La Rochelle" },
  nantes: { path: "activites-attractions-nantes-c66776", examples: "Pass Nantes, musée de l'Illusion, Puy du Fou" },
  tours: { path: "activites-attractions-tours-c66615", examples: "Chenonceau, Azay-le-Rideau et les châteaux de la Loire" },
  amboise: { path: "activites-attractions-amboise-c97582", examples: "château d'Amboise, Clos Lucé" },
  caen: { path: "activites-attractions-caen-c67081", examples: "Mémorial de Caen, plages du Débarquement" },
  lille: { path: "activites-attractions-lille-c66858", examples: "musée des Illusions, villa Cavrois à Croix" },
  colmar: { path: "activites-attractions-colmar-c67027", examples: "musée Unterlinden, Haut-Koenigsbourg" },
};

export const TIQETS_CITY_SLUGS = Object.keys(TIQETS_CITIES);

/** Lien suivi et exemples de billets pour une ville, ou `null` si Tiqets n'y vend rien. */
export function tiqetsOffer(citySlug: string, placement: "guide" | "vacances"): { href: string; examples: string } | null {
  const city = Object.hasOwn(TIQETS_CITIES, citySlug) ? TIQETS_CITIES[citySlug] : null;
  if (!city) return null;
  return {
    href: awinLink(TIQETS_MID, `${placement}-${citySlug}`, `https://www.tiqets.com/fr/${city.path}/`),
    examples: city.examples,
  };
}
