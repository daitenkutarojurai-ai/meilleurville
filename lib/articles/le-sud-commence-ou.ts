import { CITIES_SEED } from "@/data/cities-seed";
import type { Article, SeedCity } from "@/lib/articles/types";
import { andList, dec, int, pct } from "@/lib/articles/format";

/** Seuil retenu pour « une ville du soleil » : 2 000 heures d'ensoleillement par an ou plus. */
const SUNNY_HOURS = 2000;

type Line = { key: string; who: string; where: string; lat: number };

/** Les cinq frontières du débat, du sud au nord. Latitude de la ville ou du repère cité. */
const LINES: Line[] = [
  { key: "avignon", who: "Pour un Marseillais", where: "Avignon", lat: 43.95 },
  { key: "valence", who: "Pour le dicton", where: "Valence", lat: 44.93 },
  { key: "loire", who: "Pour le bulletin météo", where: "la Loire, à Tours", lat: 47.39 },
  { key: "periph", who: "Pour un Parisien", where: "le périphérique sud", lat: 48.82 },
  { key: "lille", who: "Pour un Dunkerquois", where: "Lille", lat: 50.63 },
];

const isMetro = (c: SeedCity) =>
  c.latitude != null && c.longitude != null && c.latitude > 41 && c.latitude < 52 && c.longitude > -6 && c.longitude < 10;

