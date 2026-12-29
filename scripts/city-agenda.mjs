#!/usr/bin/env node
/**
 * F71 — agenda réel des villes : concerts, spectacles, festivals, expositions,
 * salons et matchs à venir, pour les villes du seed.
 *
 *   node scripts/city-agenda.mjs                  # une passe : toute la fenêtre, toutes les villes
 *   node scripts/city-agenda.mjs --limit=50       # ne réécrit que les 50 villes les plus anciennes
 *   node scripts/city-agenda.mjs --city=lyon      # une seule ville
 *   node scripts/city-agenda.mjs --force          # même si le fichier a moins de 20 h
 *   node scripts/city-agenda.mjs --accept-drop    # écrit même si plus de la moitié des événements ont disparu
 *   node scripts/city-agenda.mjs --input=f.json   # rejoue un export déjà téléchargé, sans réseau
 *   node scripts/city-agenda.mjs --dry-run        # n'écrit rien, montre ce qui serait écrit
 *   node scripts/city-agenda.mjs --out=/tmp/x     # écrit ailleurs que dans data/
 *   node scripts/city-agenda.mjs stats            # ce que contient data/city-agenda.json
 *   node scripts/city-agenda.mjs --selftest       # contrôles hors ligne
 *
 * ── Source ───────────────────────────────────────────────────────────────
 *
 * Jeu « evenements-publics-openagenda » publié par OpenAgenda sur
 * public.opendatasoft.com, licence déclarée « Open License v1.0 » (Licence
 * Ouverte), relevé le 2026-12-29. Aucune clé. Le jeu bouge en continu (dernier
 * `updatedat` à moins de 24 h le jour du branchement) : une passe par jour suffit.
 *
 * On ne lit que ce qui s'affiche ou ce qui sert à trier : jamais les champs
 * `contributor_*` (données personnelles), ni les images, ni les descriptions
 * longues ; la phrase d'accroche sert au tri et n'est pas conservée. Rien n'est rédigé ni résumé : la page montre un titre, une date, un
 * lieu, un tarif quand il est connu, et renvoie à la fiche d'origine.
 *
 * ── Pourquoi un export national et pas 593 requêtes ──────────────────────
 *
 * La fenêtre entière tient dans ≈ 21 000 lignes. Quatre exports découpés par
 * date de début les rapportent en ≈ 25 s, là où une requête par ville en
 * coûterait 593. L'orthographe des villes varie (« PARIS », « Paris », vide),
 * et l'INSEE du lieu est parfois faux (« LAVAL 53000 » rattaché à 75056) : le
 * rattachement se fait donc ici, avec deux indices concordants sur trois.
 *
 * ── Ce qui protège les pages ─────────────────────────────────────────────
 *
 * Un export manqué, tronqué ou anormalement maigre n'écrit RIEN : le fichier en
 * place reste, et `lib/city-agenda-feed.ts` retire de lui-même les dates passées.
 * `data/city-agenda-index.json` (quelques Ko) dit jusqu'à quel jour une ville
 * garde au moins MIN_EVENTS_TO_INDEX événements : c'est lui, jamais le gros
 * fichier, que lisent le Worker, le sitemap et `sitemap:check`.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/** `--out=<dossier>` : essai d'un réglage sans toucher aux fichiers du site. */
const OUT_DIR = path.resolve(process.argv.find((a) => a.startsWith("--out="))?.slice(6) ?? path.join(ROOT, "data"));
const OUT_JSON = path.join(OUT_DIR, "city-agenda.json");
const INDEX_JSON = path.join(OUT_DIR, "city-agenda-index.json");
const SEED_TS = path.join(ROOT, "data", "cities-seed.ts");
const POSTAL_JSON = path.join(ROOT, "data", "city-postal-codes.json");

const DATASET = "evenements-publics-openagenda";
const API = `https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/${DATASET}`;
const DATASET_URL = `https://public.opendatasoft.com/explore/dataset/${DATASET}/`;
/** Nom de client générique : aucune coordonnée dans une requête sortante. */
const UA = "city-agenda-collector/1.0 (node-fetch)";

const WINDOW_DAYS = 60;
const MAX_PER_CITY = 12;
/** Une petite salle ne remplit pas à elle seule l'agenda d'une ville. */
const MAX_PER_VENUE = 5;
/** Seuil d'ouverture à l'index de /villes/[slug]/agenda. */
export const MIN_EVENTS_TO_INDEX = 5;
/** Au-delà, ce n'est plus un rendez-vous mais une ouverture permanente. */
const MAX_DURATION_DAYS = 125;
/** En dessous, l'événement n'intéresse que ses habitués. */
const MIN_SCORE = 4.5;
/** Une passe par jour suffit ; le runner, lui, passe quatre fois. */
const FRESH_HOURS = 20;
/** Un relevé qui rend moins de la moitié du précédent est un export malade. */
const SHRINK_GUARD = 0.5;
/** Une ville non relevée depuis plus longtemps ne compte plus comme couverte. */
const COVERED_DAYS = 3;

const FIELDS = [
  "uid", "title_fr", "canonicalurl", "firstdate_begin", "lastdate_end", "timings",
  "location_name", "location_insee", "location_postalcode", "location_city",
  "location_department", "location_countrycode", "conditions_fr", "attendancemode",
  "status", "originagenda_title", "keywords_fr",
  // Une phrase d'accroche, lue pour trier (« dès 3 ans », « l'école de musique vous
  // invite »), jamais écrite dans le JSON ni affichée.
  "description_fr",
];

/** Agendas entiers sans intérêt pour un visiteur, écartés dès la requête. */
const EXCLUDED_AGENDAS = [
  "Collectes de don du sang",
  "RandoDate — apéros et randonnées entre célibataires",
  "France Stage Permis, stages de récupération de points et sécurité routière",
  "Mes événements France Travail",
  "TEST Loiret - Tourinsoft",
];

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const cmd = flag("selftest") ? "selftest" : (args.find((a) => !a.startsWith("--")) ?? "collect");

