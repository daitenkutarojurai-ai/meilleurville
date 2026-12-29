// Builds lib/france-mesh.json: the outline of the 96 metropolitan departments,
// light enough to ship to the browser (components/france3d).
//
//   node scripts/build-france-mesh.mjs <departements.geojson>
//
// Input: a GeoJSON FeatureCollection with `properties.code` (Insee code), such
// as the IGN outlines. Run once: borders do not move, the output is committed.
//
// Two neighbours share their border exactly. Simplifying each polygon on its
// own would open cracks between them, so the borders are cut into arcs at the
// points where three territories meet, and each arc is simplified once.
import { readFileSync, writeFileSync } from "node:fs";

const src = process.argv[2];
if (!src) { console.error("usage: node scripts/build-france-mesh.mjs <departements.geojson>"); process.exit(1); }

const TOLERANCE = 0.016;  // in map units (1 unit = 1 degree of latitude, ~111 km)
const MIN_ISLAND = 0.0035; // drops islets under ~45 km² (Ré, Oléron and Belle-Île stay)
const Q = 1000;           // integer grid: 0.001 unit, ~110 m
const LNG0 = 2.4, LAT0 = 46.5, KX = Math.cos((46.5 * Math.PI) / 180);

const fc = JSON.parse(readFileSync(src, "utf8"));
const key = (p) => `${p[0]},${p[1]}`;
const rings = [];
const holes = new Set(); // points on the edge of an enclave (Enclave des papes…)
const toMap = ([lng, lat]) => [Math.round((lng - LNG0) * KX * 1e5) / 1e5, Math.round((lat - LAT0) * 1e5) / 1e5];
for (const f of fc.features) {
  const g = f.geometry;
  for (const poly of g.type === "MultiPolygon" ? g.coordinates : [g.coordinates]) {
    // Enclaves are left out on both sides: no hole, and no polygon inside it.
    for (const h of poly.slice(1)) for (const p of h) holes.add(key(toMap(p)));
    const pts = poly[0].slice(0, -1).map(toMap);
    rings.push({ code: f.properties.code, pts });
  }
}
const area = (pts) => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };

// A territory made only of small rings (Paris and its inner suburbs) keeps its largest.
const best = {};
for (const r of rings) { r.area = Math.abs(area(r.pts)); if (!best[r.code] || r.area > best[r.code].area) best[r.code] = r; }
const kept = rings.filter((r) => r === best[r.code] || (r.area >= MIN_ISLAND && !r.pts.every((p) => holes.has(key(p)))));

// Junctions: points with more than two distinct neighbours over all rings.
const nb = new Map();
for (const { pts } of rings) pts.forEach((p, i) => {
  const s = nb.get(key(p)) ?? nb.set(key(p), new Set()).get(key(p));
  s.add(key(pts[(i + 1) % pts.length])); s.add(key(pts[(i + pts.length - 1) % pts.length]));
});
const isNode = (p) => nb.get(key(p)).size > 2;

function simplify(line, tol) {
  if (line.length < 3) return line;
  const [a, b] = [line[0], line[line.length - 1]];
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  let far = 0, at = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const p = line[i];
    const d = L < 1e-9 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / L;
    if (d > far) { far = d; at = i; }
  }
  if (far <= tol) return [a, b];
  return [...simplify(line.slice(0, at + 1), tol).slice(0, -1), ...simplify(line.slice(at), tol)];
}
const cache = new Map();
function arc(line, tol) {
  const [f, l] = [key(line[0]), key(line[line.length - 1])];
  const mid = key(line[Math.floor(line.length / 2)]), mid2 = key(line[line.length - 1 - Math.floor(line.length / 2)]);
  const flip = f > l || (f === l && mid > mid2);
  const dir = flip ? [...line].reverse() : line;
  const id = `${key(dir[0])}|${key(dir[1])}|${key(dir[dir.length - 1])}|${dir.length}`;
  if (!cache.has(id)) cache.set(id, simplify(dir, tol));
  const s = cache.get(id);
  return flip ? [...s].reverse() : s;
}

