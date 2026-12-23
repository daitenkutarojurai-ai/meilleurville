// Palmarès 2027 par département : deux CSV et les 102 paragraphes locaux du kit presse.
//   npx tsx scripts/export-presse-palmares.ts
// Sort : public/presse/palmares-2027-par-departement-mavilleideale.csv
//        public/presse/classement-mavilleideale-2027.csv (rangs avec ex æquo, France et département)
//        docs/seo/kits-presse/2027-palmares-paragraphes-par-departement.md
// À relancer après toute retouche de notes ou de loyers. Même calcul que /departements et /presse.
import { writeFileSync } from "node:fs";
import { CITIES_SEED } from "../data/cities-seed";
import { palmaresDepartements, rankIn, type PalmaresCity } from "../lib/palmares-departements";
import { inDepartement } from "../lib/place-prep";
import { fr1, joinFr } from "../lib/serp-lead";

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

/** Dans une phrase locale, « Saint-Pierre (La Réunion) » se lit « Saint-Pierre ». */
const short = (name: string) => name.replace(/ \([^)]*\)$/, "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const rent = (c: PalmaresCity) => (c.rentT2 ? `${c.rentT2.toLocaleString("fr-FR").replace(/\s/g, " ")} €` : "non estimé");
const para = all.map((d) => {
  const where = cap(inDepartement(d.dept));
  const [a] = d.leaders;
  const others = d.next.map((c) => `${short(c.name)} (${fr1(c.score)})`);
  const suite = others.length ? ` ${others.length > 1 ? "Suivent" : "Vient ensuite"} ${joinFr(others)}.` : "";
  let text: string;
  if (d.count === 1) {
    text = `${where}, une seule ville est suivie : ${short(a.name)}, notée ${fr1(a.score)}/10. Il n'y a donc pas de classement à annoncer.`;
  } else if (d.leaders.length > 1) {
    text = `${where}, la première place est partagée : ${joinFr(d.leaders.map((c) => short(c.name)))} obtiennent ${fr1(a.score)}/10, sur ${d.count} villes suivies.${suite} Loyer estimé d'un T2 : ${joinFr(d.leaders.map((c) => `${rent(c)} pour ${short(c.name)}`))}.`;
  } else {
    text = `${where}, ${short(a.name)} arrive en tête des ${d.count} villes suivies, avec ${fr1(a.score)}/10.${suite} Meilleure note de ${short(a.name)} : ${a.best.label} (${fr1(a.best.score)}). La plus basse : ${a.worst.label} (${fr1(a.worst.score)}). Loyer estimé d'un T2 : ${rent(a)}.`;
  }
  return `### ${d.num} · ${d.dept}\n\n${text}\n\nhttps://www.mavilleideale.fr/departements/${d.slug}\n`;
});
writeFileSync(
  "docs/seo/kits-presse/2027-palmares-paragraphes-par-departement.md",
  `# Palmarès 2027 : un paragraphe prêt à coller par département\n\nFichier généré par \`npx tsx scripts/export-presse-palmares.ts\`, ne pas corriger à la main.\nLe kit (communiqué, méthode, cibles, message d'envoi) est dans \`2027-01-palmares-par-departement.md\`.\n\n${para.join("\n")}`,
);
console.log(`${all.length} départements, ${ranked.length} villes`);
