#!/usr/bin/env node
/**
 * Distance à la MER OUVERTE, en kilomètres, pour chacune des villes du seed.
 *
 * POURQUOI
 * `lib/city-match.ts` décidait « bord de mer » sur les tags de caractère et un
 * repli `elevation <= 15 m`. Les deux se trompent, et pas à la marge : le test
 * de tag comparait par sous-chaîne, donc « sport » contient « port » et
 * Grenoble, Clermont-Ferrand, Saint-Étienne et Tarbes étaient des villes
 * côtières, tout comme « côte-d'or » et « porte des alpes » ; le repli par
 * altitude promouvait tous les ports fluviaux (Nantes, Bordeaux, Rouen,
 * Libourne, Les Andelys). Un lecteur ne peut pas vérifier un tag, mais il
 * vérifie une distance en une seconde.
 *
 * MÉTHODE
 * Natural Earth 10m ocean (domaine public, aucune clé) est rastérisé en mer /
 * terre sur une grille de 0,01° (~1,1 km). Deux passes :
 *   1. pour chaque cellule d'eau, la terre la plus proche ;
 *   2. pour chaque cellule, la plus proche cellule d'eau dont la distance à la
 *      terre dépasse OPEN_SEA_CLEARANCE_KM.
 * La distance est orthodromique (ligne droite), jamais une somme de pas de grille.
 * Le second passage est ce qui distingue la mer d'un fleuve : la Garonne à
 * Bordeaux fait 500 m de large, la Loire à Nantes autant. Mesurer la distance
 * à l'eau salée la plus proche donnerait 7 km à Bordeaux — il est à une heure
 * de l'océan. Le seuil de largeur écarte les chenaux et garde les baies, les
 * rades et les îles (Ré, Quiberon, Noirmoutier, tous les DROM).
 *
 *   node scripts/city-coast.mjs           # écrit data/city-coast.json
 *   node scripts/city-coast.mjs --check   # recalcule, compare, n'écrit rien
 *   node scripts/city-coast.mjs --debug   # + un échantillon de villes témoins
 */
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const CACHE = path.join(ROOT, ".cache", "city-coast");
const SRC = path.join(CACHE, "ne_10m_ocean.geojson");
const OUT = path.join(ROOT, "data", "city-coast.json");
const URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_ocean.geojson";

const CHECK = process.argv.includes("--check");
const DEBUG = process.argv.includes("--debug");

const STEP = 0.01; // ~1,1 km en latitude
const KM_PER_DEG_LAT = 111.32;
// Une cellule d'eau compte comme mer ouverte si elle est à plus de 2 km de
// toute terre — donc au milieu d'un plan d'eau d'au moins 4 km de large. Un
// fleuve n'y arrive jamais, un estuaire ouvert oui.
const OPEN_SEA_CLEARANCE_KM = 2;

// Une zone par masse continentale : rastériser tout le globe pour six îles
// coûterait cent fois plus cher pour le même résultat.
const ZONES = [
  { id: "metropole", lat: [41.0, 51.7], lng: [-5.8, 10.0] },
  { id: "guadeloupe", lat: [15.6, 16.7], lng: [-62.0, -60.8] },
  { id: "martinique", lat: [14.3, 15.1], lng: [-61.4, -60.6] },
  { id: "guyane", lat: [1.9, 6.1], lng: [-54.9, -51.3] },
  { id: "reunion", lat: [-21.6, -20.7], lng: [55.0, 56.0] },
  { id: "mayotte", lat: [-13.2, -12.5], lng: [44.8, 45.5] },
];

function loadOceanRings() {
  if (!existsSync(SRC)) {
    mkdirSync(CACHE, { recursive: true });
    console.log("téléchargement du polygone océan Natural Earth 10m…");
    execFileSync("curl", ["-sSL", "--max-time", "300", "-o", SRC, URL], { stdio: "inherit" });
  }
  const gj = JSON.parse(readFileSync(SRC, "utf8"));
  const rings = [];
  for (const f of gj.features) {
    const g = f.geometry;
    if (!g) continue;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
    for (const poly of polys) for (const ring of poly) rings.push(ring);
  }
  return rings;
}

/** Remplissage par balayage : une ligne de latitude, les croisements triés, on
 *  remplit entre les paires. C'est le point-dans-polygone fait une fois par
 *  ligne au lieu d'une fois par cellule. */
