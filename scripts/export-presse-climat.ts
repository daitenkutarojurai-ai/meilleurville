// Tableau presse « chaleur 2040 » : une ligne par ville (juillet moyen actuel, projection ARPEGE par macro-région),
// triées par jours > 30 °C projetés, + synthèse par département.
//   npx tsx scripts/export-presse-climat.ts
// Sort : public/presse/chaleur-2040-villes-mavilleideale.csv et chaleur-2040-par-departement-mavilleideale.csv
import { writeFileSync } from "node:fs";
import { CITIES_SEED } from "../data/cities-seed";
import { projectClimate2040 } from "../lib/climate-2040";

const rows = CITIES_SEED.filter((c) => c.avgTempJuly != null && c.latitude > 40) // métropole + Corse (DROM exclus : autre climat)
  .map((c) => ({ c, p: projectClimate2040(c) }))
  .sort((a, b) => b.p.projectedDays30C - a.p.projectedDays30C || a.c.name.localeCompare(b.c.name, "fr"));

const q = (s: string) => `"${s}"`;
const head = "ville,departement,region,juillet_moyen_actuel_c,juillet_moyen_2040_c,jours_sup_30c_actuel,jours_sup_30c_2040,nuits_tropicales_actuel,nuits_tropicales_2040,zone_projection,score_global,fiche";
const lines = rows.map(({ c, p }) => [q(c.name), q(c.department), q(c.region), p.currentJulyC, p.projectedJulyC, p.currentDays30C, p.projectedDays30C,
  p.currentTropicalNights, p.projectedTropicalNights, q(p.macroRegion.label), c.scores.global.toFixed(2), q(`https://www.mavilleideale.fr/villes/${c.slug}/climat`)].join(","));
writeFileSync("public/presse/chaleur-2040-villes-mavilleideale.csv", "﻿" + head + "\n" + lines.join("\n") + "\n");

const byDep = new Map<string, typeof rows>();
for (const r of rows) byDep.set(r.c.department, [...(byDep.get(r.c.department) ?? []), r]);
const dHead = "departement,villes_suivies,ville_la_plus_chaude_2040,jours_sup_30c_2040,ville_la_moins_chaude_2040,jours_sup_30c_2040_min,jours_sup_30c_2040_median";
const dLines = [...byDep.entries()].sort((a, b) => a[0].localeCompare(b[0], "fr")).map(([d, rs]) => {
  const v = rs.map((r) => r.p.projectedDays30C).sort((a, b) => a - b);
  const med = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
  return [q(d), rs.length, q(rs[0].c.name), rs[0].p.projectedDays30C, q(rs[rs.length - 1].c.name), rs[rs.length - 1].p.projectedDays30C, med].join(",");
});
writeFileSync("public/presse/chaleur-2040-par-departement-mavilleideale.csv", "﻿" + dHead + "\n" + dLines.join("\n") + "\n");

const d = rows.map((r) => r.p.projectedDays30C).sort((a, b) => a - b);
console.log("villes", rows.length, "deps", byDep.size, "médiane j>30 2040", d[Math.floor(d.length / 2)], "max", d[d.length - 1], "min", d[0]);
console.log(">=50:", d.filter((x) => x >= 50).length, ">=30:", d.filter((x) => x >= 30).length, "<15:", d.filter((x) => x < 15).length);
console.log("top:", rows.slice(0, 8).map((r) => `${r.c.name} (${r.c.department}) ${r.p.currentDays30C}->${r.p.projectedDays30C} nuits ${r.p.projectedTropicalNights}`).join(" | "));
console.log("bas:", rows.slice(-6).map((r) => `${r.c.name} ${r.p.projectedDays30C}`).join(" | "));
const zones = new Map<string, number[]>();
for (const r of rows) zones.set(r.p.macroRegion.label, [...(zones.get(r.p.macroRegion.label) ?? []), r.p.projectedDays30C]);
console.log([...zones.entries()].map(([k, v]) => `${k}:${v.length}v ${Math.min(...v)}-${Math.max(...v)}`).join(" ; "));
const big = rows.filter((r) => (r.c.population ?? 0) >= 100000);
console.log("≥100k:", big.slice(0, 6).map((r) => `${r.c.name} ${r.p.projectedDays30C}`).join(" | "), "...", big.slice(-3).map((r) => `${r.c.name} ${r.p.projectedDays30C}`).join(" | "), big.length);
const hot = rows.filter((r) => r.p.projectedDays30C >= 50 && r.c.scores.global >= 6).slice(0,5);
console.log("chaud & bon score:", hot.map((r) => `${r.c.name} ${r.p.projectedDays30C} (${r.c.scores.global.toFixed(1)})`).join(" | "));
