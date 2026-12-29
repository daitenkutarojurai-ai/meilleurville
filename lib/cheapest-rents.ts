// Villes où un T2 se loue au plus 500 € : /classements/villes-moins-cheres et
// /cheapest-cities. Un seuil, pas un « top 50 » : la coupe à 50 laissait de côté
// des villes au même loyer que la dernière affichée (HQ-75).
import { CITIES_SEED } from "@/data/cities-seed";
import { HOUSING } from "@/data/housing";

export const CHEAP_T2_MAX = 500;

export const CHEAPEST_CITIES = CITIES_SEED.flatMap((city) => {
  const h = HOUSING[city.slug];
  if (!h || h.avgRentT2 > CHEAP_T2_MAX) return [];
  return [{ city, rentT1: h.avgRentT1, rentT2: h.avgRentT2, rentT3: h.avgRentT3, priceM2: h.avgBuyPriceM2 }];
}).sort((a, b) => a.rentT2 - b.rentT2 || a.priceM2 - b.priceM2);

/** Loyer T2 de la ville médiane, sur toutes les villes documentées. */
export const MEDIAN_CITY_T2 = (() => {
  const all = Object.values(HOUSING).map((h) => h.avgRentT2).sort((a, b) => a - b);
  return all[Math.floor(all.length / 2)] ?? 700;
})();
