#!/usr/bin/env node
/**
 * Contrôle du HTML statique exporté : le contenu est-il visible sans JavaScript ?
 *
 * Pourquoi ce script existe (2026-12-31, HQ-148). `app/loading.tsx` et
 * `app/villes/[slug]/loading.tsx` posaient une frontière Suspense autour de
 * chaque page. L'export statique écrivait alors le squelette de chargement
 * en premier, et la vraie page dans un bloc caché que JavaScript déplaçait
 * ensuite :
 *
 *   <template id="B:0"></template> ...squelette...
 *   <div hidden id="S:0"> ...la page, son <h1> compris... </div>
 *   <script>$RC("B:0","S:0")</script>
 *
 * Sans JavaScript (certains robots, aperçus de liens, lecteurs), il ne restait
 * que « Chargement... », et le plus grand élément visible arrivait tard.
 * Rien ne cassait : le build passait, la page s'affichait dans un navigateur.
 *
 * Ce que le script regarde, page par page, dans `out/` :
 *   - la taille du fichier ;
 *   - le premier <h1> : présent ? placé dans un élément `hidden` ?
 *   - le nombre de `<template id="B:…">` (frontière Suspense restée en attente)
 *     et de `<div hidden id="S:…">` (contenu livré caché) ;
 *   - pour `404.html` : des balises meta robots qui se contredisent
 *     (`noindex` et `index` dans la même page).
 *
 * Il sort en 1 si un <h1> manque ou est caché, ou si un fichier manque.
 * Les autres lignes sont des informations.
 *
 * Usage :
 *   node scripts/check-static-html.mjs                 # lit ./out après un build
 *   node scripts/check-static-html.mjs --dir <dossier> # lit du HTML enregistré
 *   node scripts/check-static-html.mjs /contact /quiz  # ajoute des pages
 *   node scripts/check-static-html.mjs --only /villes/lyon
 *
 * Pour chaque page `/x`, le fichier cherché est `x.html`, puis `x/index.html`
 * (les deux formes d'export de Next), puis `x` tel quel.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const DEFAULT_PAGES = [
  "/",
  "/villes/lyon",
  "/classements",
  "/actualites",
  "/guides",
  "/comparer",
  "/videos",
  "/actualites/le-sud-commence-ou",
  "/classements/egalite-femmes-hommes",
  "/guides/meilleure-ville-famille-france",
  "/villes/lyon/logement",
  "/videos/CGWXTSUNXbw",
  "/presse",
  "/contact",
];

const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "param", "source", "track", "wbr",
]);
// Éléments dont le contenu est du texte brut : on saute jusqu'à la balise fermante.
const RAW_TEXT = new Set(["script", "style", "textarea", "title"]);

function parseArgs(argv) {
  const opts = { dir: "out", pages: [], only: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir") opts.dir = argv[++i];
    else if (a.startsWith("--dir=")) opts.dir = a.slice(6);
    else if (a === "--only") opts.only = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else if (a.startsWith("/")) opts.pages.push(a);
    else {
      console.error(`Argument inconnu : ${a}`);
      process.exit(2);
    }
  }
  return opts;
}

function findFile(dir, route) {
  const rel = route.replace(/^\/+|\/+$/g, "");
  const candidates = rel === ""
    ? ["index.html"]
    : [`${rel}.html`, join(rel, "index.html"), rel];
  for (const c of candidates) {
    const p = join(dir, c);
    if (existsSync(p) && statSync(p).isFile()) return p;
  }
  return null;
}

/** Lit une balise ouvrante à partir de `<` ; respecte les guillemets des attributs. */
function readTag(html, start) {
  let i = start + 1;
  let quote = null;
  for (; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === ">") break;
  }
  const raw = html.slice(start + 1, i);
  const selfClosing = raw.endsWith("/");
  const m = /^([a-zA-Z][a-zA-Z0-9:-]*)/.exec(raw);
  const name = m ? m[1].toLowerCase() : "";
  const attrs = {};
  const re = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  const rest = raw.slice(name.length);
  let a;
  while ((a = re.exec(rest))) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? "";
  return { name, attrs, selfClosing, end: i + 1 };
}

/**
 * Parcourt le HTML et rend les <h1> avec, pour chacun, l'élément `hidden` qui
 * le contient (ou null). Pas de dépendance : le HTML rendu par React est
 * régulier, une pile d'éléments ouverts suffit.
 */