const log = (...a) => console.log(...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ── texte ───────────────────────────────────────────────────────────────── */

/** Minuscules sans accents, ponctuation réduite à des espaces. */
export function norm(s) {
  return String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Nom de commune comparable : « ST BRIEUC » = « Saint-Brieuc », sans cedex. */
export function normCity(s) {
  return norm(String(s ?? "").replace(/\([^()]*\)/g, " "))
    .replace(/\bst\b/g, "saint")
    .replace(/\bste\b/g, "sainte")
    .replace(/\bcedex\b.*$/, "")
    .replace(/\b\d+(er|e|eme)?( arrondissement)?\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SMALL_WORDS = new Set([
  "a", "à", "au", "aux", "de", "des", "du", "en", "et", "la", "le", "les", "ou", "où", "par", "pas",
  "pour", "sur", "un", "une", "dans", "avec", "d", "l", "the", "of", "and", "in",
]);

/** « LE LIBERTÉ » → « Le Liberté ». Ne touche qu'une chaîne écrite tout en
 *  capitales ; un mot sans voyelle, avec chiffre, ou un titre d'un seul mot
 *  court (« IAM », « LIO ») est un sigle ou un nom de scène : il reste tel quel. */
export function unshout(s) {
  const letters = s.replace(/[^\p{L}]/gu, "");
  if (letters.length < 5 || letters !== letters.toUpperCase()) return s;
  let first = true;
  return s.replace(/[\p{L}\p{N}]+/gu, (w) => {
    const lower = w.toLowerCase();
    const plain = norm(w);
    const isFirst = first;
    first = false;
    if (/^(i{2,3}|iv|vi{1,3}|ix|xi{0,3}|xi?v|xvi{0,3}|xix|xxi?)$/.test(plain)) return w; // Richard III
    if (/\d/.test(w) || (plain.length > 1 && !/[aeiouy]/.test(plain))) return w;
    if (!isFirst && SMALL_WORDS.has(lower)) return lower;
    return lower[0].toUpperCase() + lower.slice(1);
  });
}

const ENTITIES = { "&amp;": "&", "&quot;": '"', "&#39;": "'", "&#039;": "'", "&apos;": "'", "&nbsp;": " ", "&lt;": "<", "&gt;": ">" };

/** Titre affichable : sans émoji, sans mention de tournée, sans queue coupée. */
export function cleanTitle(raw) {
  let s = String(raw ?? "")
    .replace(/&(amp|quot|#0?39|apos|nbsp|lt|gt);/g, (m) => ENTITIES[m] ?? " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{2500}-\u{27EF}]/gu, " ")
    .replace(/[\u0000-\u001f\u200b-\u200f\u2028\u2029]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const cut = s.length >= 99; // le jeu coupe les titres à 100 caractères
  s = s
    .replace(/\s*[-–—|,]\s*(tourn[ée]e|en tourn[ée]e|on tour)\s*$/i, "")
    .replace(/\s*\(\s*(tourn[ée]e|en tourn[ée]e)\s*\)\s*$/i, "")
    .replace(/^\s*\[[^\]]*\]\s*|\s*\[[^\]]*\]\s*$/g, "")
    .replace(/\s+[-–—|]\s+/g, " · ")
    .replace(/\s*\/\/\s*/g, " · ")
    .replace(/\s*[·,(-]\s*billets? (apr[eè]s|matin|soir|journ|jour|\d|adulte|enfant|famille|unique|simple|standard|entr)[^·]*$/i, "") // « · Billet Après-Midi » : le ticket, pas l'événement
    .replace(/^[\s·:,;|/-]+|[\s·:,;|/-]+$/g, "");
  if (cut) {
    const at = Math.max(s.lastIndexOf(" · "), s.lastIndexOf(", "), s.lastIndexOf(" / "));
    s = at > 25 ? s.slice(0, at) : `${s.replace(/\s+\S*$/, "")}…`;
  }
  return unshout(s).replace(/'/g, "’").trim();
}

const TAIL_WORDS = new Set("paris tournee tournees saison en a au la le les l de du des et salle theatre 2026 2027 2028".split(" "));

/** Retire les queues qui répètent la salle, la ville ou la tournée
 *  (« Garou · Solo · Casino de Paris », « Festival Drôlement Bien · Lyon »). */
export function trimTail(title, cityName, venue) {
  const plain = (x) => norm(x).replace(/\bst\b/g, "saint").replace(/\bste\b/g, "sainte").split(" ");
  const known = new Set([...TAIL_WORDS, ...plain(cityName), ...plain(venue)]);
  // « La Petite Tuk (Saint-Denis) » sur la page de Saint-Denis.
  const bare = title.replace(/\s*\(([^()]+)\)$/, (m, inside) => (normCity(inside) === normCity(cityName) ? "" : m));
  const parts = bare.split(" · ");
  const isDate = (x) => /^(du |le )?\d{1,2} (janv|fevr?|mars|avr|mai|juin|juil|aout|sept|oct|nov|dec)/.test(norm(x));
  while (parts.length > 1 && (isDate(parts.at(-1)) || plain(parts.at(-1)).every((w) => known.has(w)))) parts.pop();
  const out = parts.join(" · ");
  // « La Compagnie Créole à Vendôme » sur la page de Vendôme. Jamais à Paris, où
  // la ville fait partie de l'œuvre (« Un Américain à Paris »).
  const at = out.toLowerCase().lastIndexOf(" à ");
  if (at < 4 || normCity(cityName) === "paris" || normCity(out.slice(at + 3)) !== normCity(cityName)) return out;
  return out.slice(0, at).replace(/[\s·:,;-]+$/, "");
}

export function cleanVenue(raw) {
  const s = String(raw ?? "").replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/[_\s]+/g, " ").trim();
  // « Halle aux sucres 9003 route du quai Freycinet 59140 Dunkerque » : le nom suffit.
  const name = s.replace(/[\s,;–—-]*\b\d{1,4}\s?(bis|ter)?,?\s+(rue|route|avenue|av\.?|boulevard|bd|place|quai|chemin|all[ée]e|cours|impasse|square)\b.*$/i, "");
  return unshout(name.length >= 3 ? name : s).replace(/^parking\s*[-–—,]\s*/i, "").replace(/\s*\(\d{2,3}\)$/, "").replace(/\s+[-–—]\s+/g, ", ").replace(/'/g, "’").slice(0, 80).trim();
}

/* ── tarif ───────────────────────────────────────────────────────────────── */

const euro = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",")) + " €";

/**
 * `{ free: true }`, `{ price: "de 39 à 45 €", max: 45 }` ou `{}` quand le texte
 * libre ne permet pas de conclure. Un tarif douteux est tu, jamais deviné.
 */
export function parsePrice(raw) {
  const s = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!s) return {};
  const n = norm(s);
  const amounts = [...s.matchAll(/(\d{1,3}(?:[.,]\d{1,2})?)\s?(?:€|euros?\b)/gi)].map((m) => Number(m[1].replace(",", ".")));
  const freeWord = /\b(gratuite?s?|entree libre|acces libre|libre et gratuit)\b/.test(n);
  if (!amounts.length) {
    // « Gratuit pour les moins de 12 ans » dit au contraire que c'est payant ;
    // « Gratuit, sur inscription » reste gratuit.
    if (freeWord && !/gratuite?s? (pour|aux|moins|jusqu|des|- ?\d|\d)/.test(n) && !/payant|tarif [a-e]\b/.test(n)) return { free: true };
    return {};
  }
  const max = Math.max(...amounts);
  if (max === 0) return { free: true };
  if (freeWord && /^(entree |acces )?(libre|gratuit)/.test(n)) return {};
  const range = /^(?:tarif\s*:\s*|de\s+)?(\d{1,3}(?:[.,]\d{1,2})?)\s?€?\s*(?:-|à|a)\s*(\d{1,3}(?:[.,]\d{1,2})?)\s?€$/i.exec(s);
  if (range) {
    const [lo, hi] = [range[1], range[2]].map((x) => Number(x.replace(",", ".")));
    if (lo === hi) return { price: euro(hi), max: hi };
    if (lo === 0 || hi < lo) return {};
    return { price: `de ${euro(lo).replace(" €", "")} à ${euro(hi)}`, max: hi };
  }
  const from = /^(?:à partir de|a partir de|dès|des)\s+(\d{1,3}(?:[.,]\d{1,2})?)\s?€$/i.exec(s);
  if (from) return { price: `dès ${euro(Number(from[1].replace(",", ".")))}`, max };
  const single = /^(?:tarif(?: unique| plein)?\s*:?\s*)?(\d{1,3}(?:[.,]\d{1,2})?)\s?€$/i.exec(s);
  if (single) return { price: euro(max), max };
  return { price: "payant", max };
}

/* ── rattachement à une ville ────────────────────────────────────────────── */

/** Arrondissements de Paris, Lyon et Marseille ramenés à la commune. */
export function communeInsee(code) {
  const c = String(code ?? "").trim();
  if (/^751\d\d$/.test(c)) return "75056";
  if (/^6938\d$/.test(c)) return "69123";
  if (/^132\d\d$/.test(c)) return "13055";
  return c || null;
}

/** Département lu dans un INSEE ou un code postal ; la Corse n'a qu'un « 20 ». */
export function deptKey(code) {
  const c = String(code ?? "").trim();
  if (!/^\d[\dAB]\d{3}$/.test(c)) return null;
  if (/^2[AB]/.test(c)) return "20";
  if (/^9[78]/.test(c)) return c.slice(0, 3);
  return c.slice(0, 2);
}

/**
 * Deux indices concordants parmi INSEE, code postal et nom.
 *
 * L'INSEE seul ne suffit pas : le jeu rattache « LAVAL 53000 » à 75056. Le nom
 * seul non plus : « Vienne 1030 » est en Autriche et « PARIS 62520 » au Touquet.
 */
export function buildMatcher(cities) {
  const byName = new Map();
  const byInsee = new Map();
  for (const c of cities) {
    const n = normCity(c.name);
    byName.set(n, [...(byName.get(n) ?? []), c]);
    byInsee.set(c.insee, c);
  }
  return (row) => {
    const country = String(row.location_countrycode ?? "FR").toUpperCase();
    if (!["FR", "GP", "MQ", "GF", "RE", "YT"].includes(country)) return null;
    const insee = communeInsee(row.location_insee);
    const cp = String(row.location_postalcode ?? "").trim();
    const name = normCity(row.location_city);

    for (const c of byName.get(name) ?? []) {
      if (insee === c.insee && (!cp || deptKey(cp) === deptKey(c.insee))) return c;
      if (cp && c.postal.includes(cp)) return c;
      // Code postal « cedex » ou absent de notre table : le département tranche.
      if (!insee && cp && deptKey(cp) === deptKey(c.insee)) return c;
      if (!insee && !cp && norm(row.location_department) === norm(c.department)) return c;
    }
    // Quartier ou commune déléguée (« Les Milles », « Tourlaville ») : l'INSEE et
    // le code postal désignent la même ville, et le nom n'en désigne aucune autre.
    const c = insee ? byInsee.get(insee) : null;
    if (c && c.postal.includes(cp) && !byName.has(name)) return c;
    return null;
  };
}

/* ── dates ───────────────────────────────────────────────────────────────── */

export function todayParis(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(now);
}

export function addDays(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);

/** Les séances, en date et heure LOCALES : `timings` porte le décalage du lieu,
 *  donc un concert à Saint-Denis de La Réunion garde son heure de La Réunion. */
export function parseTimings(raw) {
  let list;
  try {
    list = JSON.parse(raw ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  return list
    .filter((t) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(t?.begin ?? ""))
    .map((t) => {
      const minutes = (Date.parse(t.end) - Date.parse(t.begin)) / 60_000;
      // Une fête qui finit à 5 h du matin appartient au soir où elle commence.
      const lastDay = minutes > 24 * 60 ? t.end.slice(0, 10) : t.begin.slice(0, 10);
      return { day: t.begin.slice(0, 10), time: t.begin.slice(11, 16), lastDay, minutes: Number.isFinite(minutes) ? minutes : 0 };
    })
    .sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
}

/* ── tri du bruit ────────────────────────────────────────────────────────── */

/** `[motif, étiquette]` : testés sur titre + mots-clés + agenda d'origine. */
const NOISE = [
  [/\bauditions? (de |d |des )?(la |une |l )?(classes?|eleves?)\b/, "scolaire"],
  [/\bdon(s)? (du|de) (sang|plasma)|collecte de sang/, "don du sang"],
  [/recrut|\bjob ?dating|\bemplois?\b|france travail|pole emploi|\balternance\b|\bapprentissage\b|mission locale|saisonnier|interim\b|forum des metiers|metiers? (de|du|des) (la |l )?(defense|armee|police|gendarmerie)/, "emploi"],
  [/\bstages?\b|\bformations?\b|\bcertification|\bcqp\b|\bbafa\b|\bgreta\b|\bafpa\b|\bvae\b|securite routiere|recuperation de points|masterclass|master class/, "formation"],
  [/information collective|reunion (d information|publique|de)|\bpermanences?\b|s informer|conseils? (municipal|communautaire|de quartier|d administration)|assemblee generale|^ag\b|\bcafe (parents|tricot|numerique|des aidants)|rendez vous individuel|guichet|accompagnement|inscriptions? (a|au|aux)\b/, "administratif"],
  [/webinaire|\bvisio(conference)?\b|en ligne\b|\bonline\b|live ?stream/, "en ligne"],
  [/salon (de )?(l )?etudiant|studyrama|\borientation\b|\bmasters?\b|grandes ecoles|salon (des )?(formations?|metiers)|portes? ouvertes?|\bjpo\b|journees? d immersion|\bparcoursup\b/, "orientation et portes ouvertes"],
  [/^animations?\b|\b\d{1,2} (a )?\d{1,2} ans\b|\bcours\b|\bateliers?\b|\binitiation|\bworkshop|\byoga\b|sophrologie|meditation|pilates|\bgym\b|relaxation|\bqi gong\b|constellation|aide aux devoirs|soutien scolaire|lecture en partage|reveil musical/, "atelier ou cours"],
  [/heure du conte|bebes? lecteurs?|tout petits|clubs? (de )?(lecture|lecteurs|manga|echecs)|cafe litteraire|raconte moi|histoires? pour les petites? oreilles|temps du conte|l heure des histoires|jeux? (de societe|video)|soiree jeux|ludotheque|puericulture|parentalite|assistantes? maternelles?|\bram\b|\brpe\b|kamishibai|croc livres|raconti|\bblabla\b/, "animation de bibliothèque"],
  [/adherents|\bmembres\b|sociétaires|prive[es]?\b|sur invitation|reservee? aux|\bscolaires?\b|\bseance scolaire/, "non ouvert à tous"],
  [/^packs?\b|\bpack duo\b|\bpass\b|\bpasse? (\d|week|saison|culture)|abonnements?\b|\babo\b|carte cadeau|bon cadeau|cheque cadeau|\bparking\b|\bnavettes?\b|\bsupplement\b|hospitalites?|\bloge vip|\bpackage\b|liste d attente|billet (date|non date|open)|\bcoffret\b|\bcamping\b|\bvestiaire\b/, "produit de billetterie"],
  [/horaires? d ouverture|ouvertures? (du|de la|des|au public)|fermeture|collections? permanentes?|visite libre|acces libre au|\baquarium\b|parc (animalier|d attractions?|aquatique)|\bzoo\b|\bcroisiere|bateaux? (mouches|promenade)|escape game|realite virtuelle|\blaser game|\btour bus|audioguide|jeu de piste|chasse au tresor|enquete|stadium tour|(premier|1er) dimanche|dimanche gratuit/, "ouverture permanente ou loisir"],
  [/annule|reporte\b|\breport du\b|\bcomplet\b|sold out/, "annulé, reporté ou complet"],
  [/celibataires?|speed ?dating|\bswing(er|eur)s?\b|libertin|\berotique|\bstriptease|chippendales/, "rencontres et adulte"],
  [/collecte (de|des) (dechets|jouets|vetements)|ramassage|dechets|compost|broyage|\bdepistage|vaccin|vaccination|\bsante mentale\b|groupe de parole|don de|\bvoeux (du|de la|a la|aux)\b|ceremonie des voeux|commemoration/, "vie locale"],
  [/\bbelote\b|\bloto\b|\btarot\b|\bpalets?\b|\bpetanque\b|\bscrabble\b|the dansant|repas dansant|\bfinissage\b|\bvernissage\b|sortie de residence|\bu(9|1[0-9])\b/, "vie associative"],
  [/au dela\b|voyance|\bmedium(nite)?\b|\bhypnose therapeutique|\bchamani|\bastrologie/, "ésotérisme"],
];

const NOISE_CONDITIONS = /\bprive\b|reserve[es]? (aux|a nos)|adherents uniquement|sur invitation|membres uniquement/;

const TICKETING = /^(fnac spectacles|seeticket|shotgun)$/;

/** Nature de l'événement : premier motif reconnu dans le titre, puis dans les mots-clés. */
const KINDS = [
  ["festival", /\bfestivals?\b(?! (ballet|orchestra))|\bbiennale\b|\bcarnaval\b|\bfolles? journees? de\b|\bnuit blanche\b|\bfete (de|du|des|foraine)\b|\bfeux? d artifice\b|\bparade\b/],
  ["salon", /\bsalons? (de|du|des|international|national|regional|d)\b|\bfoire\b|\bcomic ?con\b|\bjapan\b.*\b(expo|tours|addict)\b|\bmanga\b.*\b(expo|show)\b|\bconvention\b/],
  ["marche", /\bmarches? (de|du|aux|des|nocturne)\b|\bbrocante|vide[ -]?greniers?|\bbraderie\b|\bbourse aux?\b|\bpuces\b/],
  ["sport", /\bmarathon\b|\bcorrida\b|\btrail\b|\bchampionnats?\b|\bligue [12]\b|\btop 14\b|\bpro d2\b|\bstarligue\b|\bbetclic\b|\beuroleague\b|\beurocup\b|\bchampions cup\b|\bcoupe d(e france| europe)\b|\bsix nations\b|\btournoi\b|\bgala de boxe\b|\bboxe\b|\bmma\b|\bsupercross\b|\bjumping\b|\bopen (de|d)\b|\bmeeting\b|\bbasket\b|\bhandball\b|\brugby\b|\bfootball\b|\bhockey\b|\bvolley\b|\bcross\b|\bsemi marathon\b|\b10 km\b/],
  ["expo", /\bexpositions?\b|\bexpo\b|\bretrospective\b/],
  ["spectacle", /\boperas?\b|\bballets?\b|\bdanse\b|\btheatre\b|\bcirque\b|\bhumou?r\b|\bone (wo)?man\b|\bstand ?up\b|\bcomedies?\b|\bcomedie musicale\b|\bmagie\b|\bmagicien|\bmarionnettes?\b|\bcabaret\b|\bspectacles?\b|\bimpro(visation)?\b|\brevue\b|\bmentaliste\b|\bhypnose\b|\bcasse noisette\b|\blac des cygnes\b|\bconte\b/],
  ["concert", /\bconcerts?\b|\btribute\b|\borchestre\b|\bsymphoni|\bphilharmoni|\bquatuor\b|\brecital\b|\bjazz\b|\brock\b|\bblues\b|\bmetal\b|\brap\b|\bhip hop\b|\btechno\b|\belectro\b|\bchanson\b|\bmusiques?\b|\bgospel\b|\bfolk\b|\bpop\b|\bpunk\b|\breggae\b|\bsoul\b|\bchoeur\b|\bchorale\b|\brequiem (de|en|pour)\b|\bshowcase\b|\bdj\b|\bpiano\b|\bcine concert\b/],
  ["cinema", /\bcinema\b|\bprojection\b|\bfilms?\b|\bavant premiere\b|\bcine\b/],
  ["visite", /\bvisites?\b|\bbalades?\b|\brandonnees?\b|\bpromenade\b|\bparcours\b/],
  ["conference", /\bconferences?\b|\bdebat\b|\brencontres?\b|\bdedicace\b|\blectures?\b|\bcolloque\b|\bseminaire\b|\btable ronde\b|\bcauserie\b/],
];

/** Un « lieu » qui n'en est pas un : une région entière. */
const VENUE_VAGUE = /^(alsace|bretagne|normandie|occitanie|corse|provence|france|en ligne|a (definir|venir|confirmer|preciser)|divers lieux|lieux?|lieu secret|secret location|tba)$|lieu (secret|tenu|a venir)/;
const VENUE_STAGE = /\b(theatre|opera|scene|auditorium|philharmonie|zenith|arena|olympia|casino|palais des (congres|sports|festivals)|salle|espace culturel|centre culturel|comedie|cabaret|conservatoire|halle|dome|cirque|music hall|bataclan|cigale|trianon)\b/;
const VENUE_BIG = /\b(zenith|arena|stade|velodrome|palais des sports|halle tony garnier|dome|olympia|opera|philharmonie|auditorium|palais des congres|centre (de|des) congres|cite des congres|parc (des |d )?expo\w*|theatre national|scene nationale|grand theatre|corum|le liberte|palais des festivals|cathedrale|chateau|abbaye|grand palais|petit palais|musee d|musee des beaux|louvre|centre pompidou|folies bergere|casino de paris|theatre du chatelet|palais garnier|la seine musicale|bataclan|cigale|trianon|elysee montmartre|salle pleyel|grand rex|transbordeur|radiant|krakatoa|bikini|rockhal|stereolux|coliseum|nef|citadelle|amphitheatre|forum)\b/;
const VENUE_SMALL = /\b(pub|bar|cafe|restaurant|brasserie|club|discotheque|bibliotheque|mediatheque|maison de quartier|centre social|cervoiserie|taverne|maison des habitants|maison des associations|ecole|college|lycee|mjc|ehpad|residence|gite|camping|salle des fetes|foyer|hotel de ville|mairie|ludotheque|cave)\b/;
/** Auditions et concerts d'élèves : leurs familles y vont, pas un visiteur. */
const SCHOOL = /\beleves\b|ecole (municipale )?de musique|\bauditions?\b|\bconservatoire (de|a|du|d)\b.*\b(classes?|etudiants?)\b|\bmaster ?class/;
const KIDS = /\b(jeune public|tres jeune|tout petits|\d+ mois|[1-9] ans|a partir de [1-5] ans|des [1-5] ans|[1-3] a [4-9] ans|enfants?|bebes?|comptines?|doudou)\b/;

const BASE = { festival: 6.5, salon: 6, sport: 5.5, concert: 5, spectacle: 4.5, expo: 4.5, marche: 5, cinema: 2.5, visite: 1.5, conference: 1 };

export function classify(row) {
  const title = norm(row.title_fr);
  const kw = norm([].concat(row.keywords_fr ?? []).join(" "));
  const agenda = norm(row.originagenda_title);
  const ticketing = TICKETING.test(agenda);
  // Sur les billetteries, les « mots-clés » sont des bouts de description
  // (« la Compagnie X à partir de 2 ans ») : on ne les croit que chez Shotgun.
  const words = ticketing && agenda !== "shotgun" ? "" : kw;
  for (const [re, label] of NOISE) if (re.test(title) || re.test(words) || re.test(agenda)) return { reject: label };
  if (NOISE_CONDITIONS.test(norm(row.conditions_fr))) return { reject: "non ouvert à tous" };

  const venue = norm(row.location_name);
  if (/\bmatch\b/.test(title) && /impro/.test(title)) return { kind: "spectacle", explicit: true, ticketing };
  // Le premier mot l'emporte : « Visite guidée de l'exposition » est une visite,
  // « Présentation du festival » une réunion, pas le festival.
  if (/^(visites?|balades?)\b/.test(title)) return { kind: "visite", explicit: true, ticketing };
  if (/^expos?(itions?)?\b/.test(title)) return { kind: "expo", explicit: true, ticketing };
  if (/^(conferences?|rencontres?|tete a tete|discussion|signature|presentation|vernissage|dedicace|debat|lectures?)\b/.test(title)) return { kind: "conference", explicit: true, ticketing };
  for (const [kind, re] of KINDS) {
    // Une billetterie de spectacles ne vend pas de séances de cinéma : « Cinema of
    // Dreams » est une revue sur glace, « Musiques de films » un concert.
    if (ticketing && kind === "cinema") continue;
    // « Ladies Football Club » au Théâtre de l'Esplanade est une pièce, « Le Rocka
    // fait son cinéma » au Théâtre de Poche une revue.
    if ((kind === "sport" || kind === "cinema") && /\b(theatre|opera|auditorium|comedie)\b/.test(venue)) continue;
    if (re.test(title)) return { kind, explicit: true, ticketing };
  }
  if (agenda === "shotgun") return { kind: "concert", explicit: false, ticketing };
  if (ticketing) return { kind: "spectacle", explicit: false, ticketing };
  // Les mots-clés sont plus lâches que le titre (« Fêtes et manifestations » sur un
  // humoriste) : ils servent à trier, jamais à afficher une étiquette, et
  // « festival » n'y est cru que si rien de plus précis ne ressort.
  for (const [kind, re] of [...KINDS.slice(1), KINDS[0]]) if (re.test(words)) return { kind, explicit: false, ticketing };
  if (/\bmusee|galerie|centre d art|\bfrac\b/.test(venue)) return { kind: "expo", explicit: false, ticketing };
  if (VENUE_STAGE.test(venue)) return { kind: "spectacle", explicit: false, ticketing };
  return { reject: "nature inconnue" };
}

/**
 * Une ligne du jeu → un candidat, ou `{ reject }` avec la raison.
 * Fonction pure : c'est elle que le selftest exerce.
 */
export function reduceRow(row, { today, horizon, match }) {
  const id = (v) => {
    try {
      return JSON.parse(v ?? "null")?.id ?? null;
    } catch {
      return null;
    }
  };
  if (id(row.attendancemode) !== 1) return { reject: "pas sur place" };
  if (id(row.status) !== 1) return { reject: "pas au statut programmé" };
  if (!/^https:\/\/openagenda\.com\//.test(row.canonicalurl ?? "")) return { reject: "sans lien" };

  const city = match(row);
  if (!city) return { reject: "hors des villes du site" };

  const all = parseTimings(row.timings);
  if (!all.length) return { reject: "sans date" };
  const first = all[0].day;
  const last = all.reduce((m, t) => (t.lastDay > m ? t.lastDay : m), first);
  if (daysBetween(first, last) > MAX_DURATION_DAYS) return { reject: "plus de quatre mois" };
  // Le marché du samedi est une habitude, pas un événement.
  // Sauf celui de Noël, ouvert chaque jour pendant cinq semaines.
  const titleNorm = norm(row.title_fr);
  if (/\bmarches?\b/.test(titleNorm) && !/noel|hiver/.test(titleNorm) && all.length > 3 && daysBetween(first, last) > 20) return { reject: "ouverture permanente ou loisir" };
  const upcoming = all.filter((t) => t.lastDay >= today && t.day <= horizon);
  if (!upcoming.length) return { reject: "hors fenêtre" };

  // Le nombre de dates et l'étendue se comptent jusqu'à la fin, pas jusqu'au bord
  // de la fenêtre : le Salon de l'agriculture n'est pas « un jour » fin février.
  const future = all.filter((t) => t.lastDay >= today);

  const cls = classify(row);
  if (cls.reject) return { reject: cls.reject };

  // « Secrets d'expo ! » au musée des Beaux-Arts : l'accroche dit que c'est un atelier.
  if (["expo", "visite"].includes(cls.kind) && /\batelier\b/.test(norm(row.description_fr))) return { reject: "atelier ou cours" };

  const venue = cleanVenue(row.location_name);
  const title = trimTail(cleanTitle(row.title_fr), city.name, venue);
  if (title.replace(/[^\p{L}\p{N}]/gu, "").length < 2) return { reject: "sans titre" };
  if (!cls.ticketing && !norm(title).split(" ").some((w) => w.length > 1 && !GENERIC.has(w) && !KIND_WORDS.has(w))) return { reject: "titre générique" };
  // « Marseille » comme lieu : l'adresse est tenue secrète, on n'y envoie personne.
  if (!venue || normCity(venue) === normCity(city.name) || norm(venue) === norm(city.department) || VENUE_VAGUE.test(norm(venue))) return { reject: "sans lieu" };

  // Une ouverture en journée répétée (exposition, patinoire) n'est pas une
  // suite de séances : on annonce sa période, pas ses heures.
  const days = [...new Set(future.map((t) => t.day))];
  const run = cls.kind === "expo" || future.some((t) => t.minutes > 24 * 60)
    || (days.length >= 5 && daysBetween(days[0], days.at(-1)) <= days.length * 1.5);

  return {
    city,
    uid: String(row.uid),
    title,
    shouted: String(row.title_fr) === String(row.title_fr).toUpperCase(),
    venue,
    venueRaw: norm(row.location_name),
    kind: cls.kind,
    explicit: cls.explicit,
    ticketing: cls.ticketing,
    agenda: norm(row.originagenda_title),
    kids: KIDS.test(norm(`${row.title_fr} ${[].concat(row.keywords_fr ?? []).join(" ")} ${row.description_fr ?? ""} ${row.conditions_fr ?? ""}`)),
    school: SCHOOL.test(norm(`${row.title_fr} ${row.description_fr ?? ""} ${row.originagenda_title}`)),
    // Chaque séance garde sa fiche : après une fusion, lieu, heure et lien affichés
    // viennent tous de la même.
    slots: future.map((t) => ({ day: t.day, time: t.time, lastDay: t.lastDay, uid: String(row.uid), url: row.canonicalurl, venue, begun: first, price: parsePrice(row.conditions_fr) })),
    begun: first,
    last,
    run,
    url: row.canonicalurl,
    ...parsePrice(row.conditions_fr),
  };
}

/* ── doublons ────────────────────────────────────────────────────────────── */

const GENERIC = new Set(
  ("concert concerts spectacle spectacles tournee tour en le la les l de des du d un une et a au aux avec par pour sur dans the of and " +
    "live show theatre festival soiree presente presentent nouveau nouvelle special edition 2026 2027 cie compagnie").split(" "),
);

/** Mots qui disent la nature d'un événement sans dire lequel. */
const KIND_WORDS = new Set(
  "theatre danse musique cirque opera humour cinema exposition expo visite visites guidee guidees conference rencontre projection adultes enfants famille tout public jeune soir hiver".split(" "),
);

const tokensOf = (title) => new Set(norm(title).split(" ").filter((t) => t.length > 1 && !GENERIC.has(t)));

/** Même spectacle vu par deux sources : le titre le plus court tient tout entier
 *  dans l'autre (« PABLO MIRA » dans « Pablo Mira · Cherche encore le titre »). */
export function sameTitle(a, b) {
  const [s, l] = a.size <= b.size ? [a, b] : [b, a];
  if (!s.size) return false;
  let hit = 0;
  for (const t of s) if (l.has(t)) hit++;
  if (hit === s.size) return s.size >= 2 || [...s][0].length >= 4 || s.size === l.size;
  return s.size >= 4 && hit / s.size >= 0.8;
}

/** Une lettre d'écart entre deux titres longs : « No Money Kids », « NO MONAY KIDS ». */
function typo(a, b) {
  if (Math.min(a.length, b.length) < 8 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1);
}

const venueTokens = (v) => new Set(v.split(" ").filter((t) => t.length > 3 && !/^(salle|theatre|espace|centre|grand|petit)$/.test(t)));
function sameVenue(a, b) {
  if (a === b) return true;
  const [ta, tb] = [venueTokens(a), venueTokens(b)];
  for (const t of ta) if (tb.has(t)) return true;
  return false;
}

/** Fusionne les séances et garde la meilleure fiche de chaque événement. */
export function dedupe(cands) {
  const groups = [];
  const quality = (c) => (c.shouted ? 0 : 2) + (c.price || c.free ? 1 : 0) + (c.ticketing ? 0 : 1) - (c.title.endsWith("…") ? 1 : 0);
  for (const c of [...cands].sort((a, b) => quality(b) - quality(a) || a.uid.localeCompare(b.uid))) {
    const tokens = tokensOf(c.title);
    const head = headTokens(c.title);
    let umbrella = false;
    const twin = groups.find((g) => {
      const overlap = () => {
        const days = new Set(g.slots.map((s) => s.day));
        return c.slots.some((s) => days.has(s.day));
      };
      if (typo(headline(g.title), headline(c.title)) && overlap()) return true;
      if (sameTitle(g.tokens, tokens)) {
        // Un festival occupe plusieurs salles et plusieurs soirs, une fiche chacun.
        const near = c.kind === "festival" && g.kind === "festival" && Math.abs(daysBetween(g.slots[0].day, c.slots[0].day)) <= 14;
        return near || sameVenue(g.venueRaw, c.venueRaw) || overlap();
      }
      // « The Ocean + Guest » et « The Ocean + A.A. Williams » ; « Fête de la
      // glisse · Manège » et « Fête de la glisse · Stand gourmand ».
      if (!head || head !== g.head || !overlap()) return false;
      umbrella = g.agenda === c.agenda;
      return umbrella || sameVenue(g.venueRaw, c.venueRaw);
    });
    if (!twin) {
      groups.push({ ...c, tokens, head, sources: new Set([c.agenda]) });
      continue;
    }
    twin.sources.add(c.agenda);
    if (umbrella) twin.title = twin.title.split(" · ")[0];
    // Un festival dans plusieurs salles : le tarif d'un soir n'est pas celui du festival.
    if ((umbrella || (c.kind === "festival" && twin.kind === "festival")) && !sameVenue(twin.venueRaw, c.venueRaw)) twin.places = true;
    const seen = new Set(twin.slots.map((s) => s.day));
    for (const s of c.slots) if (!seen.has(s.day)) twin.slots.push(s);
    twin.slots.sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
    if (c.last > twin.last) twin.last = c.last;
    if (c.begun < twin.begun) twin.begun = c.begun;
    if (!twin.price && !twin.free) Object.assign(twin, c.free ? { free: true } : c.price ? { price: c.price, max: c.max } : {});
  }
  return groups;
}

/** Tête du titre, débarrassée des mots génériques ; vide quand elle ne désigne rien. */
function headTokens(title) {
  const words = headline(title).split(" ").filter((w) => w.length > 1 && !GENERIC.has(w));
  return words.some((w) => !KIND_WORDS.has(w)) ? words.join(" ") : "";
}

/* ── classement ──────────────────────────────────────────────────────────── */

/** Tête d'affiche : ce qui précède le premier séparateur (« Pablo Mira »). */
export const headline = (title) => norm(title.split(/ · |: | \(|\+/)[0]);

export function scoreOf(e, cityCount) {
  let s = BASE[e.kind];
  if (VENUE_BIG.test(e.venueRaw)) s += 2;
  if (VENUE_SMALL.test(e.venueRaw)) s -= 2.5;
  // Une tournée passée dans beaucoup de villes est un nom qu'on se déplace voir.
  if (cityCount >= 12) s += 2;
  else if (cityCount >= 5) s += 1.5;
  else if (cityCount >= 3) s += 1;
  if (e.sources.size > 1) s += 1;
  if (e.max >= 55) s += 1.5;
  else if (e.max >= 35) s += 1;
  if (e.kids) s -= 1;
  if (e.school) s -= 2;
  const days = new Set(e.slots.map((x) => x.day)).size;
  if (!e.run && days > 8) s -= 1.5; // à l'affiche tout l'hiver : rien ne presse
  if (!e.explicit && !e.ticketing) s -= 0.5;
  if (e.kind === "expo" && !/musee|galerie|centre d art|frac|palais|fondation|chateau|abbaye|hangar|cite/.test(e.venueRaw)) s -= 1.5;
  return s;
}

/**
 * Au plus `max` événements, choisis un par un : le meilleur score restant, après
 * une pénalité par lieu, par nature et par semaine déjà servis. Sans elle, Lyon
 * montrerait douze soirs de la même salle et rien avant février.
 */
export function pickForCity(events, max = MAX_PER_CITY) {
  const left = events.filter((e) => e.score >= MIN_SCORE);
  const out = [];
  const count = (map, k) => map.get(k) ?? 0;
  const bump = (map, k) => map.set(k, count(map, k) + 1);
  const venues = new Map(), kinds = new Map(), weeks = new Map();
  // Concerts et spectacles font une seule famille : la plupart des titres de
  // billetterie ne disent pas lequel des deux ils sont.
  const family = (e) => (e.kind === "concert" ? "spectacle" : e.kind);
  const week = (e) => Math.floor(Date.parse(`${e.slots[0].day}T12:00:00Z`) / (7 * 86_400_000));
  while (out.length < max && left.length) {
    let best = -1, bestScore = -Infinity;
    for (let i = 0; i < left.length; i++) {
      const e = left[i];
      if (e.score < 7 && count(venues, e.venueRaw) >= MAX_PER_VENUE) continue;
      const s = e.score - 1.5 * count(venues, e.venueRaw) - 0.5 * count(kinds, family(e)) - 0.7 * count(weeks, week(e));
      if (s > bestScore || (s === bestScore && (e.slots[0].day + e.uid) < (left[best].slots[0].day + left[best].uid))) {
        best = i;
        bestScore = s;
      }
    }
    if (best < 0) break;
    const [e] = left.splice(best, 1);
    out.push(e);
    bump(venues, e.venueRaw);
    bump(kinds, family(e));
    bump(weeks, week(e));
  }
  return out.sort((a, b) => (a.slots[0].day + a.slots[0].time).localeCompare(b.slots[0].day + b.slots[0].time) || a.uid.localeCompare(b.uid));
}

/** Forme écrite dans le JSON : le strict nécessaire à l'affichage. */
export function toEntry(e) {
  const s = e.slots[0];
  const days = [...new Set(e.slots.map((x) => x.day))];
  // Une exposition ouverte en octobre ne « commence » pas aujourd'hui : on garde
  // son vrai premier jour, et la page dit « jusqu'au ».
  // Un festival tient souvent en une fiche par soir : le lien ouvre celle de la
  // première date affichée, pas une autre.
  const begun = s.begun ?? e.begun;
  const out = { id: s.uid ?? e.uid, title: e.title, start: e.run && begun < s.day ? begun : s.day };
  if (!e.run && s.time !== "00:00") out.time = s.time;
  if (e.last > out.start) {
    out.end = e.last;
    // Séances dispersées : « 6 dates jusqu'au… », pas « du… au… ».
    if (!e.run) out.dates = days.length;
  }
  out.venue = `${s.venue ?? e.venue}${e.places ? " et autres lieux" : ""}`;
  const { free, price } = e.places ? s.price : e;
  if (free) out.free = true;
  else if (price) out.price = price;
  out.kind = e.kind;
  if (e.explicit) out.label = true;
  out.score = Math.round(e.score * 10) / 10;
  out.url = s.url ?? e.url;
  return out;
}

/** Des lignes brutes aux événements retenus, ville par ville. */
export function buildCities(rows, cities, { today, horizon }) {
  const match = buildMatcher(cities);
  const rejects = {};
  const perCity = new Map();
  for (const row of rows) {
    const c = reduceRow(row, { today, horizon, match });
    if (c.reject) {
      rejects[c.reject] = (rejects[c.reject] ?? 0) + 1;
      continue;
    }
    const list = perCity.get(c.city.slug) ?? [];
    list.push(c);
    perCity.set(c.city.slug, list);
  }
  const grouped = new Map([...perCity].map(([slug, list]) => [slug, dedupe(list)]));
  const tours = new Map();
  for (const [slug, list] of grouped) {
    for (const e of list) {
      const h = headline(e.title);
      if (!tours.has(h)) tours.set(h, new Set());
      tours.get(h).add(slug);
    }
  }
  const out = {};
  for (const c of cities) {
    const list = grouped.get(c.slug) ?? [];
    for (const e of list) e.score = scoreOf(e, tours.get(headline(e.title)).size);
    out[c.slug] = pickForCity(list).map(toEntry);
  }
  return { cities: out, rejects };
}

/**
 * `{ lyon: "2027-02-12" }` : dernier jour où il reste au moins
 * MIN_EVENTS_TO_INDEX événements non terminés. Rien pour les autres villes.
 */
export function indexUntil(cities) {
  const out = {};
  for (const [slug, rec] of Object.entries(cities).sort(([a], [b]) => a.localeCompare(b))) {
    const lasts = rec.events.map((e) => e.end ?? e.start).sort().reverse();
    if (lasts.length >= MIN_EVENTS_TO_INDEX) out[slug] = lasts[MIN_EVENTS_TO_INDEX - 1];
  }
  return out;
}

/* ── réseau ──────────────────────────────────────────────────────────────── */

async function getJson(url, { tries = 3, timeoutMs = 90_000 } = {}) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return await res.json();
      lastErr = new Error(`${res.status} ${res.statusText}`);
      if (res.status === 400 || res.status === 403 || res.status === 404) break; // réessayer n'y changera rien
      await sleep(Number(res.headers.get("retry-after")) * 1000 || 2 ** i * 3000);
    } catch (err) {
      lastErr = err;
      await sleep(2 ** i * 3000);
    }
  }
  throw lastErr;
}

const quote = (s) => `"${String(s).replace(/["\\]/g, "")}"`;

function exportUrl(where) {
  const p = new URLSearchParams({ select: FIELDS.join(","), where });
  return `${API}/exports/json?${p}`;
}

/** Quatre tranches par date de début : chacune tient en moins de dix secondes. */
export function slices(today) {
  const at = (n) => `date'${addDays(today, n)}'`;
  const live = `lastdate_end >= ${at(0)}`;
  return [
    `${live} and firstdate_begin >= ${at(-MAX_DURATION_DAYS)} and firstdate_begin < ${at(0)}`,
    `firstdate_begin >= ${at(0)} and firstdate_begin < ${at(20)}`,
    `firstdate_begin >= ${at(20)} and firstdate_begin < ${at(40)}`,
    `firstdate_begin >= ${at(40)} and firstdate_begin < ${at(WINDOW_DAYS + 1)}`,
  ];
}

async function download(today, city) {
  const base = `not originagenda_title in (${EXCLUDED_AGENDAS.map(quote).join(",")})`;
  if (city) {
    // Une ville : on ratisse large (INSEE ou code postal), le rattachement trie.
    const cps = city.postal.map(quote).join(",");
    const where = `lastdate_end >= date'${today}' and firstdate_begin >= date'${addDays(today, -MAX_DURATION_DAYS)}' and firstdate_begin <= date'${addDays(today, WINDOW_DAYS)}'`;
    return getJson(exportUrl(`${where} and ${base} and (location_insee = ${quote(city.insee)}${cps ? ` or location_postalcode in (${cps})` : ""})`));
  }
  const byUid = new Map();
  for (const [i, where] of slices(today).entries()) {
    const rows = await getJson(exportUrl(`${where} and ${base}`));
    if (!Array.isArray(rows) || !rows.length) throw new Error(`tranche ${i + 1} vide`);
    for (const r of rows) byUid.set(String(r.uid), r);
    log(`  tranche ${i + 1}/4  ${rows.length} lignes`);
    await sleep(1000);
  }
  return [...byUid.values()];
}

/* ── fichiers ────────────────────────────────────────────────────────────── */

async function loadCities() {
  const [src, postal] = await Promise.all([fs.readFile(SEED_TS, "utf8"), fs.readFile(POSTAL_JSON, "utf8").then(JSON.parse)]);
  const out = [];
  for (const b of src.split(/\n {2}\{\n/).slice(1)) {
    const s = (k) => b.match(new RegExp(`${k}:\\s*"([^"]+)"`))?.[1] ?? null;
    const slug = s("slug"), insee = s("inseeCode");
    if (!slug || !insee) continue;
    const population = Number(b.match(/population:\s*(\d+)/)?.[1] ?? 0);
    out.push({ slug, insee, name: s("name"), department: s("department"), population, postal: postal[slug] ?? [] });
  }
  if (out.length < 500) throw new Error(`seed illisible : ${out.length} villes`);
  return out;
}

const EMPTY = { meta: { refreshedAt: null }, cities: {} };

async function readOut() {
  try {
    return JSON.parse(await fs.readFile(OUT_JSON, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return structuredClone(EMPTY);
    // Un JSON cassé ne se remplace pas en silence : on perdrait la preuve.
    throw new Error(`${path.relative(ROOT, OUT_JSON)} illisible : ${err.message}`);
  }
}

/** Écriture atomique ; une ligne par ville garde des diffs lisibles. */
async function writeOut(file) {
  const slugs = Object.keys(file.cities).sort();
  const body = slugs.map((s) => `${JSON.stringify(s)}:${JSON.stringify(file.cities[s])}`).join(",\n");
  const text = `{"meta":${JSON.stringify(file.meta)},\n"cities":{\n${body}\n}}\n`;
  JSON.parse(text);
  await fs.writeFile(`${OUT_JSON}.tmp`, text);
  await fs.rename(`${OUT_JSON}.tmp`, OUT_JSON);
  const index = indexUntil(file.cities);
  const lines = Object.entries(index).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  await fs.writeFile(`${INDEX_JSON}.tmp`, `{\n${lines.join(",\n")}\n}\n`);
  await fs.rename(`${INDEX_JSON}.tmp`, INDEX_JSON);
  return Buffer.byteLength(text);
}

const totalOf = (cities) => Object.values(cities).reduce((n, c) => n + c.events.length, 0);

function buckets(cities, slugs) {
  const b = { 0: 0, "1-4": 0, "5+": 0 };
  for (const s of slugs) {
    const n = cities[s]?.events.length ?? 0;
    b[n === 0 ? 0 : n < MIN_EVENTS_TO_INDEX ? "1-4" : "5+"]++;
  }
  return b;
}

/* ── commandes ───────────────────────────────────────────────────────────── */

async function collect() {
  const now = new Date();
  const today = opt("today") ?? todayParis(now);
  const horizon = addDays(today, WINDOW_DAYS);
  const all = await loadCities();
  const file = await readOut();
  const only = opt("city");
  const limit = Number(opt("limit") ?? 0);

  let target = all;
  if (only) {
    target = all.filter((c) => c.slug === only);
    if (!target.length) throw new Error(`ville inconnue : ${only}`);
  } else if (limit > 0) {
    const age = (c) => file.cities[c.slug]?.on ?? "";
    target = [...all].sort((a, b) => age(a).localeCompare(age(b)) || b.population - a.population).slice(0, limit);
  } else if (!flag("force") && !opt("input") && file.meta.collectedAt) {
    const hours = (now - new Date(file.meta.collectedAt)) / 3_600_000;
    if (hours < FRESH_HOURS && all.every((c) => file.cities[c.slug])) {
      log(`relevé de ${hours.toFixed(1)} h, rien à faire (seuil ${FRESH_HOURS} h, --force pour passer outre)`);
      return;
    }
  }

  const input = opt("input");
  const rows = input ? JSON.parse(await fs.readFile(input, "utf8")) : await download(today, only ? target[0] : null);
  if (!Array.isArray(rows)) throw new Error("réponse inattendue : pas une liste");
  const built = buildCities(rows, all, { today, horizon });
  log(`${rows.length} lignes lues, ${target.length} ville(s) à écrire`);
  if (!only) for (const [k, n] of Object.entries(built.rejects).sort((a, b) => b[1] - a[1])) log(`  écarté  ${String(n).padStart(6)}  ${k}`);

  const next = { meta: { ...file.meta }, cities: {} };
  const known = new Set(all.map((c) => c.slug));
  for (const [slug, rec] of Object.entries(file.cities)) if (known.has(slug)) next.cities[slug] = rec;
  const before = target.reduce((n, c) => n + (file.cities[c.slug]?.events.filter((e) => (e.end ?? e.start) >= today).length ?? 0), 0);
  for (const c of target) next.cities[c.slug] = { on: today, events: built.cities[c.slug] };
  const after = target.reduce((n, c) => n + next.cities[c.slug].events.length, 0);

  if (before >= 20 && after < before * SHRINK_GUARD && !flag("accept-drop")) {
    throw new Error(`relevé suspect : ${after} événements contre ${before} encore à venir ; fichier inchangé (vérifier la source, puis --accept-drop pour écrire)`);
  }
  if (target.length === all.length) {
    if (after === 0) throw new Error("relevé vide : fichier inchangé");
    next.meta = {
      refreshedAt: today,
      collectedAt: now.toISOString(),
      windowDays: WINDOW_DAYS,
      maxPerCity: MAX_PER_CITY,
      minEventsToIndex: MIN_EVENTS_TO_INDEX,
      source: "OpenAgenda",
      licence: "Licence Ouverte",
      datasetUrl: DATASET_URL,
    };
  } else {
    next.meta.refreshedAt ??= today;
    next.meta = { windowDays: WINDOW_DAYS, maxPerCity: MAX_PER_CITY, minEventsToIndex: MIN_EVENTS_TO_INDEX, source: "OpenAgenda", licence: "Licence Ouverte", datasetUrl: DATASET_URL, ...next.meta };
  }

  if (flag("dry-run")) log("(--dry-run : rien n'est écrit)");
  else log(`écrit : ${(await writeOut(next)) / 1000 | 0} Ko`);
  if (only) for (const e of built.cities[only]) log(`  ${e.start} ${e.time ?? "     "} ${e.kind.padEnd(10)} ${String(e.score).padStart(4)}  ${e.title} | ${e.venue} | ${e.free ? "gratuit" : (e.price ?? "")}`);
  const b = buckets(next.cities, all.map((c) => c.slug));
  log(`${totalOf(next.cities)} événements · villes : ${b[0]} sans, ${b["1-4"]} de 1 à 4, ${b["5+"]} à ${MIN_EVENTS_TO_INDEX} ou plus`);
}

async function stats() {
  const [file, all] = await Promise.all([readOut(), loadCities()]);
  const floor = addDays(todayParis(), -COVERED_DAYS);
  // « covered X/N » en tête : scripts/local-data-runner.sh lit cette ligne. Une
  // ville relevée il y a plus de COVERED_DAYS jours n'est plus couverte, sinon un
  // collecteur mort afficherait 593/593 pour toujours et l'alerte ne partirait pas.
  const fresh = all.filter((c) => (file.cities[c.slug]?.on ?? "") >= floor).length;
  const b = buckets(file.cities, all.map((c) => c.slug));
  log(`covered ${fresh}/${all.length} cities (relevées depuis moins de ${COVERED_DAYS} jours, dernier relevé ${file.meta.refreshedAt ?? "jamais"})`);
  log(`${totalOf(file.cities)} événements · ${b[0]} villes sans, ${b["1-4"]} de 1 à 4, ${b["5+"]} à ${MIN_EVENTS_TO_INDEX} ou plus`);
  const kinds = {};
  for (const c of Object.values(file.cities)) for (const e of c.events) kinds[e.kind] = (kinds[e.kind] ?? 0) + 1;
  log(Object.entries(kinds).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join(" · "));
}

/* ── selftest (hors ligne) ───────────────────────────────────────────────── */

async function selftest() {
  let bad = 0, n = 0;
  const check = (label, got, want) => {
    n++;
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) bad++;
    log(`${ok ? "  ok" : "FAIL"}  ${label}${ok ? "" : `\n        obtenu  ${JSON.stringify(got)}\n        attendu ${JSON.stringify(want)}`}`);
  };
  const cities = [
    { slug: "paris", insee: "75056", name: "Paris", department: "Paris", population: 2e6, postal: ["75018", "75019"] },
    { slug: "lyon", insee: "69123", name: "Lyon", department: "Métropole de Lyon", population: 5e5, postal: ["69001", "69007"] },
    { slug: "laval", insee: "53130", name: "Laval", department: "Mayenne", population: 5e4, postal: ["53000"] },
    { slug: "saint-brieuc", insee: "22278", name: "Saint-Brieuc", department: "Côtes-d'Armor", population: 4e4, postal: ["22000"] },
    { slug: "vienne", insee: "38544", name: "Vienne", department: "Isère", population: 3e4, postal: ["38200"] },
    { slug: "aix-en-provence", insee: "13001", name: "Aix-en-Provence", department: "Bouches-du-Rhône", population: 1e5, postal: ["13290"] },
    { slug: "saint-denis-reunion", insee: "97411", name: "Saint-Denis (La Réunion)", department: "La Réunion", population: 1e5, postal: ["97400"] },
    { slug: "saint-denis", insee: "93066", name: "Saint-Denis", department: "Seine-Saint-Denis", population: 1e5, postal: ["93200"] },
  ];
  const match = buildMatcher(cities);
  const at = (c, i, p, extra = {}) => match({ location_city: c, location_insee: i, location_postalcode: p, location_countrycode: "FR", ...extra })?.slug ?? null;
  check("arrondissement de Lyon", at("LYON 07", "69387", "69007"), "lyon");
  check("INSEE faux : Laval n'est pas Paris", at("LAVAL", "75056", "53000"), "laval");
  check("Le Touquet-Paris-Plage n'est pas Paris", at("PARIS", "62826", "62520"), null);
  check("Paris rattaché à Aubervilliers par son INSEE", at("Paris", "93001", "75019"), "paris");
  check("Vienne en Autriche", at("Vienne", null, "1030", { location_countrycode: "AT" }), null);
  check("ST BRIEUC, INSEE de la commune voisine", at("ST BRIEUC", "22215", "22000"), "saint-brieuc");
  check("quartier : Les Milles", at("LES MILLES", "13001", "13290"), "aix-en-provence");
  check("nom seul, sans code ni département", at("Paris", null, null), null);
  check("nom et département", at("Lyon", null, null, { location_department: "Métropole de Lyon" }), "lyon");
  check("les deux Saint-Denis", [at("Saint-Denis", null, "97400"), at("SAINT DENIS", "93066", "93200")], ["saint-denis-reunion", "saint-denis"]);

  const S = (id) => JSON.stringify({ id, label: { fr: "x" } });
  const T = (...l) => JSON.stringify(l.map(([b, e]) => ({ begin: b, end: e })));
  const today = "2026-12-29", horizon = addDays(today, WINDOW_DAYS);
  const row = (o = {}) => ({
    uid: "1", title_fr: "Pablo Mira - Cherche Encore le Titre de son Spectacle - Tournée",
    canonicalurl: "https://openagenda.com/fnac-spectacles/events/pablo-mira",
    timings: T(["2027-01-15T20:30:00+01:00", "2027-01-15T22:30:00+01:00"]),
    location_name: "Bourse du Travail", location_insee: "69123", location_postalcode: "69007", location_city: "Lyon",
    location_countrycode: "FR", conditions_fr: null, attendancemode: S(1), status: S(1),
    originagenda_title: "Fnac Spectacles", keywords_fr: null, ...o,
  });
  const why = (o) => reduceRow(row(o), { today, horizon, match }).reject ?? "retenu";
  check("un spectacle ordinaire passe", why({}), "retenu");
  check("en ligne", why({ attendancemode: S(2) }), "pas sur place");
  check("annulé", why({ status: S(6) }), "pas au statut programmé");
  check("complet", why({ status: S(5) }), "pas au statut programmé");
  check("don du sang", why({ title_fr: "Collecte de sang", originagenda_title: "Ville" }), "don du sang");
  check("job dating", why({ title_fr: "Job dating hôtellerie", originagenda_title: "Ville" }), "emploi");
  check("réunion d'information", why({ title_fr: "Réunion d'information collective", originagenda_title: "Ville" }), "administratif");
  check("atelier", why({ title_fr: "Atelier poterie", originagenda_title: "Ville" }), "atelier ou cours");
  check("réservé aux adhérents", why({ title_fr: "Concert", conditions_fr: "Privé", originagenda_title: "Ville" }), "non ouvert à tous");
  check("exposition de six mois", why({ title_fr: "Exposition", timings: T(["2026-10-01T10:00:00+02:00", "2026-10-01T18:00:00+02:00"], ["2027-04-01T10:00:00+02:00", "2027-04-01T18:00:00+02:00"]) }), "plus de quatre mois");
  check("déjà passé", why({ timings: T(["2026-12-20T20:00:00+01:00", "2026-12-20T22:00:00+01:00"]) }), "hors fenêtre");
  check("au-delà de la fenêtre", why({ timings: T(["2027-04-20T20:00:00+02:00", "2027-04-20T22:00:00+02:00"]) }), "hors fenêtre");
  check("lien hors OpenAgenda", why({ canonicalurl: "http://exemple.fr" }), "sans lien");
  check("heure locale de La Réunion", reduceRow(row({
    location_city: "Saint-Denis", location_insee: "97411", location_postalcode: "97400", location_countrycode: "RE",
    timings: T(["2027-01-15T19:00:00+04:00", "2027-01-15T21:00:00+04:00"]),
  }), { today, horizon, match }).slots?.[0].time, "19:00");
  check("une nuit qui finit le lendemain reste d'un seul jour",
    parseTimings(T(["2026-12-31T22:00:00+01:00", "2027-01-01T05:00:00+01:00"]))[0].lastDay, "2026-12-31");
  check("timings illisible", parseTimings("{"), []);

  check("titre : tournée et tirets", cleanTitle("Pablo Mira - Cherche Encore - Tournée"), "Pablo Mira · Cherche Encore");
  check("titre : salle, ville et tournée en queue", [trimTail("Garou · Solo · Casino de Paris", "Paris", "Casino de Paris"), trimTail("So Floyd · From Pompeii to Pulse · Paris & Tournée", "Marseille", "Le Dôme"), trimTail("Lyon", "Lyon", "Le Dôme")],
    ["Garou · Solo", "So Floyd · From Pompeii to Pulse", "Lyon"]);
  check("lieu tenu secret", why({ location_name: "LYON" }), "sans lieu");
  check("titre : capitales", cleanTitle("LA MAISON TELLIER"), "La Maison Tellier");
  check("titre : sigle gardé", [cleanTitle("IAM"), cleanTitle("LIO")], ["IAM", "LIO"]);
  check("titre : émoji et crochets", cleanTitle("🎶 Big D en concert [PARIS]"), "Big D en concert");
  check("titre coupé par le jeu", cleanTitle(`Ground Extended, Chaillot ${"x".repeat(70)} Théâtre`).endsWith("…"), true);

  check("tarif : fourchette", parsePrice("Tarif : 39,00 € - 45,50 €"), { price: "de 39 à 45,50 €", max: 45.5 });
  check("tarif : à partir de", parsePrice("À partir de 23.99 €"), { price: "dès 23,99 €", max: 23.99 });
  check("tarif : unique", parsePrice("Tarif : 32,00 €"), { price: "32 €", max: 32 });
  check("tarif : gratuit", [parsePrice("Gratuit, sur inscription"), parsePrice("Entrée libre")], [{ free: true }, { free: true }]);
  check("tarif : gratuit pour certains seulement", parsePrice("Gratuit pour les moins de 12 ans"), {});
  check("tarif : texte libre payant", parsePrice("Plein tarif : 20€ / Tarif réduit : 15€"), { price: "payant", max: 20 });
  check("tarif : inconnu", parsePrice("Voir le site"), {});

  const cand = (o) => reduceRow(row(o), { today, horizon, match });
  const merged = dedupe([cand({}), cand({ uid: "2", title_fr: "PABLO MIRA", originagenda_title: "Seeticket", location_name: "BOURSE DU TRAVAIL", conditions_fr: "Tarif : 35,00 €" })]);
  check("même soir, deux billetteries : une ligne, le beau titre, le tarif", [merged.length, merged[0].title, merged[0].price], [1, "Pablo Mira · Cherche Encore le Titre de son Spectacle", "35 €"]);
  const ocean = dedupe([cand({ title_fr: "THE OCEAN + Guest", originagenda_title: "Seeticket" }), cand({ uid: "9", title_fr: "The Ocean + A.A Williams" })]);
  check("ville répétée en fin de titre", trimTail("Aupinard à Roubaix", "Roubaix", "La Condition Publique"), "Aupinard");
  check("la ville fait partie de l'œuvre", trimTail("Un Américain à Paris", "Paris", "Théâtre du Châtelet"), "Un Américain à Paris");
  check("barre verticale", cleanTitle("Les Musiques de Miyazaki | Grissini Project"), "Les Musiques de Miyazaki · Grissini Project");
  check("une tournée n'est pas forcément un concert", classify(row({ title_fr: "Le Fridge Comedy Tour", originagenda_title: "Fnac Spectacles" })).kind, "spectacle");
  check("même tête d'affiche, même soir, même salle", ocean.length, 1);
  check("titre qui ne dit que sa nature", why({ title_fr: "Théâtre - Adultes", originagenda_title: "Ville" }), "titre générique");
  check("visite d'une exposition", classify(row({ title_fr: "Visite guidée de l'exposition", originagenda_title: "Musée" })).kind, "visite");
  check("marché hebdomadaire", why({ title_fr: "Marché du samedi", originagenda_title: "Ville", timings: T(...["2026-12-05", "2026-12-19", "2027-01-02", "2027-01-16", "2027-02-06"].map((d) => [`${d}T08:00:00+01:00`, `${d}T12:00:00+01:00`])) }), "ouverture permanente ou loisir");
  const fest = (uid, day, place) => cand({ uid, title_fr: "Festival Drôlement Bien", location_name: place, timings: T([`${day}T20:00:00+01:00`, `${day}T22:00:00+01:00`]) });
  check("un festival, deux salles, trois soirs : une ligne", dedupe([fest("1", "2027-01-14", "Bourse du Travail"), fest("2", "2027-01-16", "Halle Tony Garnier"), fest("3", "2027-01-17", "Bourse du Travail")]).length, 1);
  const spread = toEntry({ ...dedupe([
    cand({ uid: "1", title_fr: "Festival Drôlement Bien", location_name: "Halle Tony Garnier", timings: T(["2027-01-15T20:00:00+01:00", "2027-01-15T22:00:00+01:00"]), conditions_fr: "Tarif : 44,00 € - 49,00 €" }),
    fest("2", "2027-01-14", "Bourse du Travail"),
  ])[0], score: 5 });
  check("festival dans deux salles : lieu et tarif de la fiche liée, pas d'une autre", [spread.id, spread.venue, spread.price], ["2", "Bourse du Travail et autres lieux", undefined]);
  check("faute de frappe d'une billetterie, même soir", dedupe([cand({ title_fr: "No Money Kids" }), cand({ uid: "2", title_fr: "NO MONAY KIDS + Première partie", location_name: "Le SAX" })]).map((e) => e.title), ["No Money Kids"]);
  check("mention du billet en queue de titre", cleanTitle("Salon du chocolat - Billet Après-Midi"), "Salon du chocolat");
  check("audition d'une classe de piano", why({ title_fr: "Audition de classe : piano", location_name: "Auditorium", originagenda_title: "Ville" }), "scolaire");
  check("lieu : tirets bas", cleanVenue("Corso_Tribune"), "Corso Tribune");
  const two = dedupe([fest("1", "2027-01-16", "Bourse du Travail"), fest("2", "2027-01-14", "Bourse du Travail")])[0];
  check("le lien suit la première date affichée", (({ id, start }) => [id, start])(toEntry({ ...two, score: 5 })), ["2", "2027-01-14"]);
  check("dates en queue de titre", trimTail("Les fantaisies du vertige · 28 janv. au 24 avril", "Toulouse", "La galerie 3.1"), "Les fantaisies du vertige");
  check("lieu réduit au département", why({ title_fr: "Festival de contes", location_name: "Métropole de Lyon", originagenda_title: "Ville" }), "sans lieu");
  check("champ lieu rempli par « Lieu »", why({ title_fr: "Astropolis l'Hiver, festival", location_name: "Lieu", originagenda_title: "Ville" }), "sans lieu");
  check("chiffres romains", cleanTitle("RICHARD III"), "Richard III");
  check("lieu : l'adresse collée au nom est retirée", cleanVenue("Halle aux sucres 9003 route du quai Freycinet 3 59140 Dunkerque"), "Halle aux sucres");
  check("une pièce qui parle de football", classify(row({ title_fr: "Ladies Football Club", location_name: "Théâtre de l'Esplanade", originagenda_title: "Var Tourisme" })).kind, "spectacle");
  check("deux spectacles différents le même soir restent deux", dedupe([cand({}), cand({ uid: "3", title_fr: "Lac des Cygnes" })]).length, 2);

  const fake = (i, venueRaw, score, day) => ({ uid: String(i), venueRaw, score, kind: "concert", slots: [{ day, time: "20:00" }] });
  const picked = pickForCity([fake(1, "a", 8, "2027-01-10"), fake(2, "a", 7.9, "2027-01-11"), fake(3, "b", 7, "2027-02-01"), fake(4, "c", 1, "2027-02-01")], 2);
  check("diversité des lieux, plancher de score", picked.map((e) => e.uid), ["1", "3"]);

  const ev = (start, end) => ({ start, ...(end ? { end } : {}) });
  const expo = cand({ title_fr: "Exposition Surréelles", location_name: "Musée d'arts", timings: T(["2026-12-01T10:00:00+01:00", "2026-12-01T18:00:00+01:00"], ["2027-01-05T10:00:00+01:00", "2027-01-05T18:00:00+01:00"], ["2027-02-20T10:00:00+01:00", "2027-02-20T18:00:00+01:00"]) });
  check("exposition déjà ouverte : son vrai premier jour, sans heure ni nombre de dates", (({ start, end, time, dates }) => ({ start, end, time, dates }))(toEntry({ ...expo, score: 5 })), { start: "2026-12-01", end: "2027-02-20" });
  check("ville entre parenthèses et salle en queue", [trimTail("La Petite Tuk (Saint-Denis)", "Saint-Denis", "TGP"), trimTail("A la Renverse · Theatre Gerard Philipe, St Denis", "Saint-Denis", "Theatre Gerard Philipe")], ["La Petite Tuk", "A la Renverse"]);
  check("« Saison 4 » est le nom du spectacle, pas une queue", trimTail("Romuald Maufras · Saison 4", "Dijon", "Le Darcy Comédie"), "Romuald Maufras · Saison 4");
  check("marché de Noël gardé, marché du dimanche écarté", ["Marché de Noël", "Marché des Rottes"].map((title_fr) => why({ title_fr, originagenda_title: "Ville", timings: T(...["2026-11-28", "2026-12-05", "2026-12-12", "2026-12-19", "2026-12-31"].map((d) => [`${d}T08:00:00+01:00`, `${d}T12:00:00+01:00`])) })), ["retenu", "ouverture permanente ou loisir"]);
  check("une revue de théâtre n'est pas une séance de cinéma", classify(row({ title_fr: "Le Rocka fait son cinéma", location_name: "Théâtre de Poche", originagenda_title: "Ville" })).kind, "spectacle");
  check("concert d'élèves repéré par l'accroche", cand({ title_fr: "Concert Bach", location_name: "Palais des fêtes", originagenda_title: "Ville", description_fr: "L'École de musique vous invite" }).school, true);
  check("animation d'âge", why({ title_fr: "Animation enfants 7/11 ans", originagenda_title: "Ville" }), "atelier ou cours");
  check("échéance d'indexation : le jour où il en reste cinq", indexUntil({
    lyon: { events: [ev("2027-01-01"), ev("2027-01-05"), ev("2027-01-09"), ev("2027-01-20"), ev("2027-02-01"), ev("2026-12-30", "2027-02-10")] },
    laval: { events: [ev("2027-01-01")] },
  }), { lyon: "2027-01-05" });
  check("les tranches se suivent sans trou", slices(today).map((s) => [...s.matchAll(/date'([\d-]+)'/g)].at(-1)[1]), ["2026-12-29", "2027-01-18", "2027-02-07", "2027-02-28"]);
  check("aucun champ personnel ni image demandé", FIELDS.filter((f) => /contributor|image|longdesc|phone/.test(f)), []);

  // Le seuil est écrit deux fois : ici et dans lib/fr-index-policy.ts (qui ne lit
  // que les échéances). La lib qui choisit le titre doit lire la même échéance.
  const lib = await fs.readFile(path.join(ROOT, "lib", "city-agenda-feed.ts"), "utf8").catch(() => "");
  if (lib) check("la page lit l'échéance de l'index, pas un second seuil", /isAgendaIndexable/.test(lib), true);

  log(bad ? `\n${bad} contrôle(s) en échec sur ${n}` : `\n${n} contrôles passent`);
  return bad;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (cmd === "selftest") process.exitCode = (await selftest()) ? 1 : 0;
    else if (cmd === "stats") await stats();
    else if (cmd === "collect") await collect();
    else throw new Error(`commande inconnue : ${cmd}`);
  } catch (err) {
    console.error(`ÉCHEC  ${err.message ?? err}`);
    process.exitCode = 1;
  }
}
