import { CITIES_SEED } from "@/data/cities-seed";
import { HOUSING } from "@/data/housing";
import type { Article, SeedCity } from "@/lib/articles/types";
import { andList, cityCell, dec, euro, median, ordinal, rankOf } from "@/lib/articles/format";

/** Longitude de Morlaix : à l'ouest, la Basse-Bretagne des Finistériens (repère du débat, pas une limite officielle). */
const MORLAIX_LON = -3.83;
const mean = (list: number[]) => list.reduce((s, v) => s + v, 0) / (list.length || 1);
const pop = (c: SeedCity) => c.population ?? 0;

type Camp = { key: string; where: string; who: string; cities: SeedCity[] };

function facts(cities: SeedCity[]) {
  const byPop = [...cities].sort((a, b) => pop(b) - pop(a));
  const top = Math.max(...cities.map((c) => c.scores.global));
  const rents = cities.flatMap((c) => (HOUSING[c.slug]?.avgRentT2 ? [HOUSING[c.slug].avgRentT2 as number] : []));
  return {
    n: cities.length,
    biggest: byPop[0],
    best: cities.filter((c) => c.scores.global === top),
    top,
    mean: mean(cities.map((c) => c.scores.global)),
    rent: rents.length ? median(rents) : null,
  };
}

export function bretagneCommenceOu(): Article {
  const b4 = CITIES_SEED.filter((c) => c.region === "Bretagne");
  const la = CITIES_SEED.filter((c) => c.department === "Loire-Atlantique");
  const b5 = [...b4, ...la];
  const west = b4.filter((c) => c.longitude != null && c.longitude < MORLAIX_LON);
  const pdl = CITIES_SEED.filter((c) => c.region === "Pays de la Loire");
  const pdlRest = pdl.filter((c) => c.department !== "Loire-Atlantique");

  const camps: Camp[] = [
    { key: "morlaix", where: "À l'ouest de Morlaix", who: "Pour un Finistérien", cities: west },
    { key: "quatre", where: "Les quatre départements", who: "Pour la carte officielle", cities: b4 },
    { key: "nantes", where: "Avec Nantes et la Loire-Atlantique", who: "Pour la Bretagne historique", cities: b5 },
  ];
  const rows = camps.map((c) => ({ ...c, f: facts(c.cities) }));
  const f4 = facts(b4);
  const f5 = facts(b5);
  const fLa = facts(la);
  const fRest = facts(pdlRest);
  const fPdl = facts(pdl);

  // Moyenne des notes par région, avec et sans le transfert : le rang de la Bretagne change-t-il ?
  const regionMeans = (assign: (c: SeedCity) => string | undefined) => {
    const m = new Map<string, number[]>();
    for (const c of CITIES_SEED) {
      const r = assign(c);
      if (r) m.set(r, [...(m.get(r) ?? []), c.scores.global]);
    }
    return new Map([...m.entries()].filter(([, l]) => l.length >= 5).map(([r, l]) => [r, mean(l)] as const));
  };
  const now = regionMeans((c) => c.region);
  const moved = regionMeans((c) => (c.department === "Loire-Atlantique" ? "Bretagne" : c.region));
  const rankIn = (m: Map<string, number>, r: string) => rankOf(m.get(r) ?? 0, [...m.values()]);
  const rankNow = rankIn(now, "Bretagne");
  const rankMoved = rankIn(moved, "Bretagne");
  const pdlNow = rankIn(now, "Pays de la Loire");
  const pdlMoved = rankIn(moved, "Pays de la Loire");

  const nantes = la.find((c) => c.slug === "nantes");
  const rennes = b4.find((c) => c.slug === "rennes");
  const bestNames = (l: SeedCity[]) => andList(l.map((c) => c.name));
  const rentDiff = f5.rent != null && f4.rent != null ? f5.rent - f4.rent : 0;

  return {
    slug: "la-bretagne-commence-ou",
    kind: "debat",
    emoji: "🏴",
    publishedAt: "2027-01-08T12:30:00+01:00",
    title: "La Bretagne, ça commence où ? Avec Nantes, voici ce que ça change",
    metaTitle: "La Bretagne, ça commence où ? Avec ou sans Nantes",
    description: `Quatre départements ou cinq ? Avec la Loire-Atlantique, la Bretagne gagne ${la.length} villes et Nantes${rankMoved > rankNow ? ", mais perd sa place au classement des régions" : ""}. Les chiffres.`,
    figure: { value: `${f4.n} ou ${f5.n}`, label: "villes bretonnes sur le site, selon qu'on compte la Loire-Atlantique ou non" },
    lead: `Pour un Finistérien, la Bretagne commence à Morlaix. Pour la carte officielle, elle compte quatre départements. Pour beaucoup de Nantais, elle en compte cinq, comme la Bretagne historique. Nous n'allons pas trancher une question d'histoire avec des notes. Mais nous pouvons dire ce que chaque frontière change : avec la Loire-Atlantique, la Bretagne passe de ${f4.n} à ${f5.n} villes du site, sa plus grande ville devient ${f5.biggest.name}${rankMoved !== rankNow ? `, et elle passe de la ${ordinal(rankNow)} à la ${ordinal(rankMoved)} place des régions pour la note moyenne de ses villes` : ""}.`,
    blocks: [
      {
        type: "stats",
        items: [
          { value: `${f4.n}`, label: "villes du site dans la Bretagne à quatre départements" },
          { value: `${la.length}`, label: "villes de Loire-Atlantique qui la rejoindraient" },
          { value: `${dec(f4.mean)} → ${dec(f5.mean)}`, label: "note moyenne des villes bretonnes, sans puis avec elles" },
        ],
      },
      { type: "h2", id: "trois-frontieres", text: "Trois frontières, trois Bretagne" },
      {
        type: "table",
        caption: "Ce que contient la Bretagne selon la frontière retenue (villes du site)",
        head: ["La frontière", "Qui la défend", "Villes", "La plus grande", "La mieux notée", "Note moyenne", "Loyer médian d'un T2"],
        right: [2, 5, 6],
        rows: rows.map((r) => [
          r.where,
          r.who,
          `${r.f.n}`,
          cityCell(r.f.biggest),
          `${bestNames(r.f.best)} (${dec(r.f.top)})`,
          dec(r.f.mean),
          r.f.rent != null ? euro(r.f.rent) : "n. c.",
        ]),
        note: "Villes notées sur le site uniquement. Loyer : médiane des loyers estimés d'un T2 dans ces villes. La ligne de Morlaix est un repère du débat, pas une limite officielle.",
      },
      { type: "h2", id: "avec-nantes", text: `Avec la Loire-Atlantique, ${f5.biggest.name} passe devant ${f4.biggest.name}` },
      {
        type: "p",
        text: `Les ${la.length} villes de Loire-Atlantique du site ont une note moyenne de ${dec(fLa.mean)}, contre ${dec(f4.mean)} pour les ${f4.n} villes des quatre départements. ${nantes && rennes ? `Nantes est notée ${dec(nantes.scores.global)}, Rennes ${dec(rennes.scores.global)}. ` : ""}La ville la mieux notée ${f5.top > f4.top ? `ne serait plus ${bestNames(f4.best)} mais ${bestNames(f5.best)}` : `resterait ${bestNames(f4.best)}`}. ${Math.abs(rentDiff) >= 5 ? `Le loyer médian d'un T2 ${rentDiff > 0 ? "monterait" : "baisserait"} de ${euro(Math.abs(rentDiff))}.` : "Le loyer médian d'un T2 ne bougerait presque pas."}`,
      },
      {
        type: "p",
        text: `Au classement des régions par note moyenne de leurs villes, la Bretagne est ${ordinal(rankNow)} aujourd'hui. Avec la Loire-Atlantique, elle ${rankMoved === rankNow ? `resterait ${ordinal(rankMoved)}` : `serait ${ordinal(rankMoved)}`}. Ce n'est pas un jugement sur Nantes : une moyenne baisse dès qu'on lui ajoute des villes notées en dessous d'elle, et plusieurs villes de Loire-Atlantique le sont.`,
      },
      { type: "h2", id: "pays-de-la-loire", text: "Ce que les Pays de la Loire y perdraient, et y gagneraient" },
      {
        type: "p",
        text: `C'est l'autre moitié du débat, et on l'oublie souvent. Sans la Loire-Atlantique, les Pays de la Loire passeraient de ${fPdl.n} à ${fRest.n} villes du site. Leur plus grande ville ne serait plus ${fPdl.biggest.name} mais ${fRest.biggest.name}. En revanche, la note moyenne de leurs villes passerait de ${dec(fPdl.mean)} à ${dec(fRest.mean)}${pdlMoved !== pdlNow ? `, et leur rang parmi les régions de la ${ordinal(pdlNow)} à la ${ordinal(pdlMoved)} place` : ""}. Sur le papier, chaque région y perd donc quelque chose : la Bretagne sa place, les Pays de la Loire leur plus grande ville.`,
      },
      {
        type: "callout",
        title: "Et le Mont-Saint-Michel ?",
        text: "Il est en Normandie, dans la Manche. Le dicton breton dit que c'est le Couesnon, la rivière qui fait la frontière, qui « a mis le Mont en Normandie ». Sur ce point, la carte donne raison aux Normands.",
      },
      {
        type: "p",
        text: "Un rappel d'histoire, sans prendre parti : la Loire-Atlantique, alors Loire-Inférieure, a été détachée de la région de Rennes par un décret de 1941. Le découpage des régions de 1956 l'a placée dans les Pays de la Loire, où elle est restée. La question de son retour en Bretagne revient régulièrement dans le débat public.",
      },
    ],
    question: "Nantes, bretonne ou pas ? Et pour vous, la Bretagne commence où ?",
    method: [
      `Les villes sont celles notées sur le site : ${f4.n} dans les quatre départements de la région Bretagne, ${la.length} en Loire-Atlantique. Ce ne sont pas toutes les communes.`,
      "Note moyenne : moyenne simple des notes globales des villes, sans pondérer par la population. Le rang des régions compare les régions qui ont au moins cinq villes sur le site.",
      "Loyer : médiane des loyers estimés d'un T2 dans les villes concernées.",
      "Cet article compare des chiffres. Il ne dit pas ce qu'est l'identité bretonne, qui ne se mesure pas avec des notes.",
    ],
    sources: [
      { label: "Encyclopædia Universalis : la Bretagne, région administrative", href: "https://www.universalis.fr/encyclopedie/bretagne-region-administrative/" },
      { label: "Notre méthode de notation", href: "/methode" },
    ],
    related: [
      { label: "Toutes les villes de Bretagne", href: "/regions/bretagne" },
      { label: "Toutes les villes des Pays de la Loire", href: "/regions/pays-de-la-loire" },
      ...(nantes ? [{ label: "La fiche de Nantes", href: "/villes/nantes" }] : []),
    ],
  };
}