function rasterizeWater(rings, zone) {
  const [lat0, lat1] = zone.lat;
  const [lng0, lng1] = zone.lng;
  const rows = Math.round((lat1 - lat0) / STEP);
  const cols = Math.round((lng1 - lng0) / STEP);
  const water = new Uint8Array(rows * cols);

  // Les segments sont indexés par bande de latitude pour ne pas re-parcourir
  // le monde entier à chaque ligne.
  const buckets = new Map();
  const BAND = 1; // degré
  for (const ring of rings) {
    for (let i = 1; i < ring.length; i++) {
      const [xa, ya] = ring[i - 1];
      const [xb, yb] = ring[i];
      if (ya === yb) continue;
      const loY = Math.min(ya, yb);
      const hiY = Math.max(ya, yb);
      if (hiY < lat0 || loY > lat1) continue;
      // Pas de filtre en longitude : la parité d'une ligne de balayage se
      // compte depuis le bord du monde. Écarter les croisements à l'ouest de
      // la fenêtre inverse mer et terre à l'intérieur (Toulouse ressortait à
      // 0 km de la mer).
      for (let b = Math.floor(loY / BAND); b <= Math.floor(hiY / BAND); b++) {
        let arr = buckets.get(b);
        if (!arr) buckets.set(b, (arr = []));
        arr.push([xa, ya, xb, yb]);
      }
    }
  }

  const xs = [];
  for (let r = 0; r < rows; r++) {
    const lat = lat0 + (r + 0.5) * STEP;
    const segs = buckets.get(Math.floor(lat / BAND)) ?? [];
    xs.length = 0;
    for (const [xa, ya, xb, yb] of segs) {
      if (lat < Math.min(ya, yb) || lat >= Math.max(ya, yb)) continue;
      xs.push(xa + ((lat - ya) / (yb - ya)) * (xb - xa));
    }
    if (xs.length < 2) continue;
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const cA = Math.ceil((xs[i] - lng0) / STEP - 0.5);
      const cB = Math.floor((xs[i + 1] - lng0) / STEP - 0.5);
      for (let c = Math.max(0, cA); c <= Math.min(cols - 1, cB); c++) water[r * cols + c] = 1;
    }
  }
  return { water, rows, cols, lat0, lng0 };
}

const RAD = Math.PI / 180;

/** Distance orthodromique (km) entre les centres de deux cellules. */
function cellDistanceKm(grid, i, j) {
  const { cols, lat0, lng0 } = grid;
  const lat = (k) => (lat0 + (Math.floor(k / cols) + 0.5) * STEP) * RAD;
  const lng = (k) => (lng0 + ((k % cols) + 0.5) * STEP) * RAD;
  const la = lat(i), lb = lat(j);
  const h = Math.sin((lb - la) / 2) ** 2 + Math.cos(la) * Math.cos(lb) * Math.sin((lng(j) - lng(i)) / 2) ** 2;
  return 2 * 180 / Math.PI * KM_PER_DEG_LAT * Math.asin(Math.sqrt(h));
}

/** Pour chaque cellule, l'indice de la source la plus proche (-1 si aucune), en
 *  deux passes. On propage la SOURCE, pas une longueur : additionner des pas sur
 *  8 directions allongeait les trajets obliques de 8 % au plus (Colmar à 439 km
 *  de la mer au lieu de 420, HQ-102). La distance se mesure ensuite en ligne
 *  droite jusqu'à cette source. */
