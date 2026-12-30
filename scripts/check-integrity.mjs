#!/usr/bin/env node
/**
 * Rejoue les gardes d'intégrité de `lib/data-integrity.ts` hors build.
 *
 * Pourquoi ce script existe (2026-08-09). Ces gardes tournent au chargement des
 * modules de données, donc au `next build` et au `next dev` — nulle part
 * ailleurs. Or `npx tsc --noEmit` ne les voit pas (un tableau de chaînes est
 * bien typé, qu'il pointe vers un guide existant ou non) et, depuis une session
 * cloud, `npm run build` ne va plus au bout : il tourne plus de 4 h 30 puis meurt
 * en ENOSPC (cf. CLAUDE.md § Commands). Il n'y avait donc plus aucun contrôle
 * entre le commit d'un batch de contenu et le déploiement.
 *
 * Ça s'est produit : le batch `vacances-celibataire` du 2026-08-08 a référencé
 * deux guides inexistants dans ses `relatedGuides`, et `main` est resté
 * non-buildable jusqu'à l'audit du lendemain. Ce script aurait rendu la main en
 * deux secondes.
 *
 * Il ne réimplémente rien : il transpile et exécute les vrais modules, donc les
 * vrais `assertUniqueSlugs` / `assertKnownSlugs` / `assertUniqueInseeCodes`.
 * Ajouter une garde dans `data/*.ts` la fait couvrir ici sans rien changer.
 *
 *   npm run integrity
 */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Les gardes se taisent en production hors build : on se place explicitement
// dans le cas où elles parlent.
process.env.NODE_ENV = "development";

const cache = new Map();

/** Charge un module TypeScript du dépôt en résolvant récursivement les `@/`. */
function load(relPath) {
  const abs = path.join(ROOT, relPath);
  if (cache.has(abs)) return cache.get(abs);

  const source = readFileSync(abs, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
    fileName: relPath,
  });

  const module = { exports: {} };
  // Posé avant l'exécution : un cycle d'imports voit un objet partiel plutôt
  // que de repartir en boucle.
  cache.set(abs, module.exports);

  const require = (id) => {
    if (!id.startsWith("@/")) {
      throw new Error(`${relPath} : import externe inattendu « ${id} »`);
    }
    const base = id.slice(2);
    // `""` en dernier : un import qui porte déjà son extension
    // (`@/data/city-biodiversity.json`) ne se résolvait pas du tout, ce qui
    // rendait `lib/biodiversity.ts` et tout ce qui en dépend inchargeable ici.
    // Le test `isFile` évite de « résoudre » un répertoire homonyme.
    for (const ext of [".ts", ".tsx", ".json", "/index.ts", ""]) {
      const candidate = base + ext;
      const full = path.join(ROOT, candidate);
      if (!existsSync(full) || !statSync(full).isFile()) continue;
      if (candidate.endsWith(".json")) {
        return JSON.parse(readFileSync(path.join(ROOT, candidate), "utf8"));
      }
      return load(candidate);
    }
    throw new Error(`${relPath} : « ${id} » introuvable`);
  };

  // eslint-disable-next-line no-new-func
  new Function("exports", "require", "module", outputText)(
    module.exports,
    require,
    module
  );
  cache.set(abs, module.exports);
  return module.exports;
}

const MODULES = [
  ["data/cities-seed.ts", "CITIES_SEED", "villes"],
  ["data/guides.ts", "GUIDES", "guides FR"],
  ["data/guides-en.ts", "EN_GUIDES", "guides EN"],
  ["data/city-events.ts", "CITY_EVENTS", "agenda daté"],
];

let failed = false;
for (const [relPath, exportName, label] of MODULES) {
  try {
    const mod = load(relPath);
    const rows = mod[exportName];
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error(`${relPath} n'a pas exporté de ${exportName} exploitable`);
    }
    console.log(`  ok  ${label.padEnd(10)} ${rows.length}`);
  } catch (err) {
    failed = true;
    console.error(`\n  ÉCHEC  ${relPath}\n`);
    console.error(String(err.message ?? err).replace(/^/gm, "    "));
    console.error("");
  }
}

// --- Citations de score dans les guides ------------------------------------
//
// `data/cities-seed.ts` contient des littéraux BRUTS ; ce que les pages
// affichent est `CITIES_SEED`, c'est-à-dire
// `normalizeDistribution(RAW_CITIES_SEED.map(calibrateScores))`. Un rédacteur
// qui ouvre le seed et recopie « safety: 7.8 » écrit donc un chiffre que la
// fiche ville contredit — elle affiche 5,9. C'est arrivé sur 520 citations
// avant d'être corrigé le 2026-08-10 (écarts jusqu'à 2,3 points, cf. ROADMAP
// § Shipped 2026-08-10).
//
// Le contrôle est volontairement étroit : il ne s'alarme que si un chiffre
// collé à un nom d'axe vaut EXACTEMENT le littéral brut d'une ville plausible
// et diffère de la valeur rendue. Cette signature-là ne se produit pas par
// hasard, donc pas de faux positif ; en échange, il ne prétend pas voir les
// chiffres inventés (ce n'est pas son travail — c'est celui de la relecture).
const AXES = {
  fr: [
    ["sécurité", ["safety"]], ["coût de la vie", ["cost"]], ["coût", ["cost"]],
    ["transports", ["transport"]], ["transport", ["transport"]], ["nature", ["nature"]],
    ["culture", ["culture"]], ["télétravail", ["remoteWork"]], ["écoles", ["schools"]],
    ["qualité de vie", ["life", "global"]], ["score global", ["global"]], ["global", ["global"]],
    ["score mavilleidéale", ["global"]], ["mavilleidéale", ["global"]],
  ],
  en: [
    ["safety", ["safety"]], ["cost of living", ["cost"]], ["cost", ["cost"]],
    ["transport", ["transport"]], ["nature", ["nature"]], ["culture", ["culture"]],
    ["remote work", ["remoteWork"]], ["schools", ["schools"]], ["school", ["schools"]],
    ["quality of life", ["life", "global"]], ["overall", ["global"]], ["global score", ["global"]],
  ],
};

function rawLiterals(seedSource, slugs) {
  const raw = {};
  for (const slug of slugs) {
    const i = seedSource.indexOf(`slug: "${slug}"`);
    if (i < 0) continue;
    const j = seedSource.indexOf("scores: {", i);
    if (j < 0) continue;
    const block = seedSource.slice(j, j + 300);
    const scores = {};
    for (const m of block.matchAll(/(\w+): ([0-9.]+),/g)) scores[m[1]] = Number(m[2]);
    raw[slug] = scores;
  }
  return raw;
}

