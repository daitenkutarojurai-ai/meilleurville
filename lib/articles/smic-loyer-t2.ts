import { CITIES_SEED } from "@/data/cities-seed";
import { HOUSING } from "@/data/housing";
import type { Article } from "@/lib/articles/types";
import { andList, cityCell, euro, int, pct } from "@/lib/articles/format";

/**
 * SMIC mensuel net pour 35 heures, en euros. Montant en vigueur depuis le 1er décembre 2026
 * (12,51 € brut de l'heure, décret du 25 novembre 2026), lu sur service-public.gouv.fr le
 * 31 décembre 2026. À mettre à jour à chaque revalorisation, avec `SMIC_SINCE` et `updatedAt`.
 */
const SMIC_NET = 1501.94;
const SMIC_SINCE = "1er décembre 2026";
const SMIC_SOURCE = "https://www.service-public.gouv.fr/particuliers/actualites/A17008";

export function smicLoyerT2(): Article {
  const third = SMIC_NET / 3;
  const rows = CITIES_SEED.flatMap((c) => {
    const rent = HOUSING[c.slug]?.avgRentT2;
    return rent ? [{ c, rent, share: (rent / SMIC_NET) * 100 }] : [];
  });
  const ok = rows.filter((r) => r.rent <= third);
  const tooDear = rows.length - ok.length;
  const outOfTen = Math.round((tooDear / rows.length) * 10);
  const overHalf = rows.filter((r) => r.rent > SMIC_NET / 2);
  const overAll = rows.filter((r) => r.rent >= SMIC_NET).sort((a, b) => b.rent - a.rent);

  const big = rows.filter((r) => (r.c.population ?? 0) >= 100_000);
  const bigOk = big.filter((r) => r.rent <= third);
  const bigCheapest = [...big].sort((a, b) => a.rent - b.rent || a.c.name.localeCompare(b.c.name, "fr"));
  const bigTop = [...big].sort((a, b) => (b.c.population ?? 0) - (a.c.population ?? 0)).slice(0, 12);

  const okByPop = [...ok].sort((a, b) => (b.c.population ?? 0) - (a.c.population ?? 0));
  const okSmall = ok.filter((r) => (r.c.population ?? 0) < 50_000).length;
  const okRegions = new Map<string, number>();
  for (const r of ok) if (r.c.region) okRegions.set(r.c.region, (okRegions.get(r.c.region) ?? 0) + 1);
  const topRegions = [...okRegions.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr")).slice(0, 3);
  const cheapest = [...rows].sort((a, b) => a.rent - b.rent || a.c.name.localeCompare(b.c.name, "fr"));
  const paris = rows.find((r) => r.c.slug === "paris");

  const headline = `Au SMIC, un T2 est trop cher dans ${outOfTen} villes sur 10`;

  return {
    slug: "smic-loyer-t2-villes",
    kind: "etude",
    emoji: "💶",
    publishedAt: "2027-01-01T12:30:00+01:00",
    title: headline,
    metaTitle: `SMIC 2027 : un T2 trop cher dans ${outOfTen} villes sur 10`,
    description: `Avec ${int(SMIC_NET)} € net, un tiers du salaire fait ${int(third)} € de loyer. Sur ${rows.length} villes, ${ok.length} seulement ont un T2 à ce prix. La liste des villes où ça passe.`,
    figure: { value: `${ok.length} sur ${rows.length}`, label: "villes où un T2 tient dans un tiers du SMIC" },
    lead: `Le SMIC net est à ${euro(SMIC_NET)} par mois depuis le ${SMIC_SINCE}, et il ne bouge pas au 1er janvier 2027 en métropole. La règle des bailleurs, un loyer d'un tiers du salaire au plus, laisse donc ${euro(third)} pour se loger. Nous avons comparé ce montant au loyer moyen d'un T2 dans les ${rows.length} villes du site : il suffit dans ${ok.length} villes, et dans aucune ville de plus de 100 000 habitants.`,
    blocks: [
      {
        type: "stats",
        items: [
          { value: euro(third), label: "le loyer maximum au SMIC avec la règle du tiers" },
          { value: `${ok.length}`, label: `villes sur ${rows.length} où le T2 moyen passe` },
          { value: `${overHalf.length}`, label: "villes où le T2 prend plus de la moitié du SMIC" },
        ],
      },
      { type: "h2", id: "regle-du-tiers", text: `La règle du tiers ferme la porte de ${outOfTen} villes sur 10` },
      {
        type: "p",
        text: `Un propriétaire ou une agence demande en général un revenu égal à trois fois le loyer. Ce n'est pas une loi, c'est un usage, mais il décide de qui obtient les clés. Avec un seul SMIC, sans garant et sans aide, le dossier ne passe que si le loyer reste sous ${euro(third)}. Dans **${tooDear} des ${rows.length} villes** que nous suivons, le loyer moyen d'un T2 est au-dessus.`,
      },
      {
        type: "p",
        text: `L'écart n'est pas mince. Dans ${overHalf.length} villes, ce même T2 coûte plus de la moitié du salaire. ${overAll.length > 0 ? `Dans ${overAll.length === 1 ? "une ville" : `${overAll.length} villes`}, ${andList(overAll.map((r) => r.c.name))}, le loyer moyen (${andList(overAll.map((r) => euro(r.rent)))}) atteint ou dépasse le SMIC entier.` : ""}${paris ? ` À Paris, le T2 moyen représente ${pct(paris.share)} d'un SMIC.` : ""}`,
      },
      { type: "h2", id: "grandes-villes", text: "Aucune grande ville ne passe" },
      {
        type: "p",
        text:
          bigOk.length === 0
            ? `Sur les ${big.length} villes de plus de 100 000 habitants du site, aucune n'a un T2 moyen sous ${euro(third)}. Les moins chères, ${andList(bigCheapest.slice(0, 3).map((r) => `${r.c.name} (${euro(r.rent)})`))}, demandent déjà ${pct(bigCheapest[0].share)} du salaire ou plus. Avec un seul SMIC dans une grande ville, il reste la colocation, un studio, le logement social, ou un logement plus loin.`
            : `Sur les ${big.length} villes de plus de 100 000 habitants du site, ${bigOk.length} seulement ont un T2 moyen sous ${euro(third)} : ${andList(bigOk.map((r) => r.c.name))}.`,
      },
      {
        type: "table",
        caption: "Le T2 moyen dans les douze plus grandes villes, en part d'un SMIC net",
        head: ["Ville", "Loyer T2", "Part du SMIC"],
        right: [1, 2],
        rows: bigTop.map((r) => [cityCell(r.c), euro(r.rent), pct(r.share)]),
        note: "Villes classées par population. Loyers estimés de nos fiches ville, hors aides au logement.",
      },
      { type: "h2", id: "ou-ca-passe", text: `Les ${ok.length} villes où un SMIC suffit` },
      {
        type: "p",
        text: `Elles ont un point commun, la taille : ${okSmall} sur ${ok.length} ont moins de 50 000 habitants, et la plus peuplée, ${okByPop[0].c.name}, en compte ${int(okByPop[0].c.population ?? 0)}. ${topRegions.length > 0 ? `${andList(topRegions.map(([r, n]) => `${r} (${n})`))} en comptent le plus.` : ""} Le loyer le plus bas du site est à ${cheapest[0].c.name}, ${euro(cheapest[0].rent)} pour un T2. Un loyer bas ne dit pas tout : avant de signer, regardez l'emploi et les transports sur la fiche de la ville.`,
      },
      {
        type: "table",
        caption: `Les quinze plus peuplées des ${ok.length} villes où le T2 moyen tient dans un tiers du SMIC`,
        head: ["Ville", "Région", "Loyer T2", "Part du SMIC"],
        right: [2, 3],
        rows: okByPop.slice(0, 15).map((r) => [cityCell(r.c), r.c.region ?? "", euro(r.rent), pct(r.share)]),
        note: `La liste complète des ${ok.length} villes se lit dans le classement des villes les moins chères.`,
      },
      {
        type: "callout",
        title: "Ce que ce calcul ne compte pas",
        text: "Les aides au logement (APL, ALS), qui peuvent ramener le reste à payer sous le tiers. La prime d'activité. Le logement social, dont les loyers sont plafonnés. Un deuxième salaire dans le foyer. Nous comparons un loyer de marché à un seul SMIC, parce que c'est le calcul que fait un bailleur privé devant un dossier.",
      },
    ],
    question: "Et chez vous, quelle part de votre salaire part dans le loyer ?",
    method: [
      `SMIC mensuel net pour 35 heures : ${euro(SMIC_NET)} depuis le ${SMIC_SINCE} (montant indicatif publié par Service-Public, le net exact dépend des cotisations de l'entreprise).`,
      `Loyer : loyer mensuel moyen d'un T2 de chacune de nos ${rows.length} fiches ville, estimé à partir des observatoires des loyers. C'est une moyenne par ville : un quartier peut être nettement au-dessus ou en dessous.`,
      "Seuil : un tiers du revenu net, l'usage des bailleurs et des assurances loyers impayés. Ce n'est pas une règle légale.",
      "Les chiffres de cette page sont recalculés à chaque mise à jour des loyers du site.",
    ],
    sources: [
      { label: "Service-Public : revalorisation du SMIC au 1er décembre 2026", href: SMIC_SOURCE },
      { label: "Notre méthode et nos sources de loyers", href: "/methode" },
    ],
    related: [
      { label: "Le classement des villes les moins chères", href: "/classements/villes-moins-cheres" },
      { label: "Calculer votre coût de vie réel dans une ville", href: "/calculateur-cout-reel" },
      { label: "Louer ou acheter : le calcul ville par ville", href: "/louer-ou-acheter" },
    ],
  };
}