export function leSudCommenceOu(): Article {
  const metro = CITIES_SEED.filter((c) => isMetro(c) && c.sunshinedays != null);
  const n = metro.length;
  const sunny = (c: SeedCity) => (c.sunshinedays ?? 0) >= SUNNY_HOURS;
  const share = (list: SeedCity[]) => (list.length ? (list.filter(sunny).length / list.length) * 100 : 0);
  const split = (lat: number) => {
    const south = metro.filter((c) => (c.latitude ?? 0) < lat);
    const north = metro.filter((c) => (c.latitude ?? 0) >= lat);
    // Part des villes bien rangées par la ligne : au soleil au sud, sans au nord.
    const right = south.filter(sunny).length + north.filter((c) => !sunny(c)).length;
    return { south, north, shareSouth: share(south), shareNorth: share(north), fit: (right / n) * 100 };
  };

  const lines = LINES.map((l) => ({ ...l, ...split(l.lat) }));
  const best = [...lines].sort((a, b) => b.fit - a.fit)[0];
  const loire = lines.find((l) => l.key === "loire")!;
  const valence = lines.find((l) => l.key === "valence")!;
  const avignon = lines.find((l) => l.key === "avignon")!;

  // La latitude qui range le mieux les villes, cherchée tous les 0,05 degré.
  let bestLat = 43;
  let bestFit = 0;
  for (let lat = 42.5; lat <= 50; lat += 0.05) {
    const f = split(lat).fit;
    if (f > bestFit) {
      bestFit = f;
      bestLat = lat;
    }
  }

  const byRegion = new Map<string, SeedCity[]>();
  for (const c of metro) {
    if (!c.region) continue;
    byRegion.set(c.region, [...(byRegion.get(c.region) ?? []), c]);
  }
  const regions = [...byRegion.entries()]
    .map(([region, list]) => ({
      region,
      n: list.length,
      mean: list.reduce((s, c) => s + (c.sunshinedays ?? 0), 0) / list.length,
      share: share(list),
    }))
    .sort((a, b) => b.mean - a.mean);
  const sunnyRegions = regions.filter((r) => r.mean >= SUNNY_HOURS);
  const splitRegions = regions.filter((r) => r.share >= 20 && r.share <= 80);
  const lyon = metro.find((c) => c.slug === "lyon");
  const nearLyon = lyon?.latitude != null && Math.abs(bestLat - lyon.latitude) <= 0.4;

  // Les exceptions qui cassent la ligne droite : du soleil au nord, moins de soleil au sud.
  const pick = (slugs: string[]) => slugs.map((s) => metro.find((c) => c.slug === s)).filter((c): c is SeedCity => Boolean(c));
  const atlantic = pick(["la-rochelle", "les-sables-d-olonne", "royan"]).filter(sunny);
  const pyrenees = pick(["pau", "bayonne", "biarritz"]).filter((c) => !sunny(c));
  const totalSunny = metro.filter(sunny).length;

  return {
    slug: "le-sud-commence-ou",
    kind: "debat",
    emoji: "⛱️",
    publishedAt: "2026-12-31T17:30:00+01:00",
    title: "Le Sud, ça commence où ? Cinq frontières, et celle que disent les chiffres",
    metaTitle: "Le Sud, ça commence où ? Les chiffres tranchent",
    description: `Avignon, Valence, la Loire, le périph ou Lille : nous avons testé cinq frontières du Sud sur ${n} villes. Une seule sépare vraiment le soleil du reste.`,
    figure: { value: best.where.replace(/^la |^le /, "").replace(/, à Tours$/, ""), label: "la frontière du Sud qui colle le mieux au soleil" },
    lead: `Personne n'est d'accord sur l'endroit où le Sud commence, et chacun est sûr de son fait. Nous avons posé les cinq frontières les plus citées sur la carte des ${n} villes de métropole du site, puis regardé de quel côté tombe le soleil. Verdict : la ligne qui range le mieux les villes passe par ${best.where}. Au sud, ${pct(best.shareSouth)} des villes ont au moins ${int(SUNNY_HOURS)} heures de soleil par an. Au nord, ${pct(best.shareNorth)}.`,
    blocks: [
      {
        type: "stats",
        items: [
          { value: `${totalSunny}`, label: `villes sur ${n} à ${int(SUNNY_HOURS)} heures de soleil par an ou plus` },
          { value: pct(best.shareSouth), label: `des villes au sud de ${best.where} sont au soleil` },
          { value: pct(best.shareNorth), label: "seulement au nord de cette ligne" },
        ],
      },
      { type: "h2", id: "cinq-frontieres", text: "Cinq frontières, cinq camps" },
      {
        type: "p",
        text: `Pour un Marseillais, le Sud s'arrête à Avignon, et encore. Le dicton dit « à Valence, le Midi commence ». Le bulletin météo coupe la France à la Loire. Pour un Parisien, tout ce qui est après le périphérique est déjà le Sud. Et vu de Dunkerque, même Lille est en bas de la carte. Nous avons tracé ces cinq lignes d'est en ouest et compté les villes de chaque côté.`,
      },
      {
        type: "table",
        caption: `Les cinq frontières du Sud, testées sur ${n} villes de métropole`,
        head: ["La frontière", "Qui la défend", "Villes au sud", "Au soleil, au sud", "Au soleil, au nord", "Villes bien rangées"],
        right: [2, 3, 4, 5],
        rows: lines.map((l) => [
          l.where.charAt(0).toUpperCase() + l.where.slice(1),
          l.who,
          `${l.south.length}`,
          pct(l.shareSouth),
          pct(l.shareNorth),
          pct(l.fit),
        ]),
        note: `« Au soleil » : ${int(SUNNY_HOURS)} heures d'ensoleillement par an ou plus. « Villes bien rangées » : part des villes qui sont au soleil au sud de la ligne, ou qui ne le sont pas au nord.`,
      },
      { type: "h2", id: "verdict", text: `Le verdict : ${best.where}, à cent kilomètres près` },
      {
        type: "p",
        text: `Une bonne frontière met le soleil d'un côté et pas de l'autre. La Loire échoue : au sud du fleuve, ${pct(100 - loire.shareSouth)} des villes n'atteignent pas ${int(SUNNY_HOURS)} heures. Avignon est trop sévère dans l'autre sens : la ligne laisse au nord ${avignon.north.filter(sunny).length} villes au soleil. La ligne de Valence range correctement ${pct(valence.fit)} des villes : des cinq, c'est la meilleure. Le dicton avait raison.`,
      },
      {
        type: "p",
        text: `Quand on cherche la meilleure latitude possible sans idée préconçue, on tombe sur ${dec(bestLat, 1)}° nord, soit ${int(Math.round((Math.abs(bestLat - valence.lat) * 111) / 10) * 10)} km ${bestLat > valence.lat ? "au nord" : "au sud"} de Valence${nearLyon ? ", à la hauteur de Lyon" : ""}, avec ${pct(bestFit)} de villes bien rangées. ${dec(bestFit - valence.fit, 0)} ${bestFit - valence.fit >= 1.5 ? "points" : "point"} de mieux, pas plus. ${nearLyon ? "Entre Valence et Lyon, l'ensoleillement tourne autour de 2 000 heures : la frontière du Sud n'est pas un trait, c'est une bande d'une centaine de kilomètres. Lyon est pile dessus : pas étonnant qu'on se dispute encore pour savoir si elle est dans le Sud." : ""}`,
      },
      { type: "h2", id: "pas-une-ligne-droite", text: "Sauf que le Sud n'est pas une ligne droite" },
      {
        type: "p",
        text: `Sur la façade atlantique, le soleil monte bien plus haut que sur le reste de la carte. ${atlantic.length > 0 ? `${andList(atlantic.map((c) => c.name))} ${atlantic.length > 1 ? "passent" : "passe"} la barre des ${int(SUNNY_HOURS)} heures par an` : "Plusieurs villes de la côte passent la barre"}${pyrenees.length > 0 ? `, alors que ${andList(pyrenees.map((c) => c.name))}, bien plus au sud, ${pyrenees.length > 1 ? "restent" : "reste"} en dessous` : ""}. Si le Sud, c'est le soleil, alors la Charente-Maritime en fait partie et le pied des Pyrénées se discute.`,
      },
      {
        type: "table",
        caption: "Heures de soleil par an, moyenne des villes du site dans chaque région",
        head: ["Région", "Villes", "Soleil moyen", `Villes à ${int(SUNNY_HOURS)} h ou plus`],
        right: [1, 2, 3],
        rows: regions.map((r) => [r.region, `${r.n}`, `${int(Math.round(r.mean / 10) * 10)} h`, pct(r.share)]),
        note: "Moyennes arrondies à la dizaine d'heures. Villes de métropole du site uniquement.",
      },
      {
        type: "p",
        text: `${sunnyRegions.length} régions atteignent ${int(SUNNY_HOURS)} heures en moyenne : ${andList(sunnyRegions.map((r) => r.region))}. ${splitRegions.length > 0 ? `${splitRegions.length > 1 ? "Les régions coupées en deux par la frontière" : "La région coupée en deux par la frontière"} : ${andList(splitRegions.map((r) => `${r.region} (${pct(r.share)} de villes au soleil)`))}. C'est là que les disputes de famille commencent.` : ""}`,
      },
      {
        type: "callout",
        title: "Le Sud, ce n'est pas que le soleil",
        text: "L'accent, la chocolatine, les tuiles rondes, l'huile d'olive ou le rugby tracent d'autres frontières, et aucune ne passe au même endroit. Nous avons pris le soleil parce qu'il se mesure pour chaque ville. Si vous avez un meilleur critère, il y a des commentaires pour ça.",
      },
    ],
    question: "Et pour vous, le Sud commence où ? Donnez votre ville et votre frontière.",
    method: [
      `${n} villes de métropole notées sur le site (Corse comprise, outre-mer exclu), avec leur latitude et leur ensoleillement annuel en heures.`,
      `Une ville est dite « au soleil » à partir de ${int(SUNNY_HOURS)} heures par an. Ce seuil est un choix : plus haut, la frontière descend vers le sud.`,
      "Chaque frontière est une ligne d'est en ouest à la latitude du repère cité. La meilleure latitude est celle qui range correctement le plus de villes, testée tous les 0,05 degré.",
      "L'ensoleillement de nos fiches est une valeur annuelle arrondie, tirée des normales climatiques. Il sert à comparer des régions, pas à départager deux villes voisines.",
    ],
    sources: [
      { label: "Notre méthode et nos sources climat", href: "/methode" },
      { label: "Le classement des villes par ensoleillement", href: "/classements/soleil" },
    ],
    related: [
      { label: "Les villes les plus ensoleillées", href: "/classements/soleil" },
      { label: "Toutes les villes d'Occitanie", href: "/regions/occitanie" },
      { label: "Toutes les villes de Nouvelle-Aquitaine", href: "/regions/nouvelle-aquitaine" },
    ],
  };
}
