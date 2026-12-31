/**
 * Le communiqué du classement égalité femmes-hommes, calculé : la page /presse et le kit presse
 * (scripts/export-presse-egalite.ts) lisent le même texte, aucun chiffre n'est écrit à la main.
 */
import { andList, dec, int, median, ordinal, pct } from "@/lib/articles/format";
import { EQUALITY_MAYORS, EQUALITY_RANKED, EQUALITY_UNRANKED } from "@/lib/gender-equality";

const BIG = 200_000;

export function equalityPress() {
  const rows = EQUALITY_RANKED;
  const n = rows.length;
  const first = rows[0];
  const last = rows[n - 1];
  const big = rows.filter((r) => (r.city.population ?? 0) >= BIG);
  const bestBig = big[0];
  // Ex æquo : toutes les grandes villes au même rang sont citées, pas une au hasard.
  const bestBigs = big.filter((r) => r.rank === bestBig.rank);
  const bigLead =
    bestBigs.length > 1
      ? `${andList(bestBigs.map((r) => r.city.name))} premières grandes villes au ${ordinal(bestBig.rank)} rang`
      : `${bestBig.city.name} première grande ville au ${ordinal(bestBig.rank)} rang`;
  const behind = rows.filter((r) => r.empGap > 0).length;
  const medPay = median(rows.map((r) => r.raw.payGap));
  const far = rows.filter((r) => r.raw.matKm > 20).length;
  const top5 = rows.filter((r) => r.rank <= 5);
  const mayorShare = (EQUALITY_MAYORS.women / EQUALITY_MAYORS.known) * 100;

  return {
    headline: `Égalité femmes-hommes : ${first.city.name} en tête de ${n} villes, ${bigLead}`,
    bullets: [
      `Les mieux notées : ${andList(top5.map((r) => `${r.city.name} (${dec(r.total)}/10)`))}. La dernière : ${last.city.name} (${dec(last.total)}/10).`,
      `Aucune ville de plus de ${int(BIG)} habitants avant le ${ordinal(bestBig.rank)} rang : ${andList(big.slice(0, 4).map((r) => `${r.city.name} ${ordinal(r.rank)}`))}.`,
      `Dans ${behind} villes sur ${n}, le taux d'emploi des femmes est plus bas que celui des hommes. Dans la ville médiane, les femmes gagnent ${pct(medPay)} de moins par heure.`,
      `${EQUALITY_MAYORS.women} villes du site sur ${EQUALITY_MAYORS.known} ont une femme pour maire (${pct(mayorShare)}). ${far} villes classées sont à plus de 20 km d'une maternité.`,
    ],
    method: `huit chiffres publics par ville (écarts de taux d'emploi, de temps partiel et de salaire, femme maire, première adjointe, vice-présidentes de l'intercommunalité, places d'accueil pour les moins de 3 ans, distance à la maternité), notés sur 10 selon la place de la ville parmi les ${n} villes classées. Sources : Insee, répertoire national des élus, caisses d'allocations familiales. ${EQUALITY_UNRANKED.length} villes du site ne sont pas classées, le plus souvent faute d'un chiffre publié. Le classement porte sur les villes du site, pas sur toutes les communes de France.`,
    limits:
      "les violences. Les chiffres publiés comptent les plaintes, pas les faits : une ville où l'on porte plainte plus facilement aurait une plus mauvaise note. Ils sont affichés pour information, jamais notés.",
    bigLead,
    localExample: `${bestBig.city.name}, ${ordinal(bestBig.rank)} sur ${n} pour l'égalité entre les femmes et les hommes`,
  };
}
