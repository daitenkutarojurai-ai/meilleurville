import { CITIES_LIGHT, type CityLight } from "@/lib/cities-light";

// Projection des hubs /villes et /cities : les champs que VillesSearch lit vraiment (filtres, tri,
// scores de niche, carte ville). Coordonnées, code Insee, ensoleillement et température de juillet
// partaient dans la page sans être affichés. Côté client, importer le TYPE seulement.
export type SearchCity = Pick<
  CityLight,
  "slug" | "name" | "region" | "department" | "population" | "elevation" | "avgTempJanuary" | "characterTags" | "scores"
>;

export const SEARCH_HUB_CITIES: SearchCity[] = CITIES_LIGHT.map(
  ({ slug, name, region, department, population, elevation, avgTempJanuary, characterTags, scores }) => ({
    slug, name, region, department, population, elevation, avgTempJanuary, characterTags, scores,
  }),
);
