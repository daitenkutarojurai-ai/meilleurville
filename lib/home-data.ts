import { CITIES_SEED } from "@/data/cities-seed";
import { HOUSING } from "@/data/housing";
import type { MapCity } from "@/lib/cities-light";
import { packCities, type PackedCities } from "@/lib/home-cities-codec";

// One array for all three homepage city-consumers (hero search, heat map, cost
// calculator). Passing the SAME reference to each lets the RSC flight stream
// serialize the cities ONCE and back-reference them. The list travels packed
// (lib/home-cities-codec.ts): as JSON it was the heaviest item of the page.
export type HomeCity = MapCity & { avgRentT2: number | null };

export const HOMEPAGE_CITIES: PackedCities = packCities(CITIES_SEED.map((c) => ({
  slug: c.slug,
  name: c.name,
  region: c.region,
  latitude: c.latitude,
  longitude: c.longitude,
  population: c.population,
  scores: c.scores,
  avgRentT2: HOUSING[c.slug]?.avgRentT2 ?? null,
})));
