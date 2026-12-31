import type { Article } from "@/lib/articles/types";
import { andList, cityCell, dec, int, median, ordinal, pct, points, quantile } from "@/lib/articles/format";
import { EQUALITY_PATH, EQUALITY_RELEASE_AT } from "@/lib/fr-index-policy";
import { EQUALITY_MAYORS, EQUALITY_RANKED, EQUALITY_SOURCES, EQUALITY_UNRANKED, EQUALITY_WEIGHTS, type EqualityRow } from "@/lib/gender-equality";

const BIG = 200_000;
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${dec(Math.abs(n))}`;
const pop = (r: EqualityRow) => r.city.population ?? 0;

/** Sort le jour où le classement devient public (lib/fr-index-policy.ts), pas avant. */
export function egaliteFemmesHommes(): Article {
  const rows = EQUALITY_RANKED;
  const n = rows.length;
  const first = rows[0];
  const last = rows[n - 1];
  const big = rows.filter((r) => pop(r) >= BIG);
  const bestBig = big[0];
  const worstBig = big[big.length - 1];
  // Ex æquo : toutes les grandes villes au même rang sont citées.
  const bestBigs = bestBig ? big.filter((r) => r.rank === bestBig.rank) : [];
  const bestBigNames = andList(bestBigs.map((r) => r.city.name));
  const paris = rows.find((r) => r.city.slug === "paris");
  const bigInTop = (k: number) => big.filter((r) => r.rank <= k).length;

  const behind = rows.filter((r) => r.empGap > 0).length;
  const medPay = median(rows.map((r) => r.raw.payGap));
  const byPay = [...rows].sort((a, b) => b.raw.payGap - a.raw.payGap);
  const wagesM = rows.flatMap((r) => (r.raw.wageM == null ? [] : [r.raw.wageM]));
  const q1 = quantile(wagesM, 0.25);
  const q3 = quantile(wagesM, 0.75);
  const gapRich = median(rows.filter((r) => (r.raw.wageM ?? 0) >= q3).map((r) => r.raw.payGap));
  const gapPoor = median(rows.filter((r) => r.raw.wageM != null && r.raw.wageM <= q1).map((r) => r.raw.payGap));

  const small = rows.filter((r) => pop(r) < 30_000);
  const medSmall = median(small.map((r) => r.exact));
  const medBig = median(big.map((r) => r.exact));
  const top20 = rows.filter((r) => r.rank <= 20);
  const top20Small = top20.filter((r) => pop(r) < 30_000).length;

  const womenMayorsRanked = rows.filter((r) => r.raw.mayor === "F").length;
  const mayorShare = (EQUALITY_MAYORS.women / EQUALITY_MAYORS.known) * 100;
  const far = rows.filter((r) => r.raw.matKm > 20);
  const farthest = [...rows].sort((a, b) => b.raw.matKm - a.raw.matKm)[0];
  const medCare = median(rows.map((r) => r.raw.childcare));

  const bigNames = andList(big.slice(0, 3).map((r) => `${r.city.name} (${ordinal(r.rank)})`));
  const headline =
    paris && bestBig && bestBig.rank > 20
      ? `Égalité femmes-hommes : ${first.city.name} fait mieux que toutes les grandes villes`
      : `Égalité femmes-hommes : ${first.city.name} en tête de ${n} villes`;

  return {
    slug: "egalite-femmes-hommes-classement-villes",
    kind: "classement",
    emoji: "⚖️",
    publishedAt: EQUALITY_RELEASE_AT,
    title: headline,
    metaTitle: `Égalité femmes-hommes : le classement de ${n} villes`,
    description: `Emploi, salaire, élues, crèches, maternité : ${n} villes notées. ${first.city.name} est première${bestBig ? `, ${bestBigNames} ${bestBigs.length > 1 ? "premières grandes villes" : "première grande ville"} au ${ordinal(bestBig.rank)} rang` : ""}.`,
    figure: { value: `${dec(first.total)}/10`, label: `la note de ${first.city.name}, première sur ${n} villes` },
    lead: `Où les femmes travaillent-elles autant que les hommes, pour un salaire proche, avec des élues aux commandes, des places d'accueil pour les enfants et une maternité à côté ? Nous avons noté ${n} villes sur huit chiffres publics. ${first.city.name} arrive en tête avec ${dec(first.total)}/10, ${last.city.name} ferme la marche avec ${dec(last.total)}/10.${bestBig ? (bestBigs.length > 1 ? ` Et les premières villes de plus de ${int(BIG)} habitants, ${bestBigNames}, ne sont que ${ordinal(bestBig.rank)}es ex æquo.` : ` Et la première ville de plus de ${int(BIG)} habitants, ${bestBig.city.name}, n'est que ${ordinal(bestBig.rank)}.`) : ""}`,
    blocks: [
      {
        type: "stats",
        items: [
          { value: `${behind} sur ${n}`, label: "villes où les femmes ont un taux d'emploi plus bas que les hommes" },
          { value: pct(medPay), label: "de salaire horaire en moins pour les femmes, dans la ville médiane" },
          { value: pct(mayorShare), label: `des villes du site ont une femme pour maire (${EQUALITY_MAYORS.women} sur ${EQUALITY_MAYORS.known})` },
        ],
      },
      { type: "h2", id: "le-classement", text: `${first.city.name} devant, ${last.city.name} derrière` },
      {
        type: "p",
        text: `À ${first.city.name}, le taux d'emploi des femmes est à ${points(first.empGap)} de celui des hommes, l'écart de salaire est de ${pct(first.raw.payGap, 1)}, ${first.raw.mayor === "F" ? "la ville est dirigée par une femme" : "le maire est un homme"} et la maternité est ${first.raw.matKm < 1 ? "sur place" : `à ${int(first.raw.matKm)} km`}. À ${last.city.name}, l'écart d'emploi monte à ${points(last.empGap)} et l'écart de salaire à ${pct(last.raw.payGap, 1)}.`,
      },
      {
        type: "table",
        caption: `Les quinze premières villes sur ${n}`,
        head: ["Rang", "Ville", "Note", "Emploi", "Salaire", "Maire"],
        right: [0, 2, 3, 4],
        rows: rows.slice(0, 15).map((r) => [`${r.rank}`, cityCell(r.city), dec(r.total), `${signed(-r.empGap)} pt`, `${signed(-r.raw.payGap)} %`, r.raw.mayor === "F" ? "Femme" : "Homme"]),
        note: "Emploi : écart de taux d'emploi des femmes par rapport aux hommes, en points. Salaire : écart de salaire net horaire, en %.",
      },
      { type: "h2", id: "grandes-villes", text: "Les grandes villes ne donnent pas l'exemple" },
      {
        type: "p",
        text: `${bigInTop(50) === 0 ? `Aucune des ${big.length} villes de plus de ${int(BIG)} habitants n'entre dans les 50 premières.` : `${bigInTop(50)} des ${big.length} villes de plus de ${int(BIG)} habitants entrent dans les 50 premières.`} Les mieux placées sont ${bigNames}${worstBig ? `, la dernière est ${worstBig.city.name} (${ordinal(worstBig.rank)})` : ""}.${paris ? ` Paris est ${ordinal(paris.rank)} : très bien servie en places d'accueil et en maternités, mais avec un écart de salaire de ${pct(paris.raw.payGap, 1)}.` : ""}${top20Small > 0 ? ` À l'inverse, ${top20Small} des ${top20.length} premières villes ont moins de 30 000 habitants.` : ""}${medSmall > medBig ? ` La note médiane des villes de moins de 30 000 habitants (${dec(medSmall)}) dépasse celle des grandes (${dec(medBig)}).` : ""}`,
      },
      {
        type: "table",
        caption: `Les ${big.length} villes de plus de ${int(BIG)} habitants`,
        head: ["Rang", "Ville", "Note", "Emploi", "Salaire", "Accueil 0-3 ans"],
        right: [0, 2, 3, 4, 5],
        rows: big.map((r) => [`${r.rank}`, cityCell(r.city), dec(r.total), `${signed(-r.empGap)} pt`, `${signed(-r.raw.payGap)} %`, `${int(r.raw.childcare)}`]),
        note: "Accueil : places pour 100 enfants de moins de 3 ans.",
      },
      { type: "h2", id: "salaire", text: "Plus la ville est riche, plus l'écart de salaire est large" },
      {
        type: "p",
        text: `C'est le chiffre qui pèse le plus dans la note (${EQUALITY_WEIGHTS.pay} %), et c'est celui qui punit les villes aisées. ${gapRich > gapPoor ? `Dans le quart des villes où les hommes sont les mieux payés, les femmes gagnent ${pct(gapRich, 1)} de moins par heure. Dans le quart où ils sont les moins bien payés, l'écart tombe à ${pct(gapPoor, 1)}.` : `L'écart médian est de ${pct(medPay, 1)}.`} L'écart le plus large est à ${byPay[0].city.name} (${pct(byPay[0].raw.payGap, 1)}). Ce chiffre ne compare pas deux personnes au même poste : il compare toutes les salariées et tous les salariés qui habitent la ville, quel que soit leur métier.`,
      },
      { type: "h2", id: "pouvoir-et-services", text: "Peu de femmes maires, et parfois une maternité loin" },
      {
        type: "p",
        text: `Sur les ${EQUALITY_MAYORS.known} villes du site dont le maire est connu, ${EQUALITY_MAYORS.women} sont dirigées par une femme, soit ${pct(mayorShare)}. Parmi les villes classées, elles sont ${womenMayorsRanked}. Les conseils municipaux, eux, sont paritaires parce que la loi l'impose : c'est au sommet que l'écart reste.`,
      },
      {
        type: "p",
        text: `Côté services, la ville médiane offre ${int(medCare)} places d'accueil pour 100 enfants de moins de 3 ans. ${far.length > 0 ? `${far.length} villes classées sont à plus de 20 km d'une maternité, et la plus éloignée, ${farthest.city.name}, à ${int(farthest.raw.matKm)} km.` : "Aucune ville classée n'est à plus de 20 km d'une maternité."}`,
      },
      {
        type: "callout",
        title: "Ce que ce classement ne mesure pas",
        text: "Les violences ne sont pas notées : les chiffres publiés comptent les plaintes, pas les faits, et une ville où l'on porte plainte plus facilement aurait une plus mauvaise note. Les noms de rues, l'entrepreneuriat des femmes et le harcèlement de rue n'ont pas de source publique fiable pour chaque ville.",
      },
    ],
    question: "Votre ville est-elle bien placée, et est-ce que ça correspond à ce que vous vivez ? Quel critère manque, selon vous ?",
    method: [
      `Huit chiffres publics par ville, en quatre familles : emploi (écart de taux d'emploi ${EQUALITY_WEIGHTS.employment} %, écart de temps partiel ${EQUALITY_WEIGHTS.partTime} %), salaire (${EQUALITY_WEIGHTS.pay} %), pouvoir local (femme maire ${EQUALITY_WEIGHTS.mayor} %, première adjointe ${EQUALITY_WEIGHTS.deputy} %, vice-présidentes de l'intercommunalité ${EQUALITY_WEIGHTS.vicePresidents} %), services (accueil des moins de 3 ans ${EQUALITY_WEIGHTS.childcare} %, distance à la maternité ${EQUALITY_WEIGHTS.maternity} %).`,
      `Chaque chiffre donne une note sur 10 selon la place de la ville parmi les ${n} villes classées. Un écart en faveur des femmes ne rapporte pas plus qu'une égalité.`,
      `${EQUALITY_UNRANKED.length} villes du site ne sont pas classées, le plus souvent parce qu'un chiffre n'est pas publié pour les communes de moins de 10 000 habitants.`,
      "Le classement porte sur les villes du site, pas sur toutes les communes de France.",
    ],
    sources: [...EQUALITY_SOURCES.slice(0, 5), { label: "Le classement complet et sa méthode", href: EQUALITY_PATH }],
    related: [
      { label: `Le classement complet des ${n} villes`, href: EQUALITY_PATH },
      { label: `La fiche de ${first.city.name}`, href: `/villes/${first.city.slug}` },
      { label: "Tous les classements", href: "/classements" },
    ],
  };
}