function scoreCitationOffenders({ source, lang, cities, raw }) {
  const axes = AXES[lang];
  const dec = lang === "fr" ? "," : ".";
  const numRe = lang === "fr" ? /(\d+),(\d+)(\/10)?/g : /(\d+)\.(\d+)(\/10)?/g;
  const byLongestName = [...cities].sort((a, b) => b.name.length - a.name.length);
  const marks = [];
  for (const m of source.matchAll(/^    slug: "([^"]+)",$/gm)) marks.push({ at: m.index, slug: m[1] });
  const guideAt = (off) => {
    let lo = 0, hi = marks.length - 1, res = "";
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (marks[mid].at <= off) { res = marks[mid].slug; lo = mid + 1; } else hi = mid - 1;
    }
    return res;
  };
  const targetOf = (guideSlug) => {
    let best = null;
    for (const c of cities) if (guideSlug.includes(c.slug) && (!best || c.slug.length > best.length)) best = c.slug;
    return best;
  };

  const offenders = [];
  let m;
  while ((m = numRe.exec(source))) {
    const cited = `${m[1]}.${m[2]}`;
    const norm = (t) => t.toLowerCase().replace(/-/g, " ");
    const before = norm(source.slice(Math.max(0, m.index - 60), m.index));
    const after = norm(source.slice(m.index + m[0].length, m.index + m[0].length + 30));
    const tail = before.replace(/[\s:()«»"'’,–—-]*$/u, "");
    const conn = lang === "fr"
      ? /(?:\s+(?:de|à|a|est|sont|:|marque|affiche|note|atteint|reste|vaut)\s*)+$/u
      : /(?:\s+(?:of|at|is|are|:|scores?|sits?|stands?)\s*)+$/u;
    let axisCands = null;
    for (const [word, ax] of axes) {
      if (tail.endsWith(word) || tail.replace(conn, "").endsWith(word)) { axisCands = ax; break; }
    }
    if (!axisCands) {
      const fwd = lang === "fr"
        ? after.match(/^\s*(?:en|de|sur|pour|côté)\s+(?:la |le |l'|les )?([a-zà-ÿ' ]+)/u)
        : after.match(/^\s*(?:on|for|in)\s+(?:the )?([a-z' ]+)/u);
      if (fwd) for (const [word, ax] of axes) if (fwd[1].startsWith(word)) { axisCands = ax; break; }
    }
    if (!axisCands) continue;

    const guide = guideAt(m.index);
    const win = source.slice(Math.max(0, m.index - 90), m.index);
    let nearest = null, nearestAt = -1;
    for (const c of byLongestName) {
      const at = win.lastIndexOf(c.name);
      if (at > nearestAt) { nearestAt = at; nearest = c.slug; }
    }
    const candidates = [...new Set([nearest, targetOf(guide)].filter(Boolean))];

    // Si le chiffre EST la valeur rendue d'une des villes plausibles, on se
    // tait : c'est le cas d'une comparaison où la ville citée n'est pas celle
    // du guide (« La Rochelle … score nature 7,2 » dans un guide sur Nantes),
    // et le littéral brut d'une autre candidate peut coïncider par hasard.
    const citesAShownValue = candidates.some((slug) => {
      const city = cities.find((c) => c.slug === slug);
      return axisCands.some((axis) => city?.scores?.[axis]?.toFixed(1) === cited);
    });
    if (citesAShownValue) continue;

    for (const slug of candidates) {
      const city = cities.find((c) => c.slug === slug);
      for (const axis of axisCands) {
        const rawValue = raw[slug]?.[axis];
        const shown = city?.scores?.[axis];
        if (rawValue === undefined || shown === undefined) continue;
        if (rawValue.toFixed(1) !== cited || shown.toFixed(1) === cited) continue;
        offenders.push({
          guide,
          axis,
          slug,
          cited: cited.replace(".", dec),
          shown: shown.toFixed(1).replace(".", dec),
          ctx: source.slice(Math.max(0, m.index - 55), m.index + m[0].length + 20).replace(/\s+/g, " "),
        });
      }
    }
  }
  return offenders;
}

if (!failed) {
  const cities = load("data/cities-seed.ts").CITIES_SEED;
  const seedSource = readFileSync(path.join(ROOT, "data/cities-seed.ts"), "utf8");
  const raw = rawLiterals(seedSource, cities.map((c) => c.slug));
  for (const [relPath, lang, label] of [
    ["data/guides.ts", "fr", "citations FR"],
    ["data/guides-en.ts", "en", "citations EN"],
  ]) {
    const source = readFileSync(path.join(ROOT, relPath), "utf8");
    const offenders = scoreCitationOffenders({ source, lang, cities, raw });
    if (offenders.length === 0) {
      console.log(`  ok  ${label.padEnd(10)} 0 score brut recopié`);
      continue;
    }
    failed = true;
    console.error(`\n  ÉCHEC  ${relPath} : ${offenders.length} citation(s) reprennent le littéral brut du seed`);
    console.error("         (la fiche ville affiche la valeur normalisée, pas celle-ci)\n");
    for (const o of offenders.slice(0, 20)) {
      console.error(`    ${o.guide} · ${o.slug}.${o.axis} : écrit ${o.cited}, affiché ${o.shown}`);
      console.error(`      … ${o.ctx}`);
    }
    if (offenders.length > 20) console.error(`    … et ${offenders.length - 20} autres`);
    console.error("");
  }
}

// --- F71 · agenda des villes (data/city-agenda.json et son index) ----------
//
// Écrits ensemble par `npm run agenda`. Le Worker, le sitemap et la page
// décident de l'indexation sur l'index seul : s'il ne correspond plus au gros
// fichier, une page sans événement s'ouvre à Google, ou l'inverse.
{
  const problems = [];
  const read = (f) => JSON.parse(readFileSync(path.join(ROOT, f), "utf8"));
  const file = read("data/city-agenda.json");
  const index = read("data/city-agenda-index.json");
  const known = new Set(load("data/cities-seed.ts").CITIES_SEED.map((c) => c.slug));
  const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v ?? "") && !Number.isNaN(Date.parse(v));
  const floor = file.meta?.minEventsToIndex ?? 5;
  const cap = file.meta?.maxPerCity ?? 12;
  let events = 0;
  if (!isDay(file.meta?.refreshedAt)) problems.push("meta.refreshedAt illisible");
  for (const [slug, rec] of Object.entries(file.cities ?? {})) {
    if (!known.has(slug)) problems.push(`${slug} : absent de CITIES_SEED`);
    if (!isDay(rec.on)) problems.push(`${slug} : jour du relevé illisible`);
    if (rec.events.length > cap) problems.push(`${slug} : ${rec.events.length} événements, au-dessus du plafond de ${cap}`);
    const ids = new Set();
    for (const e of rec.events) {
      events++;
      const where = `${slug} « ${e.title ?? e.id} »`;
      if (ids.has(e.id)) problems.push(`${where} : en double`);
      ids.add(e.id);
      if (!e.title?.trim() || !e.venue?.trim()) problems.push(`${where} : titre ou lieu vide`);
      if (!isDay(e.start) || (e.end !== undefined && (!isDay(e.end) || e.end < e.start))) problems.push(`${where} : date absente ou incohérente`);
      if (e.time !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)) problems.push(`${where} : heure illisible`);
      if (!/^https:\/\/openagenda\.com\//.test(e.url ?? "")) problems.push(`${where} : lien absent ou hors https`);
      const extra = Object.keys(e).filter((k) => /contributor|email|phone|image|description/i.test(k));
      if (extra.length) problems.push(`${where} : champ interdit ${extra.join(", ")}`);
    }
    const lasts = rec.events.map((e) => e.end ?? e.start).sort().reverse();
    const until = lasts.length >= floor ? lasts[floor - 1] : undefined;
    if (index[slug] !== until) problems.push(`${slug} : l'index dit ${index[slug] ?? "rien"}, le fichier dit ${until ?? "rien"}`);
  }
  for (const slug of Object.keys(index)) if (!file.cities?.[slug]) problems.push(`${slug} : dans l'index, absent du fichier`);
  if (problems.length === 0) {
    console.log(`  ok  agenda      ${events} événements, ${Object.keys(index).length} villes ouvertes à l'index, relevé du ${file.meta.refreshedAt}`);
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  data/city-agenda.json : ${problems.length} anomalie(s)\n`);
    for (const p of problems.slice(0, 20)) console.error(`    ${p}`);
    if (problems.length > 20) console.error(`    … et ${problems.length - 20} autres`);
    console.error("\n    `npm run agenda -- --force` réécrit les deux fichiers.\n");
  }
}

// --- F64 · signaux publics (data/city-news.json) ---------------------------
//
// Ce fichier est écrit par un cron qui tourne ailleurs (`npm run news`, machine
// du propriétaire) et atterrit ici par `git pull`. Aucune garde ne s'exécute au
// chargement : c'est du JSON, pas un module de données. Les contrôles ci-dessous
// vérifient donc ce que `lib/city-news.ts` et la section supposent, à chaque
// arrivée de lot.
//
// Ils sont là parce que la première collecte réelle (540/540, 2026-08-11) a
// montré que le fichier peut être structurellement parfait et quand même faire
// dire au site quelque chose de faux — cf. le mois partiel dans ROADMAP § F64.
if (!failed) {
  const newsPath = path.join(ROOT, "data/city-news.json");
  if (!existsSync(newsPath)) {
    console.log("  ok  signaux    fichier absent (rien à contrôler)");
  } else {
    const file = JSON.parse(readFileSync(newsPath, "utf8"));
    const cities = file.cities ?? {};
    const slugs = Object.keys(cities);
    const known = new Set(load("data/cities-seed.ts").CITIES_SEED.map((c) => c.slug));
    const today = new Date().toISOString().slice(0, 10);
    const cap = file.meta?.maxEntriesPerCity ?? 8;
    const REQUIRED = ["date", "kind", "title", "source", "sourceUrl", "licence"];
    const problems = [];

    for (const slug of slugs) {
      const rec = cities[slug];
      // Une ligne pour un slug hors seed ne s'affichera jamais : c'est du poids
      // mort dans le bundle et le signe que le crawl et le seed ont divergé.
      if (!known.has(slug)) problems.push(`${slug} : absent de CITIES_SEED`);
      if (!Array.isArray(rec?.entries)) {
        problems.push(`${slug} : entries manquant`);
        continue;
      }
      if (rec.entries.length > cap) {
        problems.push(`${slug} : ${rec.entries.length} entrées pour un plafond de ${cap}`);
      }
      for (const e of rec.entries) {
        for (const f of REQUIRED) {
          if (!e?.[f]) problems.push(`${slug} : entrée sans « ${f} »`);
        }
        // La licence est portée par entrée, pas par fichier : une entrée sans
        // licence est une republication sans titre à le faire.
        if (!/^\d{4}-\d{2}-\d{2}$/.test(e?.date ?? "")) {
          problems.push(`${slug} : date « ${e?.date} » hors format`);
        } else if (e.date > today) {
          // Une date future resterait en tête de liste indéfiniment.
          problems.push(`${slug} : entrée datée du futur (${e.date})`);
        }
        if (e?.sourceUrl && !/^https:\/\//.test(e.sourceUrl)) {
          problems.push(`${slug} : sourceUrl non https (${e.sourceUrl})`);
        }
      }
    }

    // La surface, au même titre que le fichier. Même famille que les gardes
    // « env quartet », « moteurs » et « classements » : un organisme n'est nommé
    // que pour ce qu'il a publié, jamais pour un nombre que nous en avons tiré.
    // Le pied de section annonçait « Sources : BODACC, Géorisques (GASPAR) ·
    // Licence Ouverte / Etalab · consultables librement » — or Géorisques répond
    // pour les 540 villes et ne pose de ligne que sur 34, donc sur 503 pages il
    // était crédité de chiffres dont aucun n'était le sien ; et « consultables
    // librement » invitait à aller vérifier au-dessus d'une liste dont 4 252
    // lignes sur 4 292 ouvrent bodacc.fr, qui ne sait chercher ni par commune,
    // ni par mois, ni par famille. Le commentaire est retiré avant lecture : il
    // cite forcément les tournures qu'il interdit.
    const uiPath = path.join(ROOT, "components/CityNewsSection.tsx");
    if (existsSync(uiPath)) {
      const ui = readFileSync(uiPath, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, " ")
        .replace(/^\s*\/\/.*$/gm, " ");
      if (/Sources ?:/.test(ui) || /consultables librement/.test(ui) || /openly available/.test(ui)) {
        problems.push("CityNewsSection : le pied annonce « Sources : » ou promet des chiffres « consultables librement »");
      }
      if (!/notre comptage des annonces/.test(ui) || !/our own count of published filings/.test(ui)) {
        problems.push("CityNewsSection : les totaux mensuels ne sont pas attribués à notre comptage dans les deux locales");
      }
      if (!/cityNewsProvenance\(slug, entries\)/.test(ui)) {
        problems.push("CityNewsSection : la provenance n'est pas dérivée des lignes réellement imprimées");
      }
      if (!/prov\.publisherOnly/.test(ui) || !/prov\.records/.test(ui)) {
        problems.push("CityNewsSection : la portée des liens n'est pas dérivée des lignes imprimées");
      }
      // Le plafond de 8 n'écarte pas des MOIS, il écarte la queue de la colonne
      // de chaque famille : `roundRobinByKind` prend une ligne par famille à
      // tour de rôle, donc les trois colonnes s'arrêtent à des mois différents
      // et un mois présent dans la liste peut ne porter que deux familles sur
      // trois. Mesuré le 29/09 : 532 des 537 villes rendues, 1 037 blancs, quand
      // un mois absent en entier n'arrive que sur 42 — et c'est le second cas
      // seul que la section annonçait. Un blanc se lit comme un zéro, sauf que
      // 254 en sont vraiment : la garde exige donc les deux énoncés, jamais un
      // avertissement global qui effacerait la mesure.
      if (!/newsColumnDepth\(entries\)/.test(ui)) {
        problems.push("CityNewsSection : la profondeur des colonnes n'est pas dérivée des lignes imprimées");
      }
      if (!/cols\?\.uneven/.test(ui) || !/cols\?\.measuredZeros\.length/.test(ui)) {
        problems.push("CityNewsSection : un blanc de famille dans un mois affiché n'est pas qualifié (colonnes inégales / zéro mesuré)");
      }
      if (!/n'y est pas un zéro/.test(ui) || !/is not a zero there/.test(ui)) {
        problems.push("CityNewsSection : la ligne écartée par le plafond n'est pas distinguée d'un zéro dans les deux locales");
      }
      if (!/n'y a rien trouvé/.test(ui) || !/found nothing there/.test(ui)) {
        problems.push("CityNewsSection : le mois réellement compté à zéro n'est pas dit comme tel dans les deux locales");
      }
    }

    if (problems.length === 0) {
      const entries = slugs.reduce((n, s) => n + cities[s].entries.length, 0);
      // La part des liens qui ne mènent qu'au portail de l'éditeur est dite ici
      // parce que c'est elle que la section doit annoncer au lecteur.
      let portal = 0;
      for (const s2 of slugs) {
        for (const e of cities[s2].entries) {
          const m = /^https?:\/\/[^/?#]+([/?#].*)?$/.exec(e.sourceUrl ?? "");
          const rest = m ? (m[1] ?? "") : "";
          if (!m || rest === "" || rest === "/") portal++;
        }
      }
      // La part des blancs de famille est imprimée parce que c'est elle que la
      // section doit qualifier, et elle se prend par le résolveur de la page.
      const news = load("lib/city-news.ts");
      let zeros = 0, undecided = 0, unevenCities = 0;
      for (const s2 of slugs) {
        const printed = news.cityNews(s2);
        if (!printed.length) continue;
        const d = news.newsColumnDepth(printed);
        if (!d) continue;
        zeros += d.measuredZeros.length;
        undecided += d.undecidable.length;
        if (d.uneven) unevenCities++;
      }
      console.log(`  ok  signaux    ${slugs.length} villes, ${entries} entrées · ${portal} lien(s) vers le portail de l'éditeur, annoncés comme tels · ${undecided} blanc(s) de famille écartés par le plafond sur ${unevenCities} villes, ${zeros} comptés à zéro`);
    } else {
      failed = true;
      console.error(`\n  ÉCHEC  data/city-news.json : ${problems.length} anomalie(s)\n`);
      for (const p of problems.slice(0, 20)) console.error(`    ${p}`);
      if (problems.length > 20) console.error(`    … et ${problems.length - 20} autres`);
      console.error("");
    }
  }
}

// ---------------------------------------------------------------------------
// Redirections de guides EN retirés : `worker/index.ts` (RETIRED_EN_GUIDES) et
// `public/_redirects` doivent dire la même chose, et viser un guide qui existe.
//
// Une redirection vers un slug supprimé est un 301 vers un 404 — pire que le
// 404 qu'elle remplace. Rien ne l'attrape autrement : ce sont deux chaînes dans
// deux fichiers qu'aucun type ne relie au corpus.
{
  const workerPath = path.join(ROOT, "worker/index.ts");
  const redirectsPath = path.join(ROOT, "public/_redirects");
  if (existsSync(workerPath) && existsSync(redirectsPath)) {
    const problems = [];
    const enSlugs = new Set(load("data/guides-en.ts").EN_GUIDES.map((g) => g.slug));

    const block = readFileSync(workerPath, "utf8").match(
      /const RETIRED_EN_GUIDES[^{]*\{([\s\S]*?)\n\};/,
    );
    const workerMap = new Map();
    for (const [, from, to] of (block?.[1] ?? "").matchAll(
      /"([^"]+)":\s*"([^"]+)"/g,
    )) workerMap.set(from, to);

    const fileMap = new Map();
    for (const line of readFileSync(redirectsPath, "utf8").split("\n")) {
      const m = line.trim().match(/^\/guides\/(\S+)\s+\/guides\/(\S+)\s+301$/);
      if (m && !enSlugs.has(m[1])) fileMap.set(m[1], m[2]);
    }

    for (const [from, to] of workerMap) {
      if (enSlugs.has(from)) problems.push(`worker : « ${from} » redirige alors que le guide existe`);
      if (!enSlugs.has(to)) problems.push(`worker : « ${from} » vise « ${to} », absent d'EN_GUIDES`);
      if (fileMap.get(from) !== to) problems.push(`worker : « ${from} » absent de _redirects ou avec une autre cible`);
    }
    for (const [from, to] of fileMap) {
      if (!enSlugs.has(to)) continue; // règle FR : cible hors corpus EN, hors sujet ici
      if (workerMap.get(from) !== to) problems.push(`_redirects : « ${from} » absent de RETIRED_EN_GUIDES (il ne partirait pas sur le domaine EN)`);
    }

    if (problems.length === 0) {
      console.log(`  ok  301 EN     ${workerMap.size} guides retirés, cibles vivantes`);
    } else {
      failed = true;
      console.error(`\n  ÉCHEC  redirections de guides EN : ${problems.length} anomalie(s)\n`);
      for (const p of problems.slice(0, 20)) console.error(`    ${p}`);
      console.error("");
    }
  }
}

// ---------------------------------------------------------------------------
// GLOSSARY_TERMS_COUNT (lib/site-stats.ts) vs la page qu'il prétend compter.
//
// Le glossaire est écrit en dur dans app/glossaire/page.tsx, donc le compte
// affiché sur /outils, /recherche, la carte OG et StaticPageCrossLink est un
// littéral qu'il faut penser à bouger. Personne n'y a pensé : il est resté à 33
// pendant que la page montait à 142 termes (audit 2026-08-23). `tsc` type un
// nombre, il ne le compte pas — d'où ce contrôle, qui coûte deux lectures de
// fichier. Même esprit que search-index:check : la donnée dérivée doit échouer
// bruyamment quand sa source bouge, plutôt que mentir en silence.
{
  const glossaryPath = path.join(ROOT, "app/glossaire/page.tsx");
  const statsPath = path.join(ROOT, "lib/site-stats.ts");
  if (existsSync(glossaryPath) && existsSync(statsPath)) {
    const real = (readFileSync(glossaryPath, "utf8").match(/^\s*term: "/gm) ?? []).length;
    const m = readFileSync(statsPath, "utf8").match(/GLOSSARY_TERMS_COUNT\s*=\s*(\d+)/);
    const declared = m ? Number(m[1]) : null;
    if (declared === null) {
      failed = true;
      console.error("\n  ÉCHEC  lib/site-stats.ts : GLOSSARY_TERMS_COUNT introuvable\n");
    } else if (declared !== real) {
      failed = true;
      console.error(
        `\n  ÉCHEC  glossaire : app/glossaire/page.tsx contient ${real} termes, ` +
          `lib/site-stats.ts en déclare ${declared}.\n` +
          `    Mettre GLOSSARY_TERMS_COUNT à ${real} — le nombre est affiché sur /outils,\n` +
          `    /recherche, la carte OG du glossaire et StaticPageCrossLink.\n`,
      );
    } else {
      console.log(`  ok  glossaire  ${real} termes`);
    }
  }
}

// ---------------------------------------------------------------------------
// `openGraph` sans `images` — le piège documenté dans CLAUDE.md, version
// « une seule branche oubliée ».
//
// Rappel du piège : un `openGraph` de page **remplace** celui hérité de la
// racine, donc en déclarer un sans `images` n'émet aucun `og:image` du tout.
// 237 pages avaient été livrées comme ça le 2026-08-03.
//
// Le balayage prescrit alors — « un page.tsx qui contient `openGraph` mais pas
// `images:` ni `opengraph-image.tsx` voisin » — a un angle mort : il suffit
// qu'**une** des branches du `generateMetadata` porte `images` pour que le
// fichier passe. C'est exactement ce qui est arrivé à `app/comparer/[pair]`,
// où le correctif de 08-03 n'avait touché que la branche triplet : les 722
// pages de paires partaient sans carte sociale pendant que les 49 triplets et
// la jumelle EN en avaient une (audit 2026-08-30). Aucun contrôle ne pouvait
// le voir, `tsc` moins que les autres.
//
// D'où le comptage par fichier : autant de blocs `openGraph: {` que de
// `images:`. Un fichier voisin d'un `opengraph-image.tsx` est dispensé — ce
// sibling-là, lui, est bien hérité par toutes les branches.
{
  const appDir = path.join(ROOT, "app");
  const pages = [];
  (function walk(dir) {
    for (const entry of readdirSync(dir)) {
      const p = path.join(dir, entry);
      if (statSync(p).isDirectory()) walk(p);
      else if (entry === "page.tsx") pages.push(p);
    }
  })(appDir);

  const problems = [];
  for (const file of pages) {
    if (existsSync(path.join(path.dirname(file), "opengraph-image.tsx"))) continue;
    const src = readFileSync(file, "utf8");
    const blocks = (src.match(/openGraph:\s*\{/g) ?? []).length;
    if (blocks === 0) continue;
    const images = (src.match(/images:\s*\[/g) ?? []).length;
    if (images < blocks) {
      problems.push(
        `${path.relative(ROOT, file)} : ${blocks} bloc(s) openGraph, ${images} avec images`,
      );
    }
  }

  if (problems.length === 0) {
    console.log(`  ok  og:image   ${pages.length} page.tsx, aucun openGraph sans images`);
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  openGraph sans images : ${problems.length} fichier(s)\n`);
    for (const p of problems.slice(0, 20)) console.error(`    ${p}`);
    console.error(
      "\n    Un openGraph de page remplace celui de la racine : sans `images`,\n" +
        "    la page n'émet AUCUN og:image. Ajouter `images: [\"/opengraph-image\"]`\n" +
        "    dans chaque branche, ou poser un opengraph-image.tsx à côté.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Données structurées des sous-pages ville — deux défauts trouvés le 2026-09-05,
// tous deux invisibles à l'écran et à `tsc`.
//
// ① L'origine. `lib/jsonld.ts` était le **seul** module d'origine à retomber en
//    dur sur le domaine FR, là où `app/layout.tsx`, `app/sitemap.ts`,
//    `app/robots.ts` et les deux flux RSS déduisent tous l'origine de la locale
//    du build. Or `npm run build:en` ne diffère de `npm run build` que par
//    `NEXT_PUBLIC_DEFAULT_LOCALE` : une valeur unique de `NEXT_PUBLIC_BASE_URL`
//    ne peut pas être juste pour les deux exports. Résultat mesuré avant
//    correctif : le build EN publiait
//    `https://www.mavilleideale.fr/cities/lyon/schools` dans ses breadcrumbs,
//    une URL qui n'existe pas sur le domaine FR (il sert `/villes/lyon/ecoles`).
//    Le canonical, lui, passe par `ORIGIN_BY_LOCALE` et était juste — c'est
//    précisément pourquoi `check-deploy-locale.mjs`, qui lit le canonical, ne
//    pouvait pas voir la fuite.
//
// ② La couverture. 18 sous-pages ville EN n'émettaient **aucune** donnée
//    structurée alors que leurs jumelles FR en émettaient toutes, soit 9 720
//    pages sans le moindre BreadcrumbList. Elles affichaient pourtant le fil
//    d'Ariane à l'écran : l'écart ne se voyait que dans le HTML.
{
  const jsonldSrc = readFileSync(path.join(ROOT, "lib", "jsonld.ts"), "utf8");
  const originProblems = [];
  if (!jsonldSrc.includes("NEXT_PUBLIC_DEFAULT_LOCALE")) {
    originProblems.push(
      "lib/jsonld.ts ne déduit plus son origine de NEXT_PUBLIC_DEFAULT_LOCALE",
    );
  }
  for (const domain of ["www.mavilleideale.fr", "bestcitiesinfrance.com"]) {
    if (!jsonldSrc.includes(domain)) {
      originProblems.push(`lib/jsonld.ts ne connaît plus le repli ${domain}`);
    }
  }

  const subPageDirs = [
    ["FR", path.join(ROOT, "app", "villes", "[slug]")],
    ["EN", path.join(ROOT, "app", "[locale]", "cities", "[slug]")],
  ];
  const bare = [];
  let scanned = 0;
  for (const [locale, dir] of subPageDirs) {
    for (const entry of readdirSync(dir)) {
      const file = path.join(dir, entry, "page.tsx");
      if (!existsSync(file)) continue;
      scanned += 1;
      if (!readFileSync(file, "utf8").includes("ld+json")) {
        bare.push(`${locale} ${entry}`);
      }
    }
  }

  if (originProblems.length === 0 && bare.length === 0) {
    console.log(
      `  ok  jsonld    origine par locale, ${scanned} sous-pages ville avec données structurées`,
    );
  } else {
    failed = true;
    console.error("\n  ÉCHEC  données structurées\n");
    for (const p of originProblems) console.error(`    ${p}`);
    for (const p of bare) console.error(`    ${p} : aucun ld+json`);
    console.error(
      "\n    Une sous-page ville doit émettre au moins son BreadcrumbList\n" +
        "    (`breadcrumbJsonLd` de lib/jsonld.ts), et l'origine de ce module se\n" +
        "    déduit de la locale du build — la re-figer sur un domaine republie\n" +
        "    les URL FR sur le domaine EN.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Quartet environnement (F40-F43) : une surface qui publie ces scores doit dire
// qu'ils sont ESTIMÉS.
//
// `lib/air-quality.ts`, `noise-exposure.ts`, `water-stress.ts` et
// `natural-risks.ts` n'importent que `CityLight` : aucune donnée externe n'est
// ingérée, tout est calculé depuis le seed. Les surfaces annonçaient pourtant
// « Sources : ATMO · CITEPA · RNSA », « Sources : Propluvia · BRGM »,
// « Sources : BCSF · BRGM · ONF » — ce qui se lit comme « chiffre publié par
// ces organismes ». La page /villes/[slug]/air avait été corrigée seule
// (« pas une mesure en station ») ; ses trois sœurs, les quatre cartes de
// CityProfile et les hubs ne l'avaient jamais été (audit 2026-09-09).
//
// D'où ce garde : le correctif s'était déjà perdu une fois en ne traitant
// qu'une surface sur huit, et rien ne pouvait le voir — `tsc` moins que tout.
// Les organismes restent nommés, mais comme CADRES DE RÉFÉRENCE : ils calent
// le modèle, on ne reprend pas leurs relevés.
//
// L'air en est sorti le 2026-11-04 : NO2, PM2.5 et ozone sont MESURÉS en
// station de fond pour la plupart des villes (data/city-air-light.json), les
// pollens restent estimés. Il est passé dans les cas mixtes des « moteurs »
// ci-dessous. L'index environnement composite reste ici : bruit, eau et
// risques sont toujours estimés.
{
  const USES =
    /compute(NoiseExposure|WaterStress|NaturalRisks|EnvironmentIndex)\b|@\/lib\/(noise-exposure|water-stress|natural-risks|environment-index|environment-index-rankings)"/;
  // Un marqueur par dimension et par locale : chaque page dit ce que son
  // nombre n'est PAS (une mesure en station, un relevé acoustique, l'arrêté
  // en vigueur, le zonage parcellaire), pas une formule générique.
  const MARK =
    /pas une mesure|pas un relev|pas l'arrêté en vigueur|pas le zonage|[Ee]stimation communale|estimations, pas des relev|modèle communal|estimées à l'échelle communale|Estimation structurelle|not measured|not a station reading|not a sound measurement|not the restriction order|plot-level|Modelled at commune level|commune-level estimate|estimated at commune level|not station readings/;

  const surfaces = [];
  (function walk(dir) {
    for (const entry of readdirSync(dir)) {
      const p = path.join(dir, entry);
      if (statSync(p).isDirectory()) walk(p);
      else if (entry.endsWith(".tsx")) surfaces.push(p);
    }
  })(path.join(ROOT, "app"));
  for (const entry of readdirSync(path.join(ROOT, "components"))) {
    if (entry.endsWith(".tsx")) surfaces.push(path.join(ROOT, "components", entry));
  }

  const scanned = [];
  const mute = [];
  for (const file of surfaces) {
    const src = readFileSync(file, "utf8");
    if (!USES.test(src)) continue;
    scanned.push(file);
    if (!MARK.test(src)) mute.push(path.relative(ROOT, file));
  }

  if (mute.length === 0) {
    console.log(
      `  ok  env quartet ${scanned.length} surfaces, chacune dit que le score est estimé`,
    );
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  quartet environnement : ${mute.length} surface(s) muette(s)\n`);
    for (const p of mute) console.error(`    ${p}`);
    console.error(
      "\n    Ces quatre libs ne lisent que le seed — aucune donnée ATMO, CBS,\n" +
        "    Propluvia, BRGM ou Géorisques n'est ingérée. Une surface qui publie\n" +
        "    leur score doit dire qu'il est estimé et ce qu'il n'est pas (mesure\n" +
        "    en station, relevé acoustique, arrêté en vigueur, zonage parcellaire).\n" +
        "    Nommer ces organismes en « cadres de référence » est correct ; en\n" +
        "    « sources » ne l'est pas.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Moteurs propriétaires (F47 santé, F50 emploi, F57 vélo, F58 sécurité,
// F59 démographie, F60 services publics) : une surface qui publie ces scores
// doit dire qu'ils sont ESTIMÉS.
//
// Même défaut que le quartet environnement, dans cinq familles de plus, trouvé
// le 2026-09-10. `healthcare-access`, `employment-market`, `safety-deep`,
// `public-services` et `cycling-mobility` n'importent que `CityLight` : rien
// n'est ingéré, tout est calculé depuis le seed. Leurs propres en-têtes disent
// « Aucune dépendance externe » et rangent les organismes en « sources de
// référence ». Les surfaces, elles, écrivaient « Sources : DREES · CNOM · ARS »,
// « Sources : INSEE · DARES · SIRENE », « détail SSMSI » jusque dans le <title>,
// « These figures come from SSMSI [...] expressed per 1,000 residents » — donc
// « chiffre publié par ces organismes ». Il ne l'est pas.
//
// `demography` est le cas mixte et il a sa propre règle : vieillissement et
// trajectoire sont MESURÉS au recensement Insee (538/540 villes, via
// lib/city-population), jeunes actifs et renouvellement sont estimés. Une
// surface démographie doit donc dire lequel est lequel — pas « estimé » en bloc,
// qui serait faux dans l'autre sens — d'où un marqueur distinct.
//
// Les organismes restent NOMMÉS, comme cadres de référence : ils calent les
// paliers, on ne reprend pas leurs relevés.
{
  const FAMILIES = [
    {
      // Cas mixte depuis le 2026-11-01 : généralistes (APL DREES), urgences et
      // pharmacies (BPE Insee) sont MESURÉS pour 591/593 villes, les
      // spécialistes restent estimés. La surface doit dire les deux.
      name: "santé",
      uses: /computeHealthcareAccess\b|@\/lib\/healthcare-access"/,
      mark: /mesur(é|ée|és|ées)|[Mm]easured/,
      alsoMark: /estimé|estimés|estimées|estimation|[Ee]stimated|[Ee]stimate\b/,
    },
    {
      // Cas mixte depuis le 2026-11-01 : chômage (recensement), évolution de
      // l'emploi et salaires (base tous salariés) sont MESURÉS par l'Insee pour
      // 591/593 villes, le mix sectoriel reste estimé. La surface dit les deux.
      name: "emploi",
      uses: /computeEmploymentMarket\b|@\/lib\/employment-market"/,
      mark: /mesur(é|ée|és|ées)|[Mm]easured/,
      alsoMark: /estimé|estimés|estimées|estimation|[Ee]stimated|[Ee]stimate\b/,
    },
    {
      // Cas mixte depuis le 2026-11-04 : NO2, PM2.5 et ozone MESURÉS en station
      // de fond (≤ AIR_MEASURED_MAX_KM) pour la plupart des villes, pollens
      // toujours estimés, et les villes sans station restent estimées.
      name: "air",
      uses: /computeAirQuality\b|@\/lib\/air-quality"/,
      mark: /mesur(é|ée|és|ées)|[Mm]easured/,
      alsoMark: /estimé|estimés|estimées|estimation|[Ee]stimated|[Ee]stimate\b/,
    },
    {
      name: "sécurité",
      uses: /computeSafetyDeep\b|@\/lib\/safety-deep"/,
      mark: /pas les faits enregistrés|estimation communale|[Ee]stimation structurelle|profil estimé|estimé|estimés|estimées|commune-level estimate|not recorded crime|not the offences recorded|[Ss]tructural estimate/,
    },
    {
      name: "services publics",
      uses: /computePublicServices\b|@\/lib\/public-services"/,
      mark: /pas l'annuaire|annuaire d'équipements n'est ingéré|estimation communale|[Ee]stimation structurelle|estimé|estimés|estimées|commune-level estimate|not a directory of facilities|[Ee]stimated by population|[Ss]tructural estimate/,
    },
    {
      name: "vélo",
      uses: /computeCyclingMobility\b|@\/lib\/cycling-mobility"/,
      mark: /pas une note d'enquête|pas relevés sur le terrain|estimation communale|[Ee]stimation structurelle|estimé|estimés|estimées|commune-level estimate|not a survey score|not surveyed on the ground|[Ss]tructural estimate/,
    },
    {
      name: "commerces",
      uses: /computeCommerce\b|@\/lib\/commerce"/,
      mark: /pas (d'un |un )?décompte terrain|[Pp]roxy honnête|estimation communale|[Ee]stimation structurelle|estimé|estimés|estimées|no field count|not a field count|[Hh]onest proxy|commune-level estimate|[Ss]tructural estimate/,
    },
    {
      // Cas mixte : la surface doit distinguer mesuré et estimé, pas dire
      // « estimé » en bloc (deux dimensions sur quatre sont bien mesurées).
      name: "démographie",
      uses: /computeDemography\b|@\/lib\/demography"/,
      // `<strong> mesurées</strong>` s'intercale dans plusieurs surfaces : on
      // tolère la balise entre le verbe et son complément.
      mark: /mesur(é|ée|és|ées)(<\/?strong>|\s)*(sur la commune|au recensement|commune par commune|entre les recensements|dans le recensement)|dimensions mesurées|mesure communale|measured(<\/?strong>|\s)*(for this commune|commune by commune|in the Insee census|between the)|dimensions measured|commune-level measure/,
    },
  ];

  const surfaces = [];
  (function walk(dir) {
    for (const entry of readdirSync(dir)) {
      const p = path.join(dir, entry);
      if (statSync(p).isDirectory()) walk(p);
      else if (entry.endsWith(".tsx")) surfaces.push(p);
    }
  })(path.join(ROOT, "app"));
  for (const entry of readdirSync(path.join(ROOT, "components"))) {
    if (entry.endsWith(".tsx")) surfaces.push(path.join(ROOT, "components", entry));
  }

  let scanned = 0;
  const mute = [];
  for (const file of surfaces) {
    const src = readFileSync(file, "utf8");
    for (const fam of FAMILIES) {
      if (!fam.uses.test(src)) continue;
      scanned += 1;
      if (!fam.mark.test(src) || (fam.alsoMark && !fam.alsoMark.test(src))) mute.push(`${path.relative(ROOT, file)} (${fam.name})`);
    }
  }

  if (mute.length === 0) {
    console.log(
      `  ok  moteurs   ${scanned} surfaces (santé, emploi, air, sécurité, services publics, vélo, commerces, démographie) disent ce que le score est`,
    );
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  moteurs propriétaires : ${mute.length} surface(s) muette(s)\n`);
    for (const p of mute) console.error(`    ${p}`);
    console.error(
      "\n    Ces libs ne lisent que le seed — aucune donnée SSMSI, DEPP, FUB,\n" +
        "    SIRENE ou La Poste n'est ingérée. Une\n" +
        "    surface qui publie leur score doit dire qu'il est estimé et ce qu'il\n" +
        "    n'est pas (un relevé de cabinets, le taux de chômage publié, les faits\n" +
        "    enregistrés, l'annuaire des équipements, une note d'enquête, un décompte\n" +
        "    terrain). Nommer ces\n" +
        "    organismes en « cadres de référence » est correct ; en « sources » ne\n" +
        "    l'est pas.\n" +
        "    La démographie est le cas mixte : vieillissement et trajectoire SONT\n" +
        "    mesurés au recensement Insee, jeunes actifs et renouvellement ne le sont\n" +
        "    pas — la surface doit dire lequel est lequel, pas « estimé » en bloc.\n" +
        "    La santé aussi, depuis le 2026-11-01 : généralistes (APL DREES),\n" +
        "    urgences et pharmacies (BPE Insee) sont mesurés, les spécialistes\n" +
        "    estimés — la surface doit nommer les deux. L'emploi de même : chômage,\n" +
        "    évolution de l'emploi et salaires mesurés (Insee), mix sectoriel estimé.\n" +
        "    L'air depuis le 2026-11-04 : NO2, PM2.5 et ozone mesurés en station de\n" +
        "    fond, pollens (et villes sans station) estimés.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Zones protégées (F62) : une surface qui publie la couverture doit dire que le
// disque compte la mer.
//
// C'est la seule des trois composantes de la biodiversité qui publie encore un
// chiffre, et sur 101 villes sur 540 ce chiffre mélange du sol et de l'eau des
// deux côtés de la fraction : le disque de 15 km est rastérisé sans distinguer
// la mer du sol (dénominateur) et les sites Natura 2000 marins y sont comptés
// comme n'importe quel zonage (numérateur). Trouvé le 2026-09-17.
//
// Même forme de garde que le quartet environnement et les six moteurs, et pour
// la même raison : le correctif tient en quatre surfaces, il s'en est déjà
// perdu un en n'en traitant qu'une sur huit (09/09), et ni `tsc` ni le build ne
// peuvent voir qu'une page a cessé de le dire.
{
  const PUBLISHES = /weightedCoverage|protectionCoverage|rankByProtection|PROTECTION_MEDIAN_COVERAGE/;
  // Un marqueur par locale. On exige le mot qui porte le fait — la mer dans le
  // disque — pas une phrase générique sur les limites de l'indicateur.
  const MARK = /disque .{0,40}mer|en partie en mer|part du disque .{0,30}eau|disc .{0,40}sea|partly at sea|part of the disc is sea/i;
  // ⚠️ Sur le code rendu, **commentaires retirés** : la première version de ce
  // garde passait alors que la prose avait été effacée, parce que le
  // commentaire qui pose la règle (« villes dont le disque atteint la mer »)
  // satisfaisait la règle. Même piège qu'au garde F64 du 15/09.
  const stripComments = (src) =>
    src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[ \t]*\/\/.*$/gm, " ");

  const surfaces = [];
  (function walk(dir) {
    for (const entry of readdirSync(dir)) {
      const p = path.join(dir, entry);
      if (statSync(p).isDirectory()) walk(p);
      else if (entry.endsWith(".tsx")) surfaces.push(p);
    }
  })(path.join(ROOT, "app"));
  for (const entry of readdirSync(path.join(ROOT, "components"))) {
    if (entry.endsWith(".tsx")) surfaces.push(path.join(ROOT, "components", entry));
  }

  const scanned = [];
  const mute = [];
  for (const file of surfaces) {
    const src = stripComments(readFileSync(file, "utf8"));
    if (!PUBLISHES.test(src)) continue;
    scanned.push(file);
    if (!MARK.test(src)) mute.push(path.relative(ROOT, file));
  }

  // Le compte de villes concernées est dérivé, jamais écrit à la main : une
  // passe de collecte qui déplacerait le trait de côte déplacerait ce nombre.
  const { PROTECTION_SEA_COUNT, PROTECTION_RANKED_COUNT } = load("lib/protected-areas-ranking.ts");

  if (mute.length === 0) {
    console.log(
      `  ok  protégées ${scanned.length} surfaces, chacune dit que le disque compte la mer` +
        ` · ${PROTECTION_SEA_COUNT}/${PROTECTION_RANKED_COUNT} villes concernées`,
    );
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  zones protégées : ${mute.length} surface(s) muette(s)\n`);
    for (const p of mute) console.error(`    ${p}`);
    console.error(
      "\n    Le disque de 15 km est découpé sans distinguer la mer du sol. Sur\n" +
        `    ${PROTECTION_SEA_COUNT} villes sur ${PROTECTION_RANKED_COUNT} il déborde sur la mer ouverte : l'eau compte au\n` +
        "    dénominateur comme du sol qui aurait pu être protégé, et les sites\n" +
        "    périmètres MARINS qui la couvrent comptent au numérateur. Le\n" +
        "    pourcentage publié n'est donc pas la part du sol sous protection, et\n" +
        "    une surface qui l'affiche doit le dire — `protectionSeaDistanceKm`\n" +
        "    (lib/biodiversity.ts) dit ville par ville si le cas se pose.\n" +
        "    ⚠️ On le dit, on ne le repondère pas : redresser demande un masque\n" +
        "    terre/mer à l'ingest, pas un correctif d'affichage.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Zones protégées (F62), second garde : une surface ne lit jamais `areaHa` nu.
//
// `ProtectedArea.areaHa` est la part du périmètre qui tombe dans le disque,
// mesurée sur une grille de 250 m. Une cellule pèse 6,25 ha, donc tout ce qui
// est plus fin rend **0** — et les deux pages ville affichaient « 0 ha » en
// face d'un périmètre qui existe : 404 entrées sur 4 511, sur 239 villes.
// Hayange annonçait « 0 % du disque sous protection » au-dessus de la Réserve
// Naturelle Nationale d'Hettange-Grande, Châtellerault « 0 ha » en face du
// Parc Naturel Régional Loire-Anjou-Touraine. Trouvé le 2026-09-28.
//
// Même forme que `countWithFloor` et `groupSpecies` : la règle tient dans une
// fonction, et le seul moyen de la contourner est de relire le champ brut.
{
  const stripComments = (src) =>
    src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[ \t]*\/\/.*$/gm, " ");
  const surfaces = [];
  (function walk(dir) {
    for (const entry of readdirSync(dir)) {
      const p = path.join(dir, entry);
      if (statSync(p).isDirectory()) walk(p);
      else if (entry.endsWith(".tsx")) surfaces.push(p);
    }
  })(path.join(ROOT, "app"));
  for (const entry of readdirSync(path.join(ROOT, "components"))) {
    if (entry.endsWith(".tsx")) surfaces.push(path.join(ROOT, "components", entry));
  }

  const raw = [];
  let scanned = 0;
  for (const file of surfaces) {
    const src = stripComments(readFileSync(file, "utf8"));
    if (!/areaWithinDisc|\.areaHa\b/.test(src)) continue;
    scanned++;
    if (/\.areaHa\b/.test(src)) raw.push(path.relative(ROOT, file));
  }

  // Dérivé, jamais recopié : une passe de collecte qui changerait le pas de la
  // grille déplacerait ce compte, et un nombre en dur mentirait le lendemain.
  const { PROTECTION_AREA_BELOW_GRID_COUNT, PROTECTION_AREA_BELOW_GRID_CITIES, PROTECTION_GRID_CELL_HA } =
    load("lib/biodiversity.ts");

  if (raw.length === 0) {
    console.log(
      `  ok  périmètres ${scanned} surface(s) passent par areaWithinDisc` +
        ` · ${PROTECTION_AREA_BELOW_GRID_COUNT} périmètres sous la cellule de ${PROTECTION_GRID_CELL_HA} ha,` +
        ` sur ${PROTECTION_AREA_BELOW_GRID_CITIES} villes`,
    );
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  zones protégées : ${raw.length} surface(s) lisent areaHa nu\n`);
    for (const p of raw) console.error(`    ${p}`);
    console.error(
      `\n    Une cellule de grille pèse ${PROTECTION_GRID_CELL_HA} ha : sous ce plancher\n` +
        `    \`areaHa\` vaut 0, et « 0 ha » en face d'un périmètre recensé se lit\n` +
        `    comme une absence. ${PROTECTION_AREA_BELOW_GRID_COUNT} périmètres sont dans ce cas, sur\n` +
        `    ${PROTECTION_AREA_BELOW_GRID_CITIES} villes. Passer par \`areaWithinDisc()\`\n` +
        "    (lib/biodiversity.ts), qui rend `belowGrid` et une borne au lieu du zéro.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Tables de classement (`lib/rankings-meta.ts`, `lib/rankings-en.ts`) : une
// description ne peut pas annoncer « Sources : <organisme> ».
//
// Même défaut que le quartet environnement (09/09) et que les six moteurs
// propriétaires (09/10), dans le dernier endroit que leur garde ne pouvait pas
// voir : il ne parcourt que `app/**` et `components/*.tsx`, or ces deux tables
// sont de la PROSE rendue sur les 19 pages `/classements/[slug]` et leurs
// jumelles — texte de la page, meta description et JSON-LD.
//
// `getRankedCities` (lib/rankings.ts) trie sur les axes éditoriaux du seed, plus
// `data/housing.ts` pour « logement » et les `characterTags` pour « bord-de-mer ».
// Aucune donnée DREES, Michelin, FUB, ATMO, DVF, SHOM ou SSMSI n'est ingérée.
// Sept descriptions FR et une EN annonçaient pourtant « Sources : … » (audit
// 2026-09-11) — deux d'entre elles se contredisaient dans leur propre
// méthodologie, qui précisait que Michelin et la note FUB « ne sont pas
// injectés ». Les organismes restent NOMMÉS, comme cadres de référence.
{
  const TABLES = ["lib/rankings-meta.ts", "lib/rankings-en.ts"];
  const claims = [];
  for (const rel of TABLES) {
    const src = readFileSync(path.join(ROOT, rel), "utf8");
    src.split("\n").forEach((line, i) => {
      if (/Sources ?:/i.test(line)) claims.push(`${rel}:${i + 1}`);
    });
  }

  if (claims.length === 0) {
    console.log(
      `  ok  classements ${TABLES.length} tables, aucune description n'annonce « Sources : <organisme> »`,
    );
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  tables de classement : ${claims.length} « Sources : » publiée(s)\n`);
    for (const p of claims) console.error(`    ${p}`);
    console.error(
      "\n    Les 19 classements sont triés depuis les axes éditoriaux du seed —\n" +
        "    rien n'est ingéré de DREES, Michelin, Gault & Millau, INAO, FUB,\n" +
        "    Géovélo, ATMO, Ademe, Cerema, Dares, Arcep, DVF, SHOM ni SSMSI. Écrire\n" +
        "    « Sources : <organisme> » se lit comme « chiffre publié par cet\n" +
        "    organisme » ; il ne l'est pas. Nommer ces organismes en « cadres de\n" +
        "    référence », ou dire ce que le score N'EST PAS, est correct.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Profils « Pour qui » : un profil qui pondère un moteur propriétaire doit dire
// dans SA PROPRE intro que le score est estimé.
//
// Troisième endroit que la garde `moteurs` ne peut pas voir, après
// `lib/rankings-meta.ts` (11/09) : elle ne parcourt que `app/**` et
// `components/*.tsx`, or l'intro d'un profil est de la prose rendue sur
// `/pour-qui/[profil]`, dans sa meta description et dans le bloc « parfait
// pour » de `lib/honest-reviews.ts`.
//
// Le contrôle est par ENTRÉE et non par fichier, volontairement : `PROFILE_PAGES`
// est un seul tableau, donc un marqueur posé par un profil satisferait tous les
// autres — c'est exactement le piège du 17/09, où un commentaire qui posait la
// règle suffisait à valider la surface. Un profil qui pondère `healthcareAccess`
// ou `healthcareScarcity` publie un top 20 tiré d'un composite que personne n'a
// relevé sur le terrain : il doit le dire lui-même.
{
  const src = readFileSync(path.join(ROOT, "lib/profile-pages.ts"), "utf8");
  // Une entrée commence à `slug:` et court jusqu'au `slug:` suivant.
  const parts = src.split(/\n {4}slug: "/).slice(1);
  const ENGINE_KEYS = /healthcareAccess:|healthcareScarcity:/;
  const MARK = /pas un relev|estimation construite|estimation communale|estimé|estimés|estimées/;
  const mute = [];
  let weighted = 0;
  for (const part of parts) {
    const slug = part.slice(0, part.indexOf('"'));
    const weightsAt = part.indexOf("weights:");
    if (weightsAt < 0) continue;
    const weights = part.slice(weightsAt, part.indexOf("reasonHint:", weightsAt));
    if (!ENGINE_KEYS.test(weights)) continue;
    weighted += 1;
    // On relit l'intro seule : le marqueur doit être dans le texte publié, pas
    // dans un commentaire de pondération.
    const introAt = part.indexOf("intro:");
    const intro = introAt < 0 ? "" : part.slice(introAt, weightsAt);
    if (!MARK.test(intro)) mute.push(slug);
  }

  if (mute.length === 0) {
    console.log(
      `  ok  pour-qui  ${weighted} profil(s) pondérant le moteur santé disent que le score est estimé`,
    );
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  profils « Pour qui » : ${mute.length} intro(s) muette(s)\n`);
    for (const s of mute) console.error(`    ${s}`);
    console.error(
      "\n    `lib/healthcare-access` mesure les généralistes (APL DREES), les urgences\n" +
        "    et les pharmacies (BPE Insee), mais les spécialistes restent estimés.\n" +
        "    Un profil qui classe les villes sur ce composite doit écrire dans son\n" +
        "    intro ce qui y est estimé. La garde `moteurs` ne voit pas ce fichier : elle ne\n" +
        "    parcourt que app/** et components/*.tsx.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Fiches expat retour : un nom de pays ne se compose pas à la main.
//
// Défaut trouvé le 2026-09-16. `ExpatCountryProfile` portait deux champs
// OPTIONNELS — `depuisLabel` et `auLabel` — dont le repli silencieux valait
// « le » et « Au ». Les six fiches les plus anciennes ne les avaient jamais
// renseignés, donc trois pages publiaient « Rentrer en France depuis le
// Suisse », « le Belgique », « le Allemagne » et les en-têtes de tableau
// assortis ; les quatre fiches en « l' » rendaient « depuis l' Espagne », le
// JSX insérant une espace que l'élision refuse ; et les 23 `<title>` portaient
// le nom NU, sans aucun article.
//
// Le champ est désormais requis (`article`) et les quatre tournures se
// dérivent (`lib/country-article.ts`), donc `tsc` arrête la fiche suivante. Ce
// garde-ci couvre l'autre moitié du défaut, que le typage ne voit pas : une
// SURFACE qui recompose « depuis » + nom nu, et un compte de pays écrit en dur
// — la description du hub annonçait « 18 pays » pour 23, et son paragraphe
// d'intro nommait les 18 mêmes (même dérive que la liste du sitemap).
{
  const SURFACES = [
    "app/expat-retour/page.tsx",
    "app/expat-retour/[pays]/page.tsx",
    "components/ExpatQuiz.tsx",
  ];
  // Prépositions après lesquelles un nom de pays doit porter son article.
  const PREPOSITION = /(?:^|[\s>"'`])(?:[Dd]epuis|de|du|des|d')\s*$/;
  const offences = [];

  // ⚠️ Les commentaires sont retirés avant lecture, numéros de ligne conservés.
  // Un commentaire qui pose la règle cite forcément la formulation qu'elle
  // interdit — celui du hub rappelle qu'il annonçait « 18 pays » pour 23, et le
  // garde s'accusait lui-même au premier lancement (même piège que
  // `news:selftest`, cf. CLAUDE.md § F64).
  const stripComments = (src) =>
    src
      .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
      .replace(/(^|[^:])\/\/[^\n]*/g, (m, lead) => lead + " ".repeat(m.length - lead.length));

  for (const rel of SURFACES) {
    const src = stripComments(readFileSync(path.join(ROOT, rel), "utf8"));
    src.split("\n").forEach((line, i) => {
      const where = `${rel}:${i + 1}`;
      // Les deux champs supprimés ne doivent pas revenir : leur repli est
      // exactement ce qui a rendu le défaut invisible pendant des mois.
      if (/\b(?:depuisLabel|auLabel)\b/.test(line)) {
        offences.push(`${where}  champ à repli silencieux réintroduit`);
      }
      // Nom de pays interpolé juste après une préposition.
      for (const m of line.matchAll(/\$?\{\s*(?:country|c)\.name\s*\}/g)) {
        if (PREPOSITION.test(line.slice(0, m.index))) {
          offences.push(`${where}  « ${line.trim().slice(0, 72)} »`);
        }
      }
      // Compte de pays en dur, hors longueur dérivée du tableau.
      if (/\b\d{1,3}\s+pays\b/.test(line) && !/EXPAT_COUNTRIES\.length/.test(line)) {
        offences.push(`${where}  compte de pays écrit en dur`);
      }
    });
  }

  // ── Le sous-ensemble EN, qui commande un hreflang ────────────────────────
  //
  // `app/[locale]/expat-return/[slug]` ne génère que `EN_EXPAT_COUNTRY_SLUGS`,
  // et depuis le 2026-09-17 il déclare pour chacune sa jumelle FR
  // `/expat-retour/depuis-<slug>` en hreflang, **sans condition** — il peut se
  // le permettre parce que la route FR couvre les 23 pays.
  //
  // Ce que `tsc` ne voit pas : un `Set` de chaînes littérales est bien typé,
  // qu'il nomme un pays du tableau ou une faute de frappe. Un slug EN sans
  // fiche FR ferait donc deux dégâts d'un coup — une page EN qui rend
  // `notFound()` et un hreflang qui annonce une URL FR en 404, ce qui coûte
  // plus cher que pas de hreflang du tout (CLAUDE.md § hreflang).
  const { EXPAT_COUNTRIES, EN_EXPAT_COUNTRY_SLUGS } = load("lib/expat-return.ts");
  const frSlugs = new Set(EXPAT_COUNTRIES.map((c) => c.slug));
  for (const slug of EN_EXPAT_COUNTRY_SLUGS) {
    if (!frSlugs.has(slug)) {
      offences.push(
        `lib/expat-return.ts  EN_EXPAT_COUNTRY_SLUGS contient « ${slug} », qui n'est le slug d'aucune fiche`,
      );
    }
  }

  if (offences.length === 0) {
    console.log(
      `  ok  expat     ${SURFACES.length} surfaces, aucun nom de pays sans article ni compte en dur` +
        ` · ${EN_EXPAT_COUNTRY_SLUGS.size}/${EXPAT_COUNTRIES.length} fiches ont une jumelle EN, toutes réelles`,
    );
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  fiches expat : ${offences.length} composition(s) à la main\n`);
    for (const o of offences) console.error(`    ${o}`);
    console.error(
      "\n    Un nom de pays passe par `lib/country-article.ts` : `countryWithArticle`\n" +
        "    (« la Suisse », « l'Allemagne », « les États-Unis », « Singapour »),\n" +
        "    `countryFrom` pour la provenance (« de Suisse », « du Japon », « des\n" +
        "    États-Unis ») ou `countryInLabel` pour un en-tête (« En », « Au »,\n" +
        "    « Aux », « À »). Écrire « depuis {country.name} » rend « depuis\n" +
        "    Mexique » ; concaténer l'article en JSX rend « depuis l' Espagne ».\n" +
        "    Et un compte de pays se dérive d'`EXPAT_COUNTRIES.length` : celui du\n" +
        "    hub annonçait 18 pays pour 23 après cinq fiches ajoutées.\n",
    );
  }
}

// ---------------------------------------------------------------------------
// Série « quitter » : un loyer cité doit être celui que la page ville rend.
//
// Défaut mesuré le 2026-09-29. Les 48 guides `quitter-<ville>-guide-2026`
// publiaient leurs propres loyers, sur une échelle cohérente mais qui n'est pas
// la nôtre : sur les 95 figures de loyer de la série, 88 % s'écartaient de plus
// de 10 % de `data/housing.ts`, la médiane des écarts signés valait −24,4 % et
// 65 des 84 divergences tiraient vers le bas. `quitter-le-mans` annonçait un T2
// à ~390 €/mois quand `/villes/le-mans` rend 650 €, `quitter-angers` ~490 €
// contre 750 € : une contradiction visible en un clic, exactement le mode de
// défaillance des 1 026 figures de score du 2026-08-10 (CLAUDE.md § pipeline).
// Les prix au m² de la même série, eux, concordent (médiane des écarts 0,0 %) —
// c'était donc bien l'échelle de loyer, et elle seule.
//
// `tsc` ne peut pas le voir (un nombre dans une chaîne est bien typé) et la
// garde de citations de ce fichier compare aux scores du seed, pas aux loyers.
//
// La garde est volontairement NARROW, comme celle des scores cités : elle ne
// contrôle que la forme « T2 ~X €/mois » (un marqueur de type, un montant
// unique) et **saute** tout ce qu'elle ne sait pas attribuer avec certitude —
// les fourchettes, les tournures directionnelles (« dépasse », « difficilement
// sous »), les claims de quartier et les fenêtres où deux villes se disputent
// le montant. Elle ne peut donc pas crier à tort ; en revanche elle ne voit pas
// un chiffre inventé sans marqueur de type. C'est un filet, pas une preuve.
{
  const { GUIDES } = load("data/guides.ts");
  const { HOUSING } = load("data/housing.ts");
  const { CITIES_SEED } = load("data/cities-seed.ts");

  const TOLERANCE = 0.12;
  const SERIES = GUIDES.filter((g) => /^quitter-.+-guide-2026$/.test(g.slug));

  // Noms de ville à casse conservée : en minuscules, « sens », « tours »,
  // « gap » et « apt » sont des mots français courants, et l'attribution
  // partirait sur la mauvaise ville.
  const CITY_NAMES = CITIES_SEED
    .map((c) => ({ name: String(c.name).replace(/\s*\(.*\)$/, ""), slug: c.slug }))
    .filter((c) => HOUSING[c.slug])
    .sort((a, b) => b.name.length - a.name.length);

  const nameHits = (text) => {
    const found = new Set();
    for (const { name, slug } of CITY_NAMES) {
      let from = 0;
      for (;;) {
        const i = text.indexOf(name, from);
        if (i < 0) break;
        const before = text[i - 1] ?? " ";
        const after = text[i + name.length] ?? " ";
        if (!/[\p{L}-]/u.test(before) && !/[\p{L}-]/u.test(after)) found.add(slug);
        from = i + 1;
      }
    }
    return found;
  };

  // Attribution nº 1 : la ville est collée au montant — « 850 €/mois à Nantes »,
  // « ~680 € Pau », « 900 €/mois centre Bordeaux ». Rien ne peut s'interposer,
  // pas même une fin de phrase : c'est ce qui a fait attribuer « 710 € » à Paris
  // au premier jet de cette garde, sur la seule foi d'un « TGV Paris » qui
  // suivait le point.
  const CONNECTOR = /^\s*(?:\/mois)?[ ,;:]*(?:centre[- ]ville |centre |intra-muros |à |au |aux |en |dans |de |pour )?/;
  const cityGluedAfter = (tail) => {
    const m = CONNECTOR.exec(tail);
    const rest = tail.slice(m ? m[0].length : 0);
    if (/^[.!?]/.test(tail.trimStart())) return null;
    for (const { name, slug } of CITY_NAMES) {
      if (rest.startsWith(name)) {
        const after = rest[name.length] ?? " ";
        if (!/[\p{L}-]/u.test(after)) return slug;
      }
    }
    return null;
  };

  // Attribution nº 2 : le segment de phrase qui porte le montant ne nomme aucune
  // autre ville que celle du guide, et ne compare rien. Le découpage exige une
  // espace puis une majuscule, sinon « 63 000 hab., à 1h de Brest » ouvrirait un
  // faux segment.
  const COMPARISON = /\bvs\b|contre|supérieur|inférieur|comparable|similaire|plus cher|moins cher|plus élevé|plus bas|équivalent/i;
  const namesIn = (text) => {
    const found = new Set();
    for (const { name, slug } of CITY_NAMES) {
      let from = 0;
      for (;;) {
        const i = text.indexOf(name, from);
        if (i < 0) break;
        const before = text[i - 1] ?? " ";
        const after = text[i + name.length] ?? " ";
        if (!/[\p{L}-]/u.test(before) && !/[\p{L}-]/u.test(after)) found.add(slug);
        from = i + 1;
      }
    }
    return found;
  };

  // « T2 » … « 680 € », montant unique, pas un prix au m².
  const CLAIM = /\bT([123])\b[^.!?€]{0,40}?(\d[\d   ]*)\s*€/g;
  const DIRECTIONAL = /dépasse|au-delà|difficilement|à partir de|jusqu'à|minimum|plus de|moins de|quartier/i;

  const offences = [];
  let checked = 0;

  for (const g of SERIES) {
    const guideCity = g.slug.replace(/^quitter-/, "").replace(/-guide-2026$/, "");
    const fields = [
      ["metaDesc", g.metaDesc ?? ""],
      ["intro", g.intro ?? ""],
      ...(g.sections ?? []).map((s, i) => [`s${i}`, s.body ?? ""]),
    ];
    for (const [field, text] of fields) {
      CLAIM.lastIndex = 0;
      let m;
      while ((m = CLAIM.exec(text)) !== null) {
        const amount = Number(m[2].replace(/[   ]/g, ""));
        if (!Number.isFinite(amount) || amount < 100 || amount > 5000) continue;
        const end = m.index + m[0].length;
        // Prix au m² : ce n'est pas un loyer.
        if (/^\s*\/?\s*(m²|m2)/.test(text.slice(end, end + 6))) continue;
        // Fourchette : « 1 100–1 500 € », « entre 1 300 et 1 600 € ».
        if (/[-–—]\s*$|\bentre\b[^.]*$|\bet\s*$/.test(m[0].slice(0, m[0].indexOf(m[2])))) continue;
        if (/^\s*(?:[-–—]|à\s*\d)/.test(text.slice(end - 1).replace(/^€/, ""))) continue;
        const sentStart = Math.max(0, text.lastIndexOf(".", m.index) + 1);
        let sentEnd = text.indexOf(".", end);
        if (sentEnd < 0) sentEnd = text.length;
        const sentence = text.slice(sentStart, sentEnd);
        // Tournure directionnelle ou claim de quartier : pas une égalité.
        if (DIRECTIONAL.test(sentence)) continue;

        let city = cityGluedAfter(text.slice(end - 1).replace(/^€/, ""));
        if (!city) {
          const segments = text.split(/(?<=[.!?])\s+(?=[A-ZÉÈÀÂÎÔÛÇ«])/);
          let offset = 0;
          let segment = null;
          for (const seg of segments) {
            const at = text.indexOf(seg, offset);
            if (at <= m.index && m.index < at + seg.length) { segment = seg; break; }
            offset = at + seg.length;
          }
          if (segment && !COMPARISON.test(segment)) {
            const named = nameHits(segment);
            named.delete(guideCity);
            if (named.size === 0 && nameHits(segment).has(guideCity)) city = guideCity;
          }
        }
        if (!city) continue; // attribution ambiguë : la garde se tait

        const h = HOUSING[city];
        if (!h) continue;
        const ref = m[1] === "1" ? h.avgRentT1 : m[1] === "2" ? h.avgRentT2 : h.avgRentT3;
        checked++;
        const gap = (amount - ref) / ref;
        if (Math.abs(gap) > TOLERANCE) {
          offences.push(
            `${g.slug} ${field}  T${m[1]} cité ${amount} € pour ${city} ` +
              `(HOUSING : ${ref} €, ${(gap * 100).toFixed(0)} %)`,
          );
        }
      }
    }
  }

  if (offences.length === 0) {
    console.log(
      `  ok  loyers    ${SERIES.length} guides « quitter », ${checked} loyers cités attribuables,` +
        ` tous à moins de ${Math.round(TOLERANCE * 100)} % de data/housing.ts`,
    );
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  série « quitter » : ${offences.length} loyer(s) hors de data/housing.ts\n`);
    for (const o of offences) console.error(`    ${o}`);
    console.error(
      "\n    Un loyer cité dans un guide doit être celui que la page ville rend,\n" +
        "    c'est-à-dire `HOUSING[slug].avgRentT1|T2|T3` (`data/housing.ts`). La\n" +
        "    série publiait sa propre échelle, ~24 % sous la nôtre en médiane :\n" +
        "    un lecteur qui cliquait sur la ville voyait l'autre chiffre. Si le\n" +
        "    loyer de référence est faux, on corrige `data/housing.ts` et les 540\n" +
        "    pages avec, pas la prose d'un guide ; et une phrase sans chiffre vaut\n" +
        "    mieux qu'un chiffre que nos données démentent.\n",
    );
  }
}

// Sites de CHU (F47) : chaque entrée de `CHU_SITES` doit désigner une ville du
// seed, et porter SES coordonnées.
//
// C'est le garde que le défaut du 2026-09-28 appelait. Jusqu'au 2026-09-30,
// `lib/healthcare-access.ts` testait l'appartenance du slug de la commune à un
// `Set` de villes « hébergeant un CHU » ; ce `Set` portait `"saint-denis"` sous
// le commentaire « CHU DROM », c'est-à-dire **Saint-Denis (Seine-Saint-Denis)**,
// qui n'a pas de CHU, pendant que `saint-denis-reunion`, qui héberge le site
// Félix-Guyon, n'y figurait pas. Un `Set` de littéraux est parfaitement bien
// typé quand il désigne la mauvaise ville, et les deux composites valaient 2,9,
// donc aucun contrôle sur le score ne pouvait le voir. Même précédent que le
// garde `EN_EXPAT_COUNTRY_SLUGS`.
//
// La table porte désormais un nom de commune ET ses coordonnées : on vérifie
// les deux l'un par l'autre. Un nom qui ne désigne aucune ville du seed échoue ;
// un nom juste avec les coordonnées d'une homonyme échoue aussi, ce qui est
// exactement la forme qu'avait le défaut.
{
  const { CHU_SITES, CHU_SITE_COUNT, nearestChuSite } = load("lib/healthcare-access.ts");
  const { CITIES_SEED } = load("data/cities-seed.ts");
  const byName = new Map(CITIES_SEED.map((c) => [c.name, c]));

  const offences = [];
  const seen = new Set();
  for (const site of CHU_SITES) {
    const city = byName.get(site.commune);
    if (!city) {
      offences.push(`${site.commune} — aucune ville du seed ne porte ce nom`);
      continue;
    }
    if (seen.has(site.commune)) offences.push(`${site.commune} — entrée en double`);
    seen.add(site.commune);
    // Tolérance volontairement serrée : les coordonnées sont celles du seed,
    // recopiées, pas une saisie indépendante. Tout écart est une erreur de
    // report — typiquement celle d'une commune homonyme.
    const drift = Math.max(
      Math.abs(city.latitude - site.lat),
      Math.abs(city.longitude - site.lng),
    );
    if (drift > 0.001) {
      offences.push(
        `${site.commune} — coordonnées ${site.lat},${site.lng} au lieu de ` +
          `${city.latitude},${city.longitude} dans le seed`,
      );
      continue;
    }
    // La commune d'implantation doit se mesurer à 0 km d'elle-même : c'est ce
    // qui relie la table au calcul qui la consomme.
    const d = nearestChuSite(city);
    if (d.km !== 0) offences.push(`${site.commune} — ${d.km} km de son propre site`);
  }

  if (offences.length === 0) {
    console.log(`  ok  CHU ${CHU_SITE_COUNT} communes d'implantation, toutes au seed avec ses coordonnées`);
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  sites de CHU : ${offences.length} entrée(s) invalide(s)\n`);
    for (const o of offences) console.error(`    ${o}`);
    console.error(
      "\n    `CHU_SITES` (lib/healthcare-access.ts) porte les communes d'implantation\n" +
        "    des sites de CHU et leurs coordonnées, qui doivent être celles que\n" +
        "    `data/cities-seed.ts` publie pour la commune du même nom. Le défaut que\n" +
        "    ce garde existe pour attraper est l'homonymie : `\"saint-denis\"` a crédité\n" +
        "    Saint-Denis (Seine-Saint-Denis) d'un CHU pendant que Saint-Denis (La\n" +
        "    Réunion), qui en héberge un, n'était pas crédité — sans qu'aucun type ni\n" +
        "    aucun score ne bronche.\n",
    );
  }
}

// Départements limitrophes (F60) : la table est écrite à la main, donc une faute
// de frappe sur un nom est bien typée et passe `tsc` ; elle ferait un voisin
// fantôme (lien absent) ou un département isolé. On exige que chaque nom existe
// au seed et que tout département métropolitain ait au moins un voisin (seuls
// les DROM, territoires insulaires ou isolés, n'en ont pas).
{
  const { neighborDepartments, deptNeighborProblems } = load("lib/dept-neighbors.ts");
  const { CITIES_SEED } = load("data/cities-seed.ts");
  const offences = deptNeighborProblems().map((n) => `${n} — nom absent du seed`);
  const drom = new Set(["Guadeloupe", "Martinique", "Guyane", "La Réunion", "Mayotte"]);
  for (const d of new Set(CITIES_SEED.map((c) => c.department))) {
    if (!drom.has(d) && neighborDepartments(d).length === 0) {
      offences.push(`${d} — aucun département limitrophe`);
    }
  }
  if (offences.length === 0) {
    console.log("  ok  départements limitrophes : tous les noms existent, aucun département métropolitain isolé");
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  départements limitrophes : ${offences.length} problème(s)\n`);
    for (const o of offences) console.error(`    ${o}`);
    console.error("\n    Voir `lib/dept-neighbors.ts` (table écrite à la main, noms du seed).\n");
  }
}

// Palmarès mensuel (R13.2) : aucune édition d'un mois futur ne doit être rendue.
// Défaut constaté le 2026-10-07 : `GUIDES` publiait déjà novembre 2026, décembre
// 2026 et janvier 2027. Les éditions préparées en avance vivent dans
// `data/palmares-drafts.ts`, que rien de rendu ne doit importer. Une édition
// entre dans `GUIDES` à partir du 2 du mois que porte son slug.
{
  const MONTHS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
  const { GUIDES } = load("data/guides.ts");
  const { PALMARES_DRAFTS } = load("data/palmares-drafts.ts");
  const now = new Date();
  const nowKey = now.getUTCFullYear() * 12 + now.getUTCMonth() - (now.getUTCDate() < 2 ? 1 : 0);
  const offences = [];
  let published = 0;
  for (const g of GUIDES) {
    const m = g.slug.match(/^palmares-([a-z]+)-(\d{4})-/);
    if (!m) continue;
    const mi = MONTHS.indexOf(m[1]);
    if (mi < 0) { offences.push(`${g.slug} — mois illisible dans le slug`); continue; }
    published++;
    if (Number(m[2]) * 12 + mi > nowKey) offences.push(`${g.slug} — édition d'un mois futur publiée dans GUIDES`);
  }
  const live = new Set(GUIDES.map((g) => g.slug));
  for (const d of PALMARES_DRAFTS ?? []) {
    if (live.has(d.slug)) offences.push(`${d.slug} — présent à la fois en brouillon et dans GUIDES`);
  }
  const walk = (dir) => readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) return walk(rel);
    return /\.(ts|tsx|mjs|js)$/.test(e.name) ? [rel] : [];
  });
  for (const dir of ["app", "components", "lib", "worker"]) {
    if (!existsSync(path.join(ROOT, dir))) continue;
    for (const f of walk(dir)) {
      if (readFileSync(path.join(ROOT, f), "utf8").includes("palmares-drafts")) {
        offences.push(`${f} — importe les brouillons du palmarès (ils seraient rendus)`);
      }
    }
  }
  if (offences.length === 0) {
    console.log(`  ok  palmarès   ${published} éditions publiées, aucune d'un mois futur · ${(PALMARES_DRAFTS ?? []).length} brouillon(s) non rendu(s)`);
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  palmarès : ${offences.length} problème(s)\n`);
    for (const o of offences) console.error(`    ${o}`);
    console.error("\n    Voir `data/palmares-drafts.ts` et CLAUDE.md § R13.2.\n");
  }
}

// Chemins de fichiers dans le texte des guides (2026-10-11). 2 389 « (source :
// data/cities-seed.ts) » et voisins s'affichaient tels quels aux lecteurs, FR et
// EN. Une source se cite par ce que le lecteur peut ouvrir (« notre fiche ville »,
// « Insee », « OpenStreetMap »), pas par un chemin du dépôt.
// `scripts/humanize-guide-sources.mjs` porte la table de correspondance.
{
  const PATH_RE = /\b(?:data|lib|scripts|app|components)\/[\w.-]+\.(?:ts|tsx|json|mjs)\b/;
  const offences = [];
  const walk = (value, where) => {
    if (typeof value === "string") {
      const m = value.match(PATH_RE);
      if (m) offences.push(`${where} — « ${m[0]} »`);
    } else if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${where}[${i}]`));
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, `${where}.${k}`);
  };
  const { GUIDES } = load("data/guides.ts");
  const { EN_GUIDES } = load("data/guides-en.ts");
  for (const g of GUIDES) walk(g, g.slug);
  for (const g of EN_GUIDES) walk(g, `en:${g.slug}`);
  if (offences.length === 0) {
    console.log(`  ok  sources     aucun chemin de fichier dans le texte de ${GUIDES.length + EN_GUIDES.length} guides`);
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  sources : ${offences.length} chemin(s) de fichier dans le texte des guides\n`);
    for (const o of offences.slice(0, 20)) console.error(`    ${o}`);
    console.error("\n    Citer la source lisible (« notre fiche ville », « Insee »…) : `node scripts/humanize-guide-sources.mjs`.\n");
  }
}

// --- Fil d'actualité politique (data/political-news.ts) ---------------------
//
// Le fichier est importé côté client (compte à rebours), donc il ne peut pas
// porter ses propres gardes sur `CITIES_SEED` comme `data/city-events.ts` :
// elles vivent ici. Une entrée sans source lisible, datée dans le futur, avec
// un id en double ou un slug de ville inconnu fait échouer — c'est le contrat
// de la routine `meilleurville-actu-politique`.
{
  const offences = [];
  const { POLITICAL_NEWS, ELECTION_CALENDAR } = load("data/political-news.ts");
  const { CITIES_SEED } = load("data/cities-seed.ts");
  const known = new Set(CITIES_SEED.map((c) => c.slug));
  const ids = new Set();
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  for (const n of POLITICAL_NEWS) {
    if (ids.has(n.id)) offences.push(`id en double « ${n.id} »`);
    ids.add(n.id);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date) || Number.isNaN(Date.parse(n.date))) offences.push(`${n.id} : date illisible « ${n.date} »`);
    else if (n.date > tomorrow) offences.push(`${n.id} : datée dans le futur (${n.date})`);
    if (!/^https?:\/\//.test(n.sourceUrl ?? "") || !n.source?.trim()) offences.push(`${n.id} : source manquante ou illisible`);
    if (!n.title?.trim() || !n.summary?.trim()) offences.push(`${n.id} : titre ou résumé vide`);
    for (const s of n.cities ?? []) if (!known.has(s)) offences.push(`${n.id} : ville inconnue « ${s} »`);
  }
  for (const e of ELECTION_CALENDAR) if (Number.isNaN(Date.parse(e.date))) offences.push(`calendrier : date illisible « ${e.date} »`);
  if (offences.length === 0) {
    console.log(`  ok  politique   ${POLITICAL_NEWS.length} actualités sourcées, ${ELECTION_CALENDAR.length} échéances`);
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  politique : ${offences.length} défaut(s) dans data/political-news.ts\n`);
    for (const o of offences) console.error(`    ${o}`);
  }
}

// --- Taille de CLAUDE.md -------------------------------------------------------
//
// Chaque routine relit CLAUDE.md ; les journaux de batches y avaient été ajoutés
// run après run jusqu'à 535 Ko (2026-10-29). Il est redevenu un index de règles,
// et les journaux vont dans docs/claude/. Ce plafond empêche la rechute.
{
  const CLAUDE_MD_MAX = 60_000;
  const size = statSync(path.join(ROOT, "CLAUDE.md")).size;
  if (size <= CLAUDE_MD_MAX) {
    console.log(`  ok  claude-md   ${Math.round(size / 1000)} Ko (plafond ${CLAUDE_MD_MAX / 1000} Ko)`);
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  claude-md : CLAUDE.md fait ${Math.round(size / 1000)} Ko (plafond ${CLAUDE_MD_MAX / 1000} Ko)`);
    console.error("    Les journaux de run vont dans docs/claude/<sujet>.md, pas dans CLAUDE.md.\n");
  }
}

// --- Longueur des métadonnées des pages statiques -------------------------------
//
// Google affiche ~60 caractères de titre et ~160 de description. L'audit du
// 2026-11-11 a trouvé 47 titres et 83 descriptions au-delà sur les routes
// statiques FR et EN : la partie tronquée était le plus souvent ce qui
// distinguait la page. Garde étroite, sans faux positif : elle ne lit que les
// `title:` / `description:` de premier niveau de `export const metadata` écrits
// en chaîne littérale SANS interpolation (une valeur calculée ou passée par
// `clampMeta` / `fitTitle` / `hubTitle` n'est pas lue), plus les `metaTitle` des
// thèmes Red Flags. Elle ne voit donc pas un titre gabarit trop long.
{
  const TITLE_MAX = 60;
  const DESC_MAX = 165;
  const over = [];
  let seen = 0;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) {
        // `[locale]` est le seul segment dynamique dont les pages sont statiques.
        if (name.startsWith("[") && name !== "[locale]") continue;
        walk(full);
      } else if (name === "page.tsx") {
        const src = readFileSync(full, "utf8");
        const at = src.indexOf("export const metadata");
        if (at < 0) continue;
        const end = src.indexOf("\n};", at);
        const body = src.slice(at, end < 0 ? undefined : end);
        if (/robots:\s*\{[^}]*index:\s*false/.test(body)) continue;
        const rel = path.relative(ROOT, full);
        const lit = (key) => body.match(new RegExp(`^  ${key}:\\s*\\n?\\s*"((?:[^"\\\\]|\\\\.)*)",?\\r?$`, "m"))?.[1];
        const title = lit("title");
        const desc = lit("description");
        if (title !== undefined) {
          seen++;
          if (title.length > TITLE_MAX) over.push(`${rel} : titre de ${title.length} caractères (max ${TITLE_MAX})`);
        }
        if (desc !== undefined) {
          seen++;
          if (desc.length > DESC_MAX) over.push(`${rel} : description de ${desc.length} caractères (max ${DESC_MAX})`);
        }
      }
    }
  };
  walk(path.join(ROOT, "app"));
  for (const [file, label] of [
    ["lib/red-flag-themes.ts", "thème Red Flags FR"],
    ["app/[locale]/red-flags/themes/[slug]/page.tsx", "thème Red Flags EN"],
  ]) {
    const src = readFileSync(path.join(ROOT, file), "utf8");
    for (const m of src.matchAll(/metaTitle: "((?:[^"\\]|\\.)*)"/g)) {
      seen++;
      if (m[1].length > TITLE_MAX) over.push(`${file} : metaTitle (${label}) de ${m[1].length} caractères — « ${m[1]} »`);
    }
  }
  // Guides : `metaTitle` ≤ 65, le plafond de `fitTitle` pour les titres de contenu.
  // 710 guides (448 FR, 262 EN) le dépassaient avant le 2026-11-11 ; ils ont été
  // réécrits en gardant les mots-clés de tête, pas coupés mécaniquement.
  const GUIDE_TITLE_MAX = 65;
  for (const file of ["data/guides.ts", "data/guides-en.ts"]) {
    const src = readFileSync(path.join(ROOT, file), "utf8");
    for (const m of src.matchAll(/metaTitle:\s*"((?:[^"\\]|\\.)*)"/g)) {
      seen++;
      const title = m[1].replace(/\\(.)/g, "$1");
      if (title.length > GUIDE_TITLE_MAX)
        over.push(`${file} : metaTitle de ${title.length} caractères (max ${GUIDE_TITLE_MAX}) — « ${title} »`);
    }
  }
  if (over.length === 0) {
    console.log(`  ok  meta-len    ${seen} titres et descriptions littéraux, ≤ ${TITLE_MAX} / ${DESC_MAX} caractères, metaTitle de guides ≤ ${GUIDE_TITLE_MAX}`);
  } else {
    failed = true;
    console.error(`\n  ÉCHEC  meta-len : ${over.length} métadonnée(s) trop longue(s) pour un résultat Google`);
    for (const o of over.slice(0, 20)) console.error(`    ${o}`);
    console.error("    Raccourcir à la main, ou passer la valeur par clampMeta() / fitTitle() (lib/brand.ts).\n");
  }
}