const done = [];
for (const { code, pts, area: ar } of kept) {
  // Paris and the three inner suburbs are ~10 km wide: a finer tolerance keeps their shape.
  const tol = ar < 0.05 ? TOLERANCE / 3 : TOLERANCE;
  let start = pts.findIndex(isNode);
  if (start < 0) start = pts.reduce((m, p, i) => (key(p) < key(pts[m]) ? i : m), 0);
  const loop = [...pts.slice(start), ...pts.slice(0, start), pts[start]];
  let ring = [], from = 0;
  for (let i = 1; i < loop.length; i++) if (i === loop.length - 1 || isNode(loop[i])) { ring.push(...arc(loop.slice(from, i + 1), Math.min(tol, TOLERANCE)).slice(0, -1)); from = i; }
  let q = ring.map(([x, y]) => [Math.round(x * Q), Math.round(y * Q)]);
  q = q.filter((p, i) => { const n = q[(i + 1) % q.length]; return p[0] !== n[0] || p[1] !== n[1]; });
  if (area(q) < 0) q.reverse(); // counter-clockwise, so the walls face outwards
  done.push({ code, q });
}

// The source has a sliver between Nièvre and Saône-et-Loire that belongs to no
// one. Close such gaps: one side takes over the line of the other.
const once = new Map();
const edgeId = (p, q) => [key(p), key(q)].sort().join("|");
for (const r of done) {
  r.q.forEach((p, i) => {
    const id = edgeId(p, r.q[(i + 1) % r.q.length]);
    if (once.has(id)) once.delete(id);
    else once.set(id, r);
  });
}
const lonely = (r) => r.q.map((p, i) => (once.has(edgeId(p, r.q[(i + 1) % r.q.length])) ? i : -1)).filter((i) => i >= 0);
for (const r of done) {
  const idx = lonely(r);
  // A run of lonely edges p0…pk whose two ends another ring also joins by a short run.
  for (const i0 of idx.filter((i) => !idx.includes((i + r.q.length - 1) % r.q.length))) {
    let k = 1;
    while (idx.includes((i0 + k) % r.q.length)) k++;
    if (k > 5) continue;
    const [a, b] = [key(r.q[i0]), key(r.q[(i0 + k) % r.q.length])];
    const o = done.find((x) => x !== r && x.q.some((p) => key(p) === a) && x.q.some((p) => key(p) === b));
    if (!o) continue;
    const from = o.q.findIndex((p) => key(p) === b), path = [];
    for (let s = 1; s < 7 && key(o.q[(from + s) % o.q.length]) !== a; s++) path.unshift(o.q[(from + s) % o.q.length]);
    const ring = [...r.q.slice(i0), ...r.q.slice(0, i0)];
    if (path.length > 5 || String(path) === String(ring.slice(1, k))) continue; // coast, or already closed
    r.q = [ring[0], ...path, ...ring.slice(k)];
    console.log(`gap closed between ${r.code} and ${o.code}`);
    break;
  }
}

const out = {};
for (const { code, q } of done) (out[code] ??= []).push(q.flatMap((p, i) => (i ? [p[0] - q[i - 1][0], p[1] - q[i - 1][1]] : p)));
const codes = Object.keys(out).sort();
const total = codes.reduce((n, c) => n + out[c].reduce((m, r) => m + r.length / 2, 0), 0);

// Check: every inner edge must be shared by exactly two departments.
const edges = new Map();
for (const c of codes) for (const r of out[c]) {
  const P = []; for (let i = 0, x = 0, y = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; P.push(`${x},${y}`); }
  P.forEach((p, i) => { const q = P[(i + 1) % P.length]; const id = p < q ? `${p}|${q}` : `${q}|${p}`; edges.set(id, (edges.get(id) ?? 0) + 1); });
}
const shared = [...edges.values()].filter((n) => n === 2).length, odd = [...edges.values()].filter((n) => n > 2).length;
writeFileSync("lib/france-mesh.json", JSON.stringify({ q: Q, lng0: LNG0, lat0: LAT0, kx: Math.round(KX * 1e6) / 1e6, d: Object.fromEntries(codes.map((c) => [c, out[c]])) }) + "\n");
console.log(`${codes.length} departments, ${total} points, ${edges.size} edges (${shared} shared, ${odd} anomalies)`);