function nearestSource(grid, seed) {
  const { rows, cols, lat0 } = grid;
  const near = new Int32Array(rows * cols);
  for (let i = 0; i < near.length; i++) near[i] = seed(i) ? i : -1;

  // Comparaison en plan local, à la latitude moyenne entre cellule et source :
  // suffisant pour choisir la source, et bien moins cher que l'orthodromie.
  const cosLat = Float64Array.from({ length: 2 * rows }, (_, k) => Math.cos((lat0 + (k / 2 + 0.5) * STEP) * RAD));
  const d2 = (r, c, j) => {
    const rj = (j / cols) | 0;
    const dx = (c - (j - rj * cols)) * cosLat[r + rj];
    return (r - rj) * (r - rj) + dx * dx;
  };
  const visit = (r, c, neighbours) => {
    const i = r * cols + c;
    if (near[i] === i) return;
    let best = near[i] < 0 ? Infinity : d2(r, c, near[i]);
    for (const [dr, dc] of neighbours) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) continue;
      const j = near[rr * cols + cc];
      if (j < 0 || j === near[i]) continue;
      const v = d2(r, c, j);
      if (v < best) { best = v; near[i] = j; }
    }
  };
  // Chaque ligne est balayée dans les deux sens, à l'aller comme au retour.
  const down = [[-1, -1], [-1, 0], [-1, 1], [0, -1]];
  const up = [[1, -1], [1, 0], [1, 1], [0, 1]];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) visit(r, c, down);
    for (let c = cols - 1; c >= 0; c--) visit(r, c, [[0, 1]]);
  }
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = cols - 1; c >= 0; c--) visit(r, c, up);
    for (let c = 0; c < cols; c++) visit(r, c, [[0, -1]]);
  }
  return near;
}

async function main() {
  const rings = loadOceanRings();
  console.log(`océan : ${rings.length.toLocaleString("fr-FR")} anneaux`);

  const { CITIES_SEED } = await import("../data/cities-seed.ts");

  const out = {};
  for (const zone of ZONES) {
    const cities = CITIES_SEED.filter(
      (c) =>
        c.latitude >= zone.lat[0] && c.latitude <= zone.lat[1] &&
        c.longitude >= zone.lng[0] && c.longitude <= zone.lng[1],
    );
    if (cities.length === 0) continue;

    const grid = rasterizeWater(rings, zone);
    const { water, rows, cols, lat0, lng0 } = grid;
    const land = nearestSource(grid, (i) => water[i] === 0);
    const openSea = nearestSource(
      grid,
      (i) => water[i] === 1 && (land[i] < 0 || cellDistanceKm(grid, i, land[i]) >= OPEN_SEA_CLEARANCE_KM),
    );

    for (const c of cities) {
      const r = Math.min(rows - 1, Math.max(0, Math.floor((c.latitude - lat0) / STEP)));
      const col = Math.min(cols - 1, Math.max(0, Math.floor((c.longitude - lng0) / STEP)));
      // La cellule « mer ouverte » la plus proche est par construction à
      // OPEN_SEA_CLEARANCE_KM du rivage : sans ce retrait, une ville les pieds
      // dans l'eau afficherait 2 km. On mesure la distance au rivage de la mer
      // ouverte, pas à son milieu.
      const cell = r * cols + col;
      if (openSea[cell] < 0) throw new Error(`aucune mer ouverte dans la zone ${zone.id}`);
      const d = cellDistanceKm(grid, cell, openSea[cell]) - OPEN_SEA_CLEARANCE_KM;
      out[c.slug] = Math.max(0, Math.round(d * 10) / 10);
    }
    console.log(`${zone.id.padEnd(11)} ${String(cities.length).padStart(3)} villes · grille ${rows}×${cols}`);
  }

  const missing = CITIES_SEED.filter((c) => out[c.slug] == null);
  if (missing.length) throw new Error(`hors zone : ${missing.map((c) => c.slug).join(", ")}`);

  const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
  const body = JSON.stringify(sorted) + "\n";

  if (DEBUG) {
    const sample = ["nice","marseille","la-rochelle","bordeaux","begles","nantes","reze","rouen","arles","libourne","saint-laurent-du-maroni","ile-de-re","quiberon","noirmoutier","vannes","quimper","caen","rochefort","paris","lyon","grenoble","clermont-ferrand","toulouse","strasbourg","fort-de-france","mamoudzou","saint-denis-reunion","cayenne","istres","le-tampon"];
    for (const s of sample) console.log(`  ${s.padEnd(26)} ${sorted[s] ?? "ABSENT"} km`);
  }
  if (CHECK) {
    console.log(readFileSync(OUT, "utf8") === body ? "identique au fichier commité" : "DIFFÉRENT du fichier commité");
    return;
  }
  writeFileSync(OUT, body);
  const vals = Object.values(sorted);
  console.log(
    `data/city-coast.json écrit : ${vals.length} villes, ` +
      `${vals.filter((v) => v <= 5).length} à 5 km ou moins de la mer ouverte, ` +
      `${vals.filter((v) => v > 100).length} au-delà de 100 km.`,
  );
}

main();
