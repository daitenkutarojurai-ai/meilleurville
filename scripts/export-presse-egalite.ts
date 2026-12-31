// Classement égalité femmes-hommes : le CSV du kit presse et le communiqué, calculés depuis lib/gender-equality.ts.
//   npx tsx --tsconfig tsconfig.json scripts/export-presse-egalite.ts
// Sort : public/presse/egalite-femmes-hommes-2027-mavilleideale.csv
//        docs/seo/kits-presse/2027-01-14-egalite-femmes-hommes.md
// À relancer après toute retouche de data/gender-equality.json ou des poids, et avant l'envoi à la presse.
import { writeFileSync } from "node:fs";
import { EQUALITY_PATH, EQUALITY_RELEASE_AT } from "../lib/fr-index-policy";
import { EQUALITY_MAYORS, EQUALITY_RANKED, EQUALITY_UNRANKED, EQUALITY_WEIGHTS } from "../lib/gender-equality";
import { equalityPress } from "../lib/gender-equality-press";

const BOM = "\uFEFF";
const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
const SITE = "https://www.mavilleideale.fr";
const sex = (v?: "F" | "M") => (v === "F" ? "femme" : v === "M" ? "homme" : "");

writeFileSync(
  "public/presse/egalite-femmes-hommes-2027-mavilleideale.csv",
  BOM +
    [
      "rang,ville,departement,region,population,note_sur_10,ecart_taux_emploi_points,ecart_temps_partiel_points,ecart_salaire_horaire_pct,maire,premier_adjoint,vice_presidentes_intercommunalite_pct,places_accueil_pour_100_enfants_moins_3_ans,distance_maternite_km,fiche_ville",
      ...EQUALITY_RANKED.map((r) =>
        [
          r.rank, q(r.city.name), q(r.city.department), q(r.city.region), r.city.population ?? "", r.total.toFixed(1),
          r.empGap.toFixed(1), r.ptGap.toFixed(1), r.raw.payGap.toFixed(1), sex(r.raw.mayor), sex(r.raw.deputy),
          r.raw.vpWomen == null ? "" : Math.round(r.raw.vpWomen), Math.round(r.raw.childcare), Math.round(r.raw.matKm * 10) / 10,
          q(`${SITE}/villes/${r.city.slug}`),
        ].join(","),
      ),
    ].join("\n") + "\n",
);

const p = equalityPress();
const day = new Date(EQUALITY_RELEASE_AT).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const md = `# Kit presse : égalité femmes-hommes, le classement des villes (sortie le ${day})

Fichier généré par \`scripts/export-presse-egalite.ts\` : ne pas le corriger à la main, relancer le script.
À envoyer par le propriétaire, après son accord sur chaque mail (\`contacts\`, règles dans ProjectsHQ/outreach). Aucune adresse personnelle ici.
La page s'ouvre seule le ${day} ; avant, elle est en ligne mais hors index. Envois à la presse à partir de cette date (décision du propriétaire, 31/12/2026). Le 8 mars, journée internationale des droits des femmes, est une seconde occasion : ne réécrire qu'aux rédactions qui ont répondu.

## Communiqué (version courte)

**${p.headline}**

${p.bullets.map((b) => `- ${b}`).join("\n")}

Méthode : ${p.method}

Ce que le classement ne mesure pas : ${p.limits}

Données : CSV complet \`/presse/egalite-femmes-hommes-2027-mavilleideale.csv\` (${EQUALITY_RANKED.length} villes, les huit chiffres par ville). Classement et méthode : \`${EQUALITY_PATH}\`. Reprise libre avec la mention « MaVilleIdéale » et un lien.

## Angle local

Chaque ligne du CSV donne un titre local : « ${p.localExample} ». Ne jamais écrire « de France » : le classement porte sur les ${EQUALITY_RANKED.length} villes classées du site (${EQUALITY_UNRANKED.length} autres ne le sont pas, le plus souvent faute d'un chiffre publié).

## Chiffres utiles

- Femmes maires : ${EQUALITY_MAYORS.women} sur ${EQUALITY_MAYORS.known} villes du site dont le maire est connu.
- Poids : emploi ${EQUALITY_WEIGHTS.employment} %, temps partiel ${EQUALITY_WEIGHTS.partTime} %, salaire ${EQUALITY_WEIGHTS.pay} %, maire ${EQUALITY_WEIGHTS.mayor} %, première adjointe ${EQUALITY_WEIGHTS.deputy} %, vice-présidentes ${EQUALITY_WEIGHTS.vicePresidents} %, accueil des moins de 3 ans ${EQUALITY_WEIGHTS.childcare} %, maternité ${EQUALITY_WEIGHTS.maternity} %.

## Cibles (types de médias)

1. Presse quotidienne régionale des villes en tête et en queue de classement, et des grandes villes : l'angle local se suffit.
2. Rubriques société et égalité des quotidiens nationaux.
3. Radios locales : format « chiffre du jour ».
4. Journalistes data : CSV réutilisable.
5. Associations et délégations locales aux droits des femmes : usage d'information, avec les réserves de méthode.
`;
writeFileSync("docs/seo/kits-presse/2027-01-14-egalite-femmes-hommes.md", md);
console.log(`${EQUALITY_RANKED.length} villes · ${p.headline}`);
