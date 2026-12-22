/**
 * Forme compacte de la liste des villes de l'accueil (recherche du hero, carte, calculateur).
 *
 * En JSON, 593 villes répètent 18 noms de champs chacune : environ 160 Ko dans la charge RSC de la
 * page. En texte séparé, la même donnée tient en moins de 50 Ko. Zéro import de valeur ici : ce
 * module part dans le navigateur.
 *
 * `PackedCities` est un objet, pas une chaîne nue : la charge RSC ne déduplique que les objets, et
 * l'accueil passe la même référence à trois composants.
 */
import type { HomeCity } from "@/lib/home-data";

export interface PackedCities {
  packed: string;
}

const AXES = ["global", "life", "transport", "nature", "cost", "safety", "culture", "remoteWork", "schools"] as const;

export function packCities(cities: HomeCity[]): PackedCities {
  const regions = [...new Set(cities.map((c) => c.region))];
  const rows = cities.map((c) =>
    [
      c.slug,
      c.name,
      regions.indexOf(c.region),
      c.latitude,
      c.longitude,
      c.population,
      ...AXES.map((k) => c.scores[k]),
      c.avgRentT2 ?? "",
    ].join("|"),
  );
  return { packed: [regions.join("|"), ...rows].join(";") };
}

// Un seul jeu par page : garder le dernier suffit pour que les trois composants partagent un tableau.
let last: { key: string; cities: HomeCity[] } | null = null;

export function unpackCities({ packed }: PackedCities): HomeCity[] {
  if (last?.key === packed) return last.cities;
  const [head, ...rows] = packed.split(";");
  const regions = head.split("|");
  const cities = rows.map((row): HomeCity => {
    const f = row.split("|");
    const n = f.slice(3, 15).map(Number);
    return {
      slug: f[0],
      name: f[1],
      region: regions[Number(f[2])],
      latitude: n[0],
      longitude: n[1],
      population: n[2],
      scores: {
        global: n[3],
        life: n[4],
        transport: n[5],
        nature: n[6],
        cost: n[7],
        safety: n[8],
        culture: n[9],
        remoteWork: n[10],
        schools: n[11],
      },
      avgRentT2: f[15] === "" ? null : Number(f[15]),
    };
  });
  last = { key: packed, cities };
  return cities;
}