// --- Air mesuré : projection du moteur ------------------------------------------
//
// `lib/air-quality.ts` note NO2, PM2.5 et ozone depuis data/city-air-light.json,
// projection de data/city-air.json (le moteur part dans le bundle client, le
// fichier complet fait 340 Ko). Une projection périmée publierait des notes
// tirées d'une autre année que la carte « Mesuré en station » juste au-dessus.
// Et le seuil de distance du moteur doit rester celui du classement mesuré :
// sinon une ville serait notée sur une station que /qualite-de-l-air refuse.
{
  const { deriveAirLight, serializeAirLight } = await import("./city-air-light.mjs");
  const full = JSON.parse(readFileSync(path.join(ROOT, "data", "city-air.json"), "utf8"));
  const lightPath = path.join(ROOT, "data", "city-air-light.json");
  const have = existsSync(lightPath) ? readFileSync(lightPath, "utf8") : "";
  const fresh = serializeAirLight(deriveAirLight(full)) === have;
  const engineSrc = readFileSync(path.join(ROOT, "lib", "air-quality.ts"), "utf8");
  const rankSrc = readFileSync(path.join(ROOT, "lib", "air-measured-ranking.ts"), "utf8");
  const engineKm = engineSrc.match(/export const AIR_MEASURED_MAX_KM = (\d+(?:\.\d+)?);/)?.[1];
  const rankKm = rankSrc.match(/export const RANK_MAX_KM = (\d+(?:\.\d+)?);/)?.[1];
  const sameKm = engineKm !== undefined && engineKm === rankKm;
  if (fresh && sameKm) {
    console.log(`  ok  air-light   projection à jour, seuil ${engineKm} km = classement mesuré`);
  } else {
    failed = true;
    console.error("\n  ÉCHEC  air-light");
    if (!fresh) console.error("    data/city-air-light.json ne correspond pas à data/city-air.json : npm run air-quality:light");
    if (!sameKm) console.error(`    AIR_MEASURED_MAX_KM (${engineKm}) ≠ RANK_MAX_KM (${rankKm}) : le moteur et /qualite-de-l-air doivent lire les mêmes stations`);
  }
}

if (failed) {
  console.error("Intégrité des données : au moins un contrôle a échoué.");
  console.error("Le build échouerait au même endroit.");
  process.exit(1);
}
console.log("\nIntégrité des données : tous les contrôles passent.");