function scan(html) {
  const stack = [];
  const h1s = [];
  let pendingTemplates = 0;
  let hiddenSegments = 0;
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) break;
    if (html.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html[lt + 1] === "!" || html[lt + 1] === "?") {
      const end = html.indexOf(">", lt);
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    if (html[lt + 1] === "/") {
      const end = html.indexOf(">", lt);
      const name = html.slice(lt + 2, end === -1 ? html.length : end).trim().toLowerCase();
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].name === name) {
          const closed = stack[k];
          stack.length = k;
          if (closed.h1) closed.h1.text = textOf(html.slice(closed.h1.contentStart, lt));
          break;
        }
      }
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    if (!/[a-zA-Z]/.test(html[lt + 1] ?? "")) {
      i = lt + 1;
      continue;
    }
    const tag = readTag(html, lt);
    i = tag.end;
    if (!tag.name) continue;
    const isHidden = "hidden" in tag.attrs;
    const id = tag.attrs.id ?? "";
    if (tag.name === "template" && id.startsWith("B:")) pendingTemplates++;
    if (isHidden && id.startsWith("S:")) hiddenSegments++;
    const hiddenBy = isHidden
      ? `<${tag.name} hidden${id ? ` id="${id}"` : ""}>`
      : stack.length ? stack[stack.length - 1].hiddenBy : null;
    const node = { name: tag.name, hiddenBy };
    if (tag.name === "h1") {
      node.h1 = { hiddenBy, offset: lt, contentStart: tag.end, text: "" };
      h1s.push(node.h1);
    }
    if (VOID.has(tag.name) || tag.selfClosing) continue;
    if (RAW_TEXT.has(tag.name)) {
      const close = html.toLowerCase().indexOf(`</${tag.name}`, i);
      if (close === -1) break;
      const end = html.indexOf(">", close);
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    stack.push(node);
  }
  return { h1s, pendingTemplates, hiddenSegments };
}

function textOf(fragment) {
  return fragment
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Balises <meta name="robots|googlebot"> d'une page, et contradiction éventuelle. */
function robotsMetas(html) {
  const metas = [];
  const re = /<meta\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const tag = readTag(html, m.index);
    const name = (tag.attrs.name ?? "").toLowerCase();
    if (name === "robots" || name === "googlebot") {
      metas.push({ name, content: tag.attrs.content ?? "" });
    }
  }
  const tokens = metas.flatMap((x) => x.content.toLowerCase().split(",").map((t) => t.trim()));
  const contradictory =
    (tokens.includes("noindex") && tokens.includes("index")) ||
    (tokens.includes("nofollow") && tokens.includes("follow"));
  return { metas, contradictory };
}

function kb(n) {
  return `${(n / 1024).toFixed(0)} ko`;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log("Usage : node scripts/check-static-html.mjs [--dir out] [--only] [/page ...]");
  process.exit(0);
}
const dir = resolve(opts.dir);
if (!existsSync(dir)) {
  console.error(`Dossier introuvable : ${dir} (lancer après un build, ou passer --dir).`);
  process.exit(1);
}
const pages = opts.only ? opts.pages : [...DEFAULT_PAGES, ...opts.pages];
if (pages.length === 0) {
  console.error("--only demande au moins une page.");
  process.exit(2);
}

console.log(`HTML statique lu dans ${dir}\n`);
let failures = 0;
for (const route of pages) {
  const file = findFile(dir, route);
  if (!file) {
    failures++;
    console.log(`ECHEC  ${route}\n       fichier absent (cherché : .html, /index.html)\n`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const { h1s, pendingTemplates, hiddenSegments } = scan(html);
  const first = h1s[0];
  const visible = h1s.find((h) => !h.hiddenBy);
  let verdict = "ok";
  let h1Line;
  if (!first) {
    verdict = "ECHEC";
    h1Line = "absent";
  } else if (first.hiddenBy) {
    verdict = "ECHEC";
    h1Line = `CACHÉ dans ${first.hiddenBy}` + (visible ? " (un autre <h1> est visible plus loin)" : "");
  } else {
    h1Line = `visible, à l'octet ${Buffer.byteLength(html.slice(0, first.offset))}`;
  }
  if (verdict !== "ok") failures++;
  console.log(`${verdict.padEnd(5)}  ${route}`);
  console.log(`       fichier : ${file.slice(dir.length + 1)} (${kb(Buffer.byteLength(html))})`);
  console.log(`       <h1> : ${h1Line}${first ? ` : « ${first.text.slice(0, 80)} »` : ""}`);
  console.log(
    `       <template id="B:…"> : ${pendingTemplates}   <div hidden id="S:…"> : ${hiddenSegments}` +
      (pendingTemplates ? "   (une partie de la page attend JavaScript)" : ""),
  );
  console.log("");
}

// 404.html : une information, jamais un échec (le statut HTTP 404 suffit à Google).
const notFound = findFile(dir, "/404");
if (notFound) {
  const html = readFileSync(notFound, "utf8");
  const { metas, contradictory } = robotsMetas(html);
  const { h1s } = scan(html);
  console.log(`info   /404 (${notFound.slice(dir.length + 1)}, ${kb(Buffer.byteLength(html))})`);
  console.log(`       <h1> : ${h1s[0] ? (h1s[0].hiddenBy ? `caché dans ${h1s[0].hiddenBy}` : "visible") : "absent"}`);
  for (const x of metas) console.log(`       meta ${x.name} : "${x.content}"`);
  console.log(
    `       balises robots ${contradictory ? "CONTRADICTOIRES (noindex et index dans la même page)" : "cohérentes"}`,
  );
  console.log("");
} else {
  console.log("info   /404 : 404.html absent de ce dossier, non contrôlé\n");
}

if (failures) {
  console.error(`${failures} page(s) sans <h1> visible dans le HTML statique.`);
  process.exit(1);
}
console.log(`${pages.length} page(s) : chaque <h1> est dans le HTML visible.`);
