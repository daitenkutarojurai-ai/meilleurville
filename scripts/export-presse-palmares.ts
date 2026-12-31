// Palmarès 2027 par département : deux CSV et les 102 paragraphes locaux du kit presse.
//   npx tsx scripts/export-presse-palmares.ts
// Sort : public/presse/palmares-2027-par-departement-mavilleideale.csv
//        public/presse/classement-mavilleideale-2027.csv (rangs avec ex æquo, France et département)
//        docs/seo/kits-presse/2027-palmares-paragraphes-par-departement.md
// À relancer après toute retouche de notes ou de loyers. Même calcul que /departements et /presse.
import { writeFileSync } from "node:fs";
import { CITIES_SEED } from "../data/cities-seed";
import { palmaresDepartements, palmaresParagraph, rankIn, type PalmaresCity } from "../lib/palmares-departements";
import { fr1 } from "../lib/serp-lead";

const BOM = "\uFEFF";
const q = (s: string) => `"${s}"`;
const url = (slug: string) => `https://www.mavilleideale.fr/villes/${slug}`;
const all = palmaresDepartements();

const names = (l: PalmaresCity[]) => l.map((c) => c.name).join(" / ");
writeFileSync(
  "public/presse/palmares-2027-par-departement-mavilleideale.csv",
  BOM +
    [
      "numero,departement,region,villes_suivies,ville_en_tete,note_sur_10,rang_national,loyer_t2_estime,point_fort,point_faible,villes_suivantes,fiche_departement",
      ...all.map((d) =>
        [
          q(d.num), q(d.dept), q(d.region), d.count, q(names(d.leaders)), d.leaders[0].score.toFixed(1), d.leaders[0].nationalRank,
          q(d.leaders.map((c) => c.rentT2 ?? "").join(" / ")),
          q(d.leaders.map((c) => `${c.best.label} ${fr1(c.best.score)}`).join(" / ")),
          q(d.leaders.map((c) => `${c.worst.label} ${fr1(c.worst.score)}`).join(" / ")),
          q(d.next.map((c) => `${c.name} ${fr1(c.score)}`).join(" / ")),
          q(`https://www.mavilleideale.fr/departements/${d.slug}`),
        ].join(","),
      ),
    ].join("\n") + "\n",
);

const ranked = [...CITIES_SEED].sort((a, b) => b.scores.global - a.scores.global || a.name.localeCompare(b.name, "fr"));
const byDept = new Map<string, typeof ranked>();
for (const c of ranked) byDept.set(c.department, [...(byDept.get(c.department) ?? []), c]);
writeFileSync(
  "public/presse/classement-mavilleideale-2027.csv",
  BOM +
    [
      "rang_france,rang_departement,villes_suivies_departement,ville,departement,region,population,note_globale,qualite_de_vie,securite,cout,transports,nature,culture,ecoles,teletravail,fiche",
      ...ranked.map((c) => {
        const own = byDept.get(c.department)!;
        const s = c.scores;
        return [
          rankIn(c, ranked), rankIn(c, own), own.length, q(c.name), q(c.department), q(c.region), c.population ?? "",
          ...[s.global, s.life, s.safety, s.cost, s.transport, s.nature, s.culture, s.schools, s.remoteWork].map((n) => n.toFixed(1)),
          q(url(c.slug)),
        ].join(",");
      }),
    ].join("\n") + "\n",
);

const para = all.map(
  (d) => `### ${d.num} · ${d.dept}\n\n${palmaresParagraph(d)}\n\nhttps://www.mavilleideale.fr/departements/${d.slug}${d.count > 1 ? "#palmares-2027" : ""}\n`,
);
writeFileSync(
  "docs/seo/kits-presse/2027-palmares-paragraphes-par-departement.md",
  `# Palmarès 2027 : un paragraphe prêt à coller par département\n\nFichier généré par \`npx tsx scripts/export-presse-palmares.ts\`, ne pas corriger à la main.\nLe kit (communiqué, méthode, cibles, message d'envoi) est dans \`2027-01-palmares-par-departement.md\`.\n\n${para.join("\n")}`,
);
console.log(`${all.length} départements, ${ranked.length} villes`);
