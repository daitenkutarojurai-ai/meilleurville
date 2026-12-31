# Journal de la routine design

Une entrée par run (date + heure UTC). Lire avant de choisir une surface : ne pas refaire ni défaire
le travail d'un run précédent. Identité fixée : CLAUDE.md § « Design identity — Carte & plaque ».

## 2026-10-16 ~16:00 UTC — hub `/classements`

**Surface** : `app/classements/page.tsx` + `components/ClassementsJumpNav.tsx` (seul utilisateur).

**Changé**
- Les 19 en-têtes de catégorie portaient chacun une tuile en dégradé (`from-emerald-400 to-lime-500`,
  `from-violet-400 to-fuchsia-500`…) + un emoji, et le libellé comme le lien « Classement complet »
  étaient peints dans une couleur par catégorie (`#22C55E`, `#84CC16`, `#A855F7`, `#F59E0B`…), soit
  exactement les couleurs réservées aux paliers de score : « Famille » en vert et « Retraite » en
  ambre se lisaient comme des notes. Remplacé par une **tuile `.plaque`** portant l'icône lucide
  (le champ `icon` existait déjà, inutilisé), un libellé de feuille de carte **« Feuille 01 / 19 »**
  en mono, titre à l'encre, lien en `--accent`, filet `--border` sous l'en-tête. Champs
  `gradient` / `color` / `emoji` supprimés de `CATEGORIES`.
- **Médailles 🥇🥈🥉** (pastilles or/argent/bronze, l'or étant un ambre de palier) retirées : `CityCard`
  imprime déjà le rang en haut à droite, la médaille le doublait.
- Hero : emoji 🏆 retiré, sur-titre « Édition 2026 · 19 feuilles » (compte dérivé de `CATEGORIES`).
  `.topo-bg` essayé sur le hero puis **retiré** : à pleine intensité les courbes de niveau passent
  derrière le titre et le chapô et nuisent à la lecture (vu en capture). `AmbientBackground` fournit
  déjà le topo discret.
- Barre de sauts collante : plus d'emojis, verre (`glass`, `backdrop-blur`) → carton
  `--bg-surface` + filet `--border` ; chips sur papier `--bg-canvas`. **Mobile** : la barre collante
  occupait 7 lignes (~290 px d'écran) ; elle tient désormais sur **une ligne défilante
  horizontalement** sous `sm` (scroll interne à l'élément, aucun scroll de page), retour au wrap
  centré dès `sm`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2
fichiers sans erreur. Captures avant/après via `next dev` + Playwright (1440 et 390 px,
`scrollWidth` = viewport aux deux largeurs). `npm run build` non lancé (interdit en routine).
Note capture : forcer `opacity:1` pour contourner `ScrollReveal` déclenche un avertissement
d'hydratation en dev et fait apparaître le méga-menu caché — artefact du script, pas du code.

**Prochaines surfaces candidates**
1. `components/CityCard.tsx` — bande de couverture en dégradé + `bg-aurora` sous la photo (composant
   le plus répandu du site, à vérifier : la bande encode-t-elle le score ? si oui la garder en palier
   plein, sinon la passer à l'identité).
2. Bandeau cookies — liseré arc-en-ciel (CLAUDE.md), et tuile d'icône 🍪.
3. Navbar — emojis devant chaque lien (🌍 📖 ⚖️ 🗳️ 🚩) et méga-menu ; CTA « Trouver ma ville » rose
   (`ScrollTo…`/barre flottante vue en capture desktop) encore dans l'ancien rose fuchsia.

## 2026-10-17 ~03:00 UTC — `components/CityCard.tsx`

**Surface** : la carte ville, composant le plus répandu du site (11 fichiers l'importent : hubs,
classements, régions, départements, favoris… FR et EN via la prop `locale`).

**Changé**
- **Bande de score** : elle encodait bien le palier, mais en dégradé à trois arrêts qui mélangeait
  deux paliers (`from-green-500 via-lime-400`, `from-lime-400 via-yellow-300 to-amber-300`) + un
  voile `bg-aurora` : une carte « Excellent » se lisait à moitié « Bon ». Remplacée par la couleur
  du palier **à plat** (`scoreHex`), 6 px. `gradientForScore` supprimé.
- **Couverture sans photo** (rares villes sans image Commons) : ancien dégradé arc-en-ciel →
  feuille de carte `.topo-bg` sur papier `--bg-canvas` avec le nom de la ville sur une **`.plaque`**
  (nom de lieu, jamais le score — c'est la bande qui le porte). Non vu en capture (les villes
  testées ont toutes une photo) ; plaque `truncate max-w-[85%]` dans `h-32`.
- **Libellé de palier** : étoile jaune-ambre (ambre de palier détourné en décoration) → pastille
  papier avec un point de la couleur du palier.
- **Rang** : rond gris → étiquette carton à filet bleu plaque, « n°3 » (EN « #3 ») en mono. Pas de
  `.plaque` : le rang dérive du score, et la plaque ne doit jamais encoder un score.
- **Mini-grille d'axes** : jauges en dégradé à alpha sur piste blanche → couleur de palier pleine
  sur piste `--border` ; tuiles papier à filet.
- Effet `shine` (reflet glissant, gabarit SaaS) retiré.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur le
fichier : 0 erreur (1 warning `no-img-element` préexistant). Captures `next dev` + Playwright sur
`/classements/famille` à 1440 et 390 px, `scrollWidth` = viewport. Playwright est global :
`/opt/node22/lib/node_modules/playwright/index.mjs`. ⚠️ Ne pas `pkill -f "next dev"` dans la même
commande que le commit : le motif tue le shell lui-même. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Bandeau cookies — liseré arc-en-ciel en haut (vu en capture : orange→violet) et tuile 🍪.
2. Navbar — emojis devant chaque lien et dans le méga-menu ; CTA flottant « Trouver ma ville » en
   rose fuchsia (barre sous le méga-menu, desktop).
3. Hero des pages `/classements/[slug]` — tuile d'icône en dégradé vert + emoji 🏆 du sur-titre, et
   barres « Poids des critères » en vert émeraude (couleur de palier détournée).

## 2026-10-17 ~11:00 UTC — gabarit `/classements/[slug]` (19 pages FR)

**Surface** : hero et colonne latérale des 19 classements détaillés.

**Changé**
- **Hero** : voile `bg-aurora` retiré ; tuile d'icône en dégradé `accent → emerald-700` (un vert
  de palier en décoration) + emoji de catégorie remplacés par une **`.plaque` « N°08 »** ; sur-titre
  🏆 → ligne mono « Feuille 08 / 19 · Classement 2026 · N villes », la même numérotation que les
  en-têtes du hub `/classements`. Le numéro est **calculé** depuis l'ordre de `RANKING_META`.
- **Ordre du hub aligné** : `CATEGORIES` (`app/classements/page.tsx`) plaçait « écologie » en 13ᵉ
  alors que `RANKING_META` la met en 17ᵉ — la feuille n'aurait pas porté le même numéro sur le hub
  et sur sa page. Une ligne déplacée, commentaire posé.
- **Poids des critères** : jauges teintées par `meta.color` (violet, ambre, rouge, lime… selon la
  catégorie, donc des couleurs de palier détournées) → bleu plaque sur piste `--border`.
- **Méthodologie** : coches `emerald-600` → accent.
- **Classements voisins** (9 cartes) : emoji décoratif → flèche `ArrowUpRight` accent ; **guides
  associés** : `g.emoji` → `BookOpen` accent.
- **CTA quiz** : fond/bord/lien `meta.bgColor/borderColor/color` → lavis `--accent-soft`, lien accent.
- Non touché : la colonne Score/Global du tableau (vraie couleur de palier), la copie.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les
2 fichiers : 0 erreur. Captures `next dev` + Playwright sur `/classements/securite` à 1440 et 390 px,
`scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Jumelle EN `app/[locale]/rankings/[slug]/page.tsx` — emoji 5xl en tête du hero (l. 94), à
   aligner sur la plaque « No. 08 » (attention : ordre et compte à dériver de `RANKING_META` aussi).
2. Navbar — emojis devant chaque lien (🌍 📊 📖 ⚖️ 🗳️ 🚩), vus en capture desktop.
3. `components/TopFiveCities.tsx` / `FeaturedCities` de la home.

## 2026-10-17 ~16:00 UTC — jumelles EN `/rankings` + `/rankings/[slug]` (1 hub + 19 pages)

**Surface** : le hub EN des classements et le gabarit de ses 19 pages, restés sur l'ancien
modèle (emoji 3xl/5xl de catégorie) alors que les jumelles FR étaient passées en « feuilles ».

**Changé**
- **Hub** (`app/[locale]/rankings/page.tsx`) : emoji de chaque tuile → `.plaque.plaque-small`
  « 01 »…« 19 » + ligne mono « Sheet NN / 19 » ; ombre au survol retirée, titre à l'accent au
  survol, `h-full` pour aligner les tuiles. Numéro dérivé de l'ordre de `RANKING_META`, donc
  identique au hub FR et aux pages détaillées.
- **Détail** (`app/[locale]/rankings/[slug]/page.tsx`) : emoji 5xl → `.plaque` « No. 08 » +
  sur-titre mono « Sheet 08 / 19 · 2026 ranking · N cities », mêmes calculs que la jumelle FR.
  Rang de la liste top 30 : chiffre gris → étiquette carton à filet bleu plaque (comme `CityCard`,
  pas de `.plaque` car le rang dérive du score). Le score garde sa couleur de palier.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les
2 fichiers : 0 erreur. Captures `next dev` (`NEXT_PUBLIC_DEFAULT_LOCALE=en`, chemins `/en/...`) +
Playwright à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.
Vu en passant, hors périmètre design (copie) : l'intro du hub EN (`locales/en.ts`,
`rankings.intro`) annonce « 13 themed rankings » pour 19 tuiles — à signaler à une routine contenu.

**Prochaines surfaces candidates**
1. Navbar — emojis devant chaque lien (🌍 📊 ⚖️ 📖 vus en capture EN aussi) et méga-menu.
2. `components/TopFiveCities.tsx` / `FeaturedCities` de la home.
3. Bandeau cookies — vérifier s'il reste un liseré arc-en-ciel (CLAUDE.md dit converti 10-16/17).

## 2026-10-17 ~23:00 UTC — Navbar (toutes les pages, FR + EN)

**Surface** : `components/Navbar.tsx` — pastilles de la barre desktop, méga-menu, tiroir mobile.

**Changé**
- **Fin des emojis de navigation** : 99 champs `emoji` retirés (pastilles, méga-menu, tiroir, FR et
  EN), champ supprimé du type `NavItem`. Les onglets du bas (icônes lucide) ne bougent pas.
- **Pastilles desktop** : texte seul 13 px semi-gras ; actif = filet bleu plaque souligné sous le
  libellé (au lieu d'une pilule navy pleine à ombre portée), coins `rounded-md`.
- **Méga-menu** : chaque colonne porte une référence de carroyage **A / B / C / D** sur une
  `.plaque.plaque-small` mono, titre en encre sur filet ; liens en texte avec filet gauche bleu
  plaque au survol / à l'état actif (lavis `--accent-soft`). Fond rendu opaque
  (`/97 backdrop-blur` laissait transparaître le titre de la page dessous — vu en capture).
- **Tiroir mobile** : puces arrondies à emoji → étiquettes papier rectangulaires, active en bleu plaque.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 1 erreur
préexistante (`set-state-in-effect` l. 335, fermeture du menu au changement de route — ligne non
touchée), aucune ajoutée. Captures `next dev` + Playwright sur `/classements` à 1440 px (barre +
méga-menu ouvert) et 390 px (tiroir), `scrollWidth` = viewport. `npm run build` non lancé.
⚠️ Rappel (re-piégé ce run) : jamais `pkill -f "next dev…"` dans la même commande que le commit.

**Prochaines surfaces candidates**
1. `components/TopFiveCities.tsx` / `FeaturedCities` de la home.
2. Bandeau cookies — tuile 🍪 en lucide sur fond lavis ; vérifier le reste.
3. Pied de page (`components/Footer.tsx`) — emojis et colonnes à aligner sur le carroyage A/B/C/D.

## 2026-10-18 ~03:00 UTC — home : `TopFiveCities` + en-tête de `FeaturedCities` (FR + EN)

**Surface** : les deux premières sections « villes » de la home (FR et EN, composants partagés).

**Changé**
- **TopFiveCities** : médailles 🥇🥈🥉🏅 et barres de rang en dégradé or/argent/bronze
  (ambre/orange = couleurs de palier détournées) retirées. Chaque carte porte une **feuille topo**
  avec le nom de la ville sur `.plaque.plaque-small` (un nom de lieu, jamais le score), le rang en
  étiquette carton à filet bleu plaque « n°1 » (même objet que `CityCard`), puis la **bande de
  palier à plat** (`scoreHex`, vraie couleur de score). Pied de carte sur filet pointillé, flèche
  accent au lieu d'un « Voir → » invisible sans survol ; ombre portée et translation retirées.
  Sur-titre 🏆/Trophy → ligne mono « Podium · Top 5 villes » ; liseré dégradé du haut → filet `--border`.
- **FeaturedCities** : badge `success` vert « 🏆 Coup de cœur » (vert de palier en décoration) →
  ligne mono accent « Coup de cœur · 6 villes », même filet de tête que le podium.
- Non touché : scores, tagline, copie, `CityCard`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les
2 fichiers : 0 erreur. Captures `next dev` + Playwright (`/opt/node22/lib/node_modules/playwright`)
sur `/` à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.
⚠️ `tsc` après `next dev` : supprimer `.next` (types générés tronqués) — et `pkill` dans sa propre
commande, il tue le shell sinon (re-piégé ce run).

**Prochaines surfaces candidates**
1. `components/SectionNav.tsx` — emojis 🏆 📊 🔍 ✨ 💸 📖 devant chaque ancre (vus en capture).
2. Bandeau cookies — tuile 🍪 en lucide sur fond lavis ; vérifier le reste.
3. Pied de page (`components/Footer.tsx`) — emojis et colonnes à aligner sur le carroyage A/B/C/D.

## 2026-10-18 ~11:00 UTC — home : `components/SectionNav.tsx` (FR + EN)

**Surface** : la barre d'ancres collante qui apparaît sous la Navbar une fois le hero passé (md+).

**Changé**
- **Fin des emojis** 🏆 📊 🔍 ✨ 💸 📖 (champ `emoji` supprimé du tableau `SECTIONS`).
- Lecture « index de feuilles en marge de carte » : légende mono « Sur cette page / On this page »,
  puis entrées numérotées « 01 Top 5 … 06 Guides » (numéro mono tabulaire).
- Actif : pilule navy pleine à ombre → texte accent + filet bleu plaque posé sur le filet bas de la
  barre (même grammaire que les pastilles de la Navbar depuis le 17/10 23:00).
- Fond `--bg-canvas` opaque (le `/90 backdrop-blur-xl` laissait transparaître le contenu).
- `<button>` → `<a href="#id">` (`aria-current="location"`) : les ancres deviennent de vrais liens,
  le défilement doux reste en JS (`preventDefault` + `history.replaceState`).

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Capture `next dev` + Playwright à 1440 et 820 px (la barre est masquée sous md, donc rien à voir à
390 px), `scrollWidth` = viewport. `npm run build` non lancé.
⚠️ Capture : les sections sous `ScrollReveal` restent à opacity 0 si on saute directement à une
ancre — faire défiler par `mouse.wheel` d'abord.

**Prochaines surfaces candidates**
1. `components/RankingPreview.tsx` (home « Classements par style de vie ») — 5 tuiles teintées
   bleu/vert/vert clair/violet/ambre avec titres colorés : couleurs de palier détournées, à passer
   en feuilles + plaque comme `/classements`.
2. Bandeau cookies — tuile 🍪 sur fond lavis ; vérifier le reste.
3. Pied de page (`components/Footer.tsx`) — emojis et colonnes à aligner sur le carroyage A/B/C/D.

## 2026-10-18 ~16:00 UTC — home : `components/RankingPreview.tsx` (FR + EN)

**Surface** : section « Classements par style de vie » de la home (FR `/` et EN `/`).

**Changé**
- **Fin des teintes de catégorie** : les 5 tuiles bleu / émeraude / vert / violet / ambre (fond,
  bordure et titre colorés — couleurs de palier détournées) deviennent des **feuilles de carte**
  identiques : en-tête `.topo-bg` avec l'icône sur `.plaque` (même objet que les en-têtes de
  `/classements`) et la référence mono « Feuille 01 / 19 » (« Sheet » en EN), numéro **dérivé de
  `RANKING_META`** comme sur le hub, donc cohérent avec lui.
- Titre en encre, N°1 + score sur filet pointillé, **bande de palier à plat** (`scoreHex`) en pied,
  comme `TopFiveCities` ; `sr-only` « sur 10 ».
- Retrait de `TiltCard` / `Spotlight` / `shine` / `backdrop-blur` (effets SaaS) sur cette section ;
  badge `accent` → ligne mono « Classements 2026 · 19 feuilles », filet de tête comme le podium.
  Lien « Tous les classements » unique (plus de doublon mobile).
- Non touché : copie, moteur de classement, scores.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `components/QuizTeaser.tsx` (home) — utilise encore `TiltCard`/`Spotlight`, à vérifier.
2. Bandeau cookies — tuile 🍪 sur fond lavis bleu ; vérifier le reste.
3. Pied de page (`components/Footer.tsx`) — emojis et colonnes à aligner sur le carroyage A/B/C/D.

## 2026-10-18 ~23:00 UTC — home : `components/QuizTeaser.tsx` (FR + EN)

**Surface** : section « Quiz IA » de la home (FR `/` et EN `/`).

**Changé**
- Retrait de toute la pile SaaS : `TiltCard`, `MagneticButton`, fond aurora + blobs flous animés,
  grain, `glass-strong`, `gradient-text-anim`, bouton `shine accent-pulse`, pastille flottante
  dégradée ambre→brique avec `Sparkles`.
- Une **feuille** papier carte à filet `--border`, coupée en deux : copie à gauche, démo à droite
  posée sur `.topo-bg`. Sur-titre en ligne mono accent ; « existe. / exists. » en `.ink-underline`
  (seule occurrence de la home).
- CTA « Trouver ma ville » en **`.plaque`** (même objet que le CTA City Match de la Navbar, icône
  `MapPin`) ; lien secondaire souligné, ✨ décoratif retiré.
- Étapes : pastilles de verre → légende numérotée 01/02/03 en mono sur filets pointillés (`<ol>`).
- Démo : emojis 🌲🎭🌊🥐 retirés des réponses, `aria-pressed`, `type="button"`, une colonne sous sm ;
  villes matchées en **`.plaque.plaque-small`** (noms de lieux), `aria-live`.
- Non touché : copie, liens, nombre de villes.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Bandeau cookies — tuile 🍪 sur fond lavis bleu (vue en capture ce run).
2. Pied de page (`components/Footer.tsx`) — emojis et colonnes à aligner sur le carroyage A/B/C/D.
3. Simulateur de la home (section 05) — à inspecter.

## 2026-10-19 ~03:00 UTC — pied de page : `components/Footer.tsx` (FR + EN, toutes les pages)

**Surface** : le footer partagé du site (≈ 58 000 pages FR + EN).

**Changé**
- Fin de la pile SaaS : dégradé radial vert forêt, trois blobs aurora (vert, ambre, lime — couleurs
  de palier), grain, filet dégradé vert, wordmark géant `gradient-text-anim` à 25 %, titres de
  colonne lime, flèches lime au survol, cœur rose `#EC4899`, point vert pulsant.
- **Marge basse d'une carte d'état-major** : champ encre `#18212F`, courbes de niveau `.topo-bg`
  (traits navy en `screen`, opacité 0,4), bande plaque navy + liseré vert en tête (même objet que le
  bandeau cookies).
- Marque sur **`.plaque`** (BrandMark + « MaVilleIdéale » en blanc, plus de « Idéale » vert `#4ADE80`).
- Titres de colonne avec **référence de carroyage A/B/C** sur `.plaque-small`, comme le méga-menu.
- Liens `#C3CAD5` (≈ 10:1 sur l'encre), survol blanc souligné, focus blanc.
- Ligne de légende : cœur brique (`--accent-pink`), **barre d'échelle** décorative « Échelle / Map
  scale » (aria-hidden) à la place du point pulsant.
- Emoji décoratif 🌿 retiré de la tagline FR (remplacé par un point). Copie et liens inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright (chromium `/opt/pw-browsers`) à 1440 et 390 px, `scrollWidth` =
viewport. `npm run build` non lancé. ⚠️ Ne pas lancer `pkill -f "next dev"` dans la même commande
que d'autres étapes : le motif tue le shell lui-même.

**Prochaines surfaces candidates**
1. Bandeau cookies — tuile 🍪 sur lavis bleu arrondie + `backdrop-blur` : passer en fiche papier.
2. Simulateur de la home (section 05) — à inspecter.
3. Sous-pages ville : tuiles d'icônes dégradées restantes (`grep -rnE "bg-gradient-to-[a-z]+ from-[a-z]+-[0-9]+" app/villes`).

## 2026-10-19 ~11:00 UTC — home : `components/GuidesTeaser.tsx` (FR + EN)

**Surface** : section « Guides pratiques » de la home (FR `/` et EN `/`).

**Changé**
- Fin des couvertures pastel `from-emerald/lime/pink/rose/sky` (couleurs de palier détournées),
  de l'aurora, du grain, du lavis radial vert et du `gradient-text-anim` du titre.
- Fin des emojis décoratifs (📖 du sur-titre, emoji de guide en 7xl/5xl sur la couverture).
- Chaque guide devient une **fiche** : couverture `.topo-bg` + tuile livre sur `.plaque`, référence
  mono « À la une · Fiche 01 / 03 » / « 02 / 03 » (EN « Sheet »), méta mono, filet pointillé avant
  « Lire le guide », bordure accent au survol (plus d'ombres teintées ni de pastille `backdrop-blur`).
- En-tête aligné sur `RankingPreview` : filet de tête, sur-titre mono « Guides pratiques · 1 305
  fiches » (compte dérivé du corpus de la locale), mot-clé en `font-display` italique accent
  (pas d'`.ink-underline` : déjà utilisé par `QuizTeaser` sur la même page). Lien « Tous les
  guides » unique (plus de doublon mobile).
- Non touché : copie, sélection des 3 guides, liens.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright (`/opt/node22/lib/node_modules/playwright`, chromium
`/opt/pw-browsers`) à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `components/ProfileQuickAccess.tsx` (home) — utilise encore aurora/blur, à inspecter.
2. `components/RedFlagTeaser.tsx` + `NewsletterSection.tsx` (home) — idem.
3. Bandeau cookies — tuile 🍪 sur lavis bleu arrondie + `backdrop-blur` : passer en fiche papier.

## 2026-10-19 ~16:00 UTC — home : `components/ProfileQuickAccess.tsx` (FR + EN)

**Surface** : section « Votre profil » de la home (FR `/` et EN `/`).

**Changé**
- Fin des cartes `glass` + `border-white/50` + ombre/tilt au survol, du lavis radial vert (couleur de
  palier), du `gradient-text-anim` du titre et des emojis (✨ du sur-titre, 👨‍👩‍👧 💻 🚲 💰 🎭 🌿 🏡).
- Chaque profil devient une **fiche de légende** : tuile d'icône lucide sur `.plaque`, référence mono
  « 01 / 07 », filet pointillé, et la **ville N°1 sur une plaque émaillée** (`.plaque.plaque-small`,
  nom tronqué proprement à 390 px) — une plaque pour un nom de lieu, jamais pour un score.
- « Cadre de vie — le méga-index » rentre dans la grille comme **fiche d'index sur papier topo**
  (`.topo-bg`, `sm:col-span-2`, la grille 3 colonnes se ferme sur 3 rangées pleines).
- En-tête aligné sur `RankingPreview` / `GuidesTeaser` : filet de tête, sur-titre mono « Votre profil ·
  7 légendes » (compte dérivé de `PROFILES`), mot-clé `font-display` italique accent, lien unique
  « Voir tous les classements thématiques » en haut à droite.
- Non touché : copie, profils, liens, calcul de la ville N°1.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `components/RedFlagTeaser.tsx` (home) — aurora/blur à inspecter.
2. `components/NewsletterSection.tsx` (home) — idem.
3. Bandeau cookies — tuile 🍪 sur lavis bleu arrondie + `backdrop-blur` : passer en fiche papier.

## 2026-10-19 ~23:00 UTC — home : `components/RedFlagTeaser.tsx` (FR + EN)

**Surface** : section « Red Flag Radar » de la home (FR `/` et EN `/`).

**Changé**
- Fin du rouge détourné (rouge = palier « Mauvais ») : lavis radial rouge, pastille `rounded-full`
  rouge, tuiles d'icônes rouges, lien CTA rouge, bordures rouges au survol, `gradient-text-anim`.
- Le radar devient la **légende des risques d'une carte** : cartouche encadré sur papier `.topo-bg`
  (double cadre), en-tête mono « Légende · 4 catégories surveillées », chaque catégorie = symbole
  carré **hachuré brique** (`--accent-pink`, la seule touche chaude) + référence mono R1–R4, filets
  pointillés ; plus de flèches trompeuses sur des lignes qui ne sont pas des liens.
- En-tête aligné sur les autres sections de la home (filet de tête, sur-titre mono brique, mot-clé
  `font-display` italique brique), CTA souligné d'un trait brique. Section sur le papier de la page
  (plus de `bg-surface` + `overflow-hidden`), largeur `max-w-5xl` comme ses voisines.
- Non touché : copie, catégories, lien.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `components/NewsletterSection.tsx` (home) — aurora/blur à inspecter.
2. Bandeau cookies — tuile 🍪 sur lavis bleu arrondie : passer en fiche papier (visible sur toutes les captures).
3. Hub `/red-flags` — dégradés de héros (cf. CLAUDE.md « fair game »), dans la continuité de ce teaser.

## 2026-10-20 ~03:00 UTC — `components/NewsletterSection.tsx` (home FR/EN + pied de chaque guide, mode `compact`)

**Surface** : « La lettre du dimanche », en bas de la home (FR + EN) et en mode `compact` en pied de chaque guide.

**Changé**
- Fin de l'aurora (3 blobs flous), du grain, des 3 `Sparkles` flottants, du `glass-strong` + ombre
  teintée, de la tuile dégradée accent → **emerald** (vert de palier détourné), du
  `gradient-text-anim`, du `MagneticButton` + `shine`, et du succès en `text-emerald-700`.
- La lettre devient une **enveloppe sur papier** : liseré « par avion » en diagonales navy/brique
  (les deux seuls accents), fiche `bg-surface`, et à droite (≥ md) un **timbre** à bord perforé
  (pointillé, légère rotation) sur papier `.topo-bg` avec une `.plaque-small` portant l'enveloppe
  et la mention mono « Dim. » / « Sun. ».
- En-tête aligné sur les autres sections de la home (filet de tête, sur-titre mono « Courrier ·
  chaque dimanche » / « Post · every Sunday »), mot-clé `font-display` italique accent.
- Champ e-mail en mono, bord encre ; bouton navy plat ; erreur en brique (plus de rouge de palier) ;
  succès en navy sur `--accent-soft` ; filet pointillé avant les mentions.
- `compact` (guides) : même enveloppe sans timbre ni grand titre.
- Non touché : copie, endpoint, honeypot, locale envoyée à l'API.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright à 1440 et 390 px (home + un guide), `scrollWidth` = viewport.
`npm run build` non lancé.

**Prochaines surfaces candidates**
1. Bandeau cookies — tuile 🍪 sur lavis bleu arrondie (visible sur toutes les captures) : fiche papier.
2. Hub `/red-flags` — dégradés de héros (« fair game » dans CLAUDE.md), continuité du teaser.
3. Section commentaires des guides (vue sous la lettre) — erreur en `red-50`, à inspecter.

## 2026-10-20 ~11:00 UTC — bandeau cookies `components/CookieConsent.tsx` (toutes pages FR + EN)

**Surface** : la fiche de consentement, affichée en bas à gauche de chaque page à la première visite.

**Changé**
- Fin de la carte d'app : `rounded-2xl`, `bg-white/95` + `backdrop-blur-md`, tuile d'icône arrondie
  sur lavis bleu, boutons `rounded-xl`, bandeau dégradé navy/vert en tête.
- Devient un **feuillet de carte** : papier `--bg-surface`, filet encre + filet crayon intérieur
  (double cadre), **bande de courbes de niveau** (`.topo-bg`) le long du bord gauche séparée par un
  pointillé, icône cookie sur **`.plaque.plaque-small`**, sur-titre mono brique « Petite note · N° 01 »,
  filet pointillé avant le texte, boutons à angles nets (navy plein / contour encre), pied mono
  « GA4 · consentement » et lien « Voir le détail » souligné brique. Inclinaison d'entrée adoucie.
- Non touché : copie, logique de consentement GA, clé de stockage, délai d'apparition.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright sur `/` à 1440 et 390 px, `scrollWidth` = viewport. `npm run build`
non lancé.

**Prochaines surfaces candidates**
1. Hub `/red-flags` — dégradés de héros (« fair game » dans CLAUDE.md), continuité du teaser.
2. Section commentaires des guides — erreur en `red-50`, à inspecter.
3. Hero home — pastille « ✨ On en parle » et puces de villes arrondies (vues sur la capture) : fiche/plaque.

## 2026-10-20 ~16:00 UTC — hub `/red-flags` (FR `app/red-flags/page.tsx` + EN `app/[locale]/red-flags/page.tsx`)

**Surface** : le hub Red Flag Radar, dans la continuité du `RedFlagTeaser` de la home (26050cb).

**Changé**
- Héros : fin du dégradé `from-red-950/20` et de la pastille rouge arrondie. Papier `.topo-bg` sous
  un voile `bg-canvas/80` (le relief ne traverse plus le texte), sur-titre mono brique souligné,
  H1 plus grand avec la chute en `font-display` italique brique (même phrase que le teaser).
- Vignettes thématiques (FR, 43) : `rounded-md`, emoji retiré au profit d'un cartouche mono brique
  « Feuille NN / 43 » sous filet pointillé (convention des `/classements`), survol brique au lieu de
  `red-500`, flèche lucide. `auto-rows-fr` seulement à partir de `sm` (plus de vides sur mobile).
- Fiches par ville : angles nets, survol brique, filet pointillé. **La teinte de vigilance
  (`ring`/`tone`) est conservée** : elle encode un niveau, pas une décoration.
- Compteurs : fin du `glass` et des couleurs rouge/emerald détournées → cartouche à filets encre
  (grille `gap-px`), N° 01-04 en mono, chiffres navy.
- Catégories (6) : fin des six teintes (orange/bleu/violet/rouge/ambre/emerald) → symboles de
  légende hachurés brique R1-R6 (même `HATCH` que le teaser), titres encre, tirets brique.
  Champs `color`/`bg` supprimés des tableaux ; `Card` n'est plus importé côté FR.
- CTA « Signaler un point noir » : fin du `rounded-3xl` à dégradé rouge → feuillet topo à double
  cadre, icône sur `.plaque.plaque-small`, bouton contour brique (plein au survol).
- Non touché : copie, liens, données, calcul de vigilance, `ContributionStats`, `CommentSection`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright `/red-flags` et `/en/red-flags` à 1440 et 390 px, `scrollWidth` =
viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `components/ContributionStats.tsx` (vu sur /red-flags) — bouton plein `red-500`, tuiles d'emojis
   🔊💧🚨🏗️🌊, cartes `rounded-2xl` ombrées : légende + plaque.
2. Pages thème `RedFlagThemePage` (`/red-flags/villes-*`, 43 pages) — à inspecter dans la foulée.
3. Section commentaires des guides — erreur en `red-50`, à inspecter.

## 2026-10-20 ~23:00 UTC — `components/ContributionStats.tsx` (bloc « La communauté en action » de `/red-flags`)

**Surface** : le bloc couverture + catégories surveillées du hub `/red-flags`, dernier îlot SaaS de la page.

**Changé**
- Fin du `glass`, des cartes `rounded-2xl`/`rounded-xl` translucides et du bouton plein `red-500`.
- Couverture : fiche papier à filet pointillé sous le titre, compteurs en cartouche à filets encre
  (`gap-px`, N° 01-04 mono, chiffres navy — même grammaire que les compteurs du hub), libellés en
  `text-secondary` (contraste AA). CTA « Signaler un point noir » en contour brique, plein au survol,
  flèche lucide.
- Catégories : emojis 🔊💧🌫️🚨🏗️🌊 remplacés par des symboles de légende hachurés brique (icônes
  lucide, même `HATCH` que les R1-R6 du hub et le teaser), repère mono C1-C6, liste `<ul>` sans
  sous-cartes, sources sous filet pointillé.
- Non touché : copie (libellés, descriptions, sources), compteurs, lien.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright `/red-flags` à 1440 et 390 px, `scrollWidth` = viewport.
`npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages thème `RedFlagThemePage` (`/red-flags/villes-*`, 43 pages) — à inspecter.
2. Section commentaires des guides — erreur en `red-50`, à inspecter.
3. Hero home — pastille « ✨ On en parle » et puces de villes arrondies : fiche/plaque.

## 2026-10-21 ~03:00 UTC — pages thème `components/RedFlagThemePage.tsx` (`/red-flags/villes-*`, 43 pages FR)

**Surface** : le gabarit partagé des 43 classements thématiques Red Flag, dans la continuité du hub.

**Changé**
- En-tête : fin de l'`AmbientBackground`, du badge arrondi « ← Red Flags » et du gros emoji décoratif.
  Papier `.topo-bg` sous voile `bg-canvas/80` (comme le hub), lien retour mono brique souligné +
  repère « Feuille NN / 43 » (même numérotation que les vignettes du hub), H1 aligné à gauche.
- « Ce que disent les chiffres » : encart de légende à filet brique gauche, titre en sur-titre mono.
- Classement : fin des `Card` empilées → registre à filets pointillés dans une seule fiche papier,
  rang « N° 01 » en mono, lien « Fiche X » souligné brique + flèche lucide. **La pastille de gravité
  garde ses teintes rouge/orange/ambre** (elle encode un niveau), angles nets + chiffres mono.
- Méthodologie : note de bas de carte, cadre pointillé sur papier.
- « Autres red flags » : vignettes « Feuille NN / 43 » identiques au hub, emojis retirés, survol brique.
- Non touché : copie, JSON-LD, légende de convention des scores, `CommentSection`, données.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright `/red-flags/villes-sans-enfants` à 1440 et 390 px, `scrollWidth` =
viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Jumelle EN `app/[locale]/red-flags/themes/[slug]/page.tsx` — même gabarit à aligner.
2. Fiches red-flag par ville (`/red-flags/<ville>`) — à inspecter.
3. Section commentaires (`CommentSection`) — erreur en `red-50`, cartes arrondies : à inspecter.

## 2026-10-21 ~11:00 UTC — jumelle EN des pages thème `app/[locale]/red-flags/themes/[slug]/page.tsx`

**Surface** : les pages thème Red Flag de bestcitiesinfrance.com (sélection `EN_THEMES`), alignées
sur le gabarit FR `RedFlagThemePage` livré au run de 03:00.

**Changé**
- En-tête : fin du lien « ← Red Flags » gris et du gros emoji centré → papier `.topo-bg` sous voile
  `bg-canvas/80`, lien retour mono brique souligné + flèche lucide, repère « Sheet NN / N »
  (numérotation dans l'ordre de `EN_THEMES`), H1 aligné à gauche.
- « What the data shows » : encart de légende à filet brique gauche, sur-titre mono.
- Classement : fin des cartes `rounded-2xl` empilées et du « #N » → registre à filets pointillés
  dans une fiche papier, rang « No. 01 » mono, liens « profile » souligné brique et « Red flag
  report » pointillé avec flèches lucide. Pastille de gravité : teintes de niveau conservées, angles
  nets, chiffres mono (identique au FR).
- Méthodologie : note de bas de carte, cadre pointillé sur papier.
- « Other red flag themes » : vignettes « Sheet NN » sans emoji, survol brique ; lien « All red-flag
  reports » en mono brique (fin de l'icône `AlertTriangle` en ligne).
- Non touché : textes `EN_THEMES` (le champ `emoji` reste dans les données, non rendu), JSON-LD,
  légende de convention, liens.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright `/en/red-flags/themes/buyers-remorse` à 1440 et 390 px.
`npm run build` non lancé.

**Prochaines surfaces candidates**
1. Fiches red-flag par ville (`/red-flags/<ville>` FR + EN) — à inspecter.
2. Section commentaires (`CommentSection`) — erreur en `red-50`, cartes arrondies : à inspecter.
3. Hero home — pastille « ✨ On en parle » et puces de villes arrondies : fiche/plaque.

## 2026-10-21 ~16:00 UTC — fiches red-flag par ville `app/red-flags/[slug]/page.tsx` (540 pages FR)

**Surface** : la fiche « Red Flags de [ville] », gabarit unique des 540 villes, dans la continuité du
hub et des feuilles thème.

**Changé**
- En-tête : fin de l'`AmbientBackground`, du badge arrondi rouge `AlertTriangle` et du nom de ville
  en `gradient-text-anim` italique → papier `.topo-bg` voilé, lien retour mono brique + repère
  « Fiche ville · Données 2026 », **nom de ville sur `.plaque`** (nom de lieu, usage prévu).
- Indice de vigilance : fin du `glass` → cartouche à double filet, sur-titre mono brique ; la bande
  des 9 carrés de niveau devient une `<ol>` légendée (N° 01-09 + libellé `sr-only`).
- Drapeaux : fin des 9 cartes teintées `backdrop-blur` → planche à filets `gap-px` dans une fiche,
  symboles lucide hachurés brique (même trame que R1-R6/C1-C6), repère mono, pastille de niveau
  angles nets ; la 9ᵉ case prend les deux colonnes (plus de trou). Sources sous filet pointillé.
- **Les teintes rouge→émeraude encodent le niveau de risque et sont gardées**, passées en 700 sur
  100 (`chip`) pour tenir l'AA en 10-11 px ; verdict de vigilance en 700.
- Encart canicule : fin du `red-50` et de l'emoji 🥵 → encart à filet brique gauche + flèche.
- Méthode en note pointillée, profils proches en vignettes (département mono brique), renvois de bas
  de page en liens soulignés brique au lieu de pilules.
- Correctif au passage : SWC avalait l'espace avant « figure parmi » et avant les « — » des
  `<strong>` de la méthode (« Maronifigure », « uniquement— ») ; espaces explicites `{" "}`.
- Non touché : calcul des drapeaux, copie, JSON-LD, métadonnées.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + Playwright (headless_shell 1194) `/red-flags/saint-laurent-du-maroni` à 1440 et
390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Jumelle EN des fiches ville (`app/[locale]/cities/[slug]/red-flags` ou équivalent) — à localiser et aligner.
2. Section commentaires (`CommentSection`) — erreur en `red-50`, cartes arrondies : à inspecter.
3. Hero home — pastille « ✨ On en parle » et puces de villes arrondies : fiche/plaque.

## 2026-10-21 ~23:00 UTC — jumelle EN des fiches red-flag par ville `app/[locale]/red-flags/[slug]/page.tsx` (540 pages EN)

**Surface** : « Red flags for [city] » sur bestcitiesinfrance.com, aligné sur le gabarit FR livré à 16:00.

**Changé**
- En-tête : fin du fil d'Ariane gris et du badge arrondi rouge `AlertTriangle` → papier `.topo-bg`
  voilé, lien retour mono brique + « City report · 2026 data », **nom de ville sur `.plaque`**.
- Indice de vigilance : cartouche à double filet, sur-titre mono brique, bande des 9 niveaux en
  `<ol>` légendée (01-09 + libellé `sr-only`).
- Drapeaux : fin des cartes `rounded-2xl` teintées → planche à filets `gap-px`, symboles lucide
  hachurés brique, repère mono, pastille de niveau angles nets ; 9ᵉ case sur deux colonnes.
- Teintes de niveau conservées (elles encodent le risque), passées en 700 sur 100 comme le FR —
  verdict de vigilance compris (était en 600, sous l'AA).
- Méthode en note pointillée, profils proches en vignettes (département mono brique), renvois en
  liens soulignés brique au lieu des pilules `rounded-xl`.
- Non touché : calcul des drapeaux, copie, JSON-LD, métadonnées.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur.
Captures `next dev` + playwright-core (headless_shell 1194, installé dans le scratchpad — playwright
n'est pas dans `node_modules`) `/en/red-flags/saint-laurent-du-maroni` à 1440 et 390 px,
`scrollWidth` = viewport. `npm run build` non lancé. ⚠️ Arrêter `next dev` par `pkill -f`/`pgrep -f`
sur un motif présent dans la commande elle-même tue le shell (exit 144) : viser le PID du port.

**Prochaines surfaces candidates**
1. Section commentaires (`CommentSection`) — erreur en `red-50`, cartes arrondies : à inspecter.
2. Hero home — pastille « ✨ On en parle » et puces de villes arrondies : fiche/plaque.
3. `FeedbackWidget` (sur toutes les sous-pages ville) — à inspecter.

## 2026-10-22 ~03:00 UTC — section commentaires `components/CommentSection.tsx` (+ `ContributorBadge`)

**Surface** : le bloc « Discussions » partagé — fiches ville (FR/EN), guides, classements, comparateur,
red flags, contact. Un composant, des milliers de pages.

**Changé**
- En-tête : fin du sur-titre emoji « 💬 Communauté » → mono brique « Communauté · registre », titre sur
  filet encre, compteur en mono.
- Formulaire : fin du `glass` arrondi → cartouche à double filet (même trame que l'indice de vigilance),
  repère « Nouvelle entrée », champs papier angles nets, pied sous filet pointillé.
- Notes d'état : erreur `red-50`/`red-700` → filet brique gauche sur papier ; succès et abonnement
  `emerald` → filet navy (le vert est réservé aux paliers) ; encart abonnement sans dégradé ni 📬.
- Étoiles de note utilisateur : `amber` (palier) → brique ; `aria-pressed` + libellé « N sur 5 ».
- Liste : cartes arrondies → registre `<ol>` à filets, entrées numérotées « N° 02 », initiale dans un
  repère carré navy au lieu des avatars aux 6 teintes de score ; état vide sans emoji 🙊.
- `ContributorBadge` (aussi utilisé par `QASection`) : bandeau émeraude à confettis multicolores →
  tampon « Reçu » encre navy ; **devient bilingue** (`locale`), il affichait du français sur l'EN ;
  `prefers-reduced-motion` respecté ; l'effet `setState` (erreur lint préexistante) remplacé par un
  ajustement d'état au rendu.
- Non touché : logique d'envoi, API, honeypot, copie.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3
fichiers : 0 erreur (1 de moins). Captures `next dev` + playwright-core `/guides/10-choses-a-faire-a-lyon-2026`
à 1440 et 390 px (API commentaires simulée par `page.route`), `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `QASection` (questions par ville) — cartes arrondies, erreur `red-50`, avatars aux teintes de score : même traitement.
2. Hero home — pastille « ✨ On en parle » et puces de villes arrondies : fiche/plaque.
3. `FeedbackWidget` (sur toutes les sous-pages ville) — à inspecter.

## 2026-10-22 ~16:00 UTC — Navbar `components/Navbar.tsx` (toutes les pages, FR + EN) — passage « Couleurs »

**Surface** : barre du haut, méga-menu desktop, barre du bas téléphone et tiroir mobile. Première passe
de la routine sous l'identité « Couleurs » (727f5ab / d0121c3) : les entrées précédentes de ce journal
(brique, plaque, registre) décrivent l'identité abandonnée.

**Changé**
- Barre du haut : fin du blanc translucide → lavis indigo → rose → cyan sous le flou (`.nav-couleurs`,
  `.nav-couleurs-scrolled`), filet vif de 3 px en tête (`.nav-rule`), ombre indigo.
- Marque : « Idéale » / « CitiesInFrance » en `.gradient-text`.
- Liens : actif sur pastille blanche + soulignement dégradé indigo → rose ; survol teinté.
- City Match : fin de la `.plaque` → bouton pilule dégradé (`.btn-couleurs`, blanc sur #4338CA → #DB2777).
- Méga-menu : chaque colonne sur sa bande (indigo, rose, ciel, aqua) avec pastille lettrée de couleur ;
  bandeau d'appel en `--band-bold` (texte blanc) avec bouton blanc.
- Barre du bas : même lavis, icône active dans une pastille blanche, bouton Menu dégradé.
- Tiroir : dégradé lilas en tête + filet vif, puces arrondies, CTA dégradé.
- `.nav-rule` ne pose pas de `position` (elle aurait écrasé `sticky`/`fixed`, couche non-utilitaire).
- Non touché : liens, logique, copie.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 1 erreur
préexistante (`set-state-in-effect`, ligne « Close mega-menu on route change »), aucune ajoutée. Captures
`next dev` + playwright-core (scratchpad) `/villes/lyon` à 1440 (+ méga-menu) et 390 px (+ tiroir),
`scrollWidth` = viewport. `npm run build` non lancé. Astuce : fermer le bandeau cookies (« Non merci »)
avant de cliquer le Menu mobile, il intercepte le clic.

**Prochaines surfaces candidates**
1. `CityProfile.tsx` — fiche ville : découper les blocs en bandes distinctes (forte audience).
2. Bandeau cookies (`CookieBanner`) — encore en « petite note » plaque/serif de l'ancienne identité.
3. Cartes héritées `RankingPreview` / `ProfileQuickAccess` / `GuidesTeaser` (feuille / plaque).

## 2026-10-24 ~11:00 UTC — fiche ville `app/villes/[slug]/CityProfile.tsx` (540 FR + 540 EN) — bandes « Couleurs »

**Surface** : la fiche ville, page la plus visitée. Avant : un seul grand bloc canvas sous le hero, puis
discussions / FAQ / actu / guides tous sur blanc avec filets gris.

**Changé**
- Barre d'onglets collante : blanc translucide + ombre indigo ; onglet actif sur pastille `--band-indigo`
  soulignée rose, survol lilas.
- Zone de contenu (panneaux) : `band band-indigo`.
- « Données & analyse » : sa propre bande ciel (`band-sky`), pleine largeur dans la grille.
- « Explorer [ville] en détail » : bande rose (`band-pink`), titre passé en `font-display` ; colle au bloc
  suivant (`-mb-10`) seulement une fois hydraté sur l'onglet vue d'ensemble — sans JS tous les panneaux
  sont visibles et la marge négative aurait recouvert le suivant.
- Discussions : `band-aqua` ; FAQ : `band-lilac`, accordéons en cartes blanches à ombre indigo, filet
  indigo à gauche quand ouvert, survol indigo pâle, titre `font-display`.
- Barre « Comparer avec » : `band-white`, puces indigo pâle → pleines au survol.
- `CityNewsSection` (`band-indigo`) et `CityGuidesList` (`band-sky`) : fin du blanc forcé (seules ces deux
  pages ville les utilisent).
- Séquence : aurore → indigo → ciel → rose → aqua → lilas → blanc → indigo → ciel ; jamais deux voisines
  identiques. Non touché : données, logique, copie.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3
fichiers : 1 erreur préexistante (`set-state-in-effect`, l. ~97), aucune ajoutée. Captures dev server +
playwright `/villes/lyon` à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.
Astuce : ne pas tuer le serveur avec `pkill -f` sur un motif contenu dans la commande elle-même (tue le shell).

**Prochaines surfaces candidates**
1. Cartes internes de la fiche (`Card` « card-sheen », cartes de sous-pages) : en-têtes `.grad-head-*` ?
2. Bandeau cookies `components/CookieConsent.tsx` — encore en « petite note » plaque/topo/filets.
3. Cartes héritées `RankingPreview` / `ProfileQuickAccess` / `GuidesTeaser` (feuille / plaque).

## 2026-10-25 ~11:00 UTC — bandeau cookies `components/CookieConsent.tsx` (toutes les pages, FR + EN) — « Couleurs »

**Surface** : le bandeau de consentement, première chose vue par chaque nouveau visiteur. Avant : « bout de
carte » de l'identité rejetée (papier, double filet encre, bande `.topo-bg`, pointillés, `.plaque`, mono
« N° 01 », légère rotation).

**Changé**
- Carte blanche arrondie (2xl), anneau indigo pâle, ombre indigo.
- En-tête en `--band-bold` (indigo → violet → rose, texte blanc) : sur-titre, titre `font-display`,
  médaillon blanc 🍪, bouton fermer blanc.
- « Ça me va » en `.btn-couleurs` pilule ; « Non merci » en pilule indigo pâle (`--accent-soft`, texte
  `--accent-hover`) : refus toujours aussi visible que l'acceptation.
- Pastille aqua « GA4 · consentement » (#0E7490 sur `--band-aqua`), lien détail indigo souligné rose.
- Animation d'entrée sans rotation (translate + scale), `prefers-reduced-motion` respecté.
- Retirés : `.topo-bg`, `.plaque`, pointillés, mention « N° 01 » (décor). Copie, logique, gtag inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur.
Captures `next dev` + playwright `/villes/lyon` 1440 et 390 px, `scrollWidth` = viewport. `npm run build`
non lancé. ⚠️ Environnement : `npm ci` n'installe que `@next/swc-linux-x64-musl` (inutilisable) →
`npm i --no-save @next/swc-linux-x64-gnu@16.2.9` avant `next dev`. `/a-propos` plante en dev
(route `[locale]`), prendre `/villes/lyon`. Et toujours pas de `pkill -f` (il a encore tué le shell).

**Prochaines surfaces candidates**
1. Cartes héritées `RankingPreview` / `ProfileQuickAccess` / `GuidesTeaser` (feuille / plaque).
2. Cartes internes de la fiche ville (`Card` « card-sheen ») : en-têtes `.grad-head-*` ?
3. Gabarits de sous-pages ville (ex. `climat`) : découper le gros bloc en bandes.

## 2026-10-25 ~16:00 UTC — cartes héritées de l'accueil : `ProfileQuickAccess`, `RankingPreview`, `GuidesTeaser` (FR + EN)

**Surface** : les trois blocs « feuille / plaque » de la page d'accueil (FR `/` et EN `/`).

**Changé**
- `ProfileQuickAccess` (le plus daté) : cartes blanches arrondies (2xl), anneau indigo pâle, ombre indigo,
  survol levé à ombre rose ; tuile d'icône en dégradé `.grad-head-N` (rotation par index, icône blanche) au
  lieu de la `.plaque` ; compteur « 01 / 07 » en pastille indigo ; N°1 en libellé rose + ville en pilule
  indigo (fin de la `plaque-small`). Carte « Cadre de vie — méga-index » : fin du `.topo-bg` papier,
  passée en tuile vive `grad-head-5` (texte blanc), la seule de la grille. Libellé « légendes » → « profils ».
- `RankingPreview` : sur-titre « Classements 2026 · 19 feuilles » → « 2026 · 19 classements » ; filets
  pointillés → pleins ; commentaires « Carte & plaque » réécrits.
- `GuidesTeaser` : pointillés → filet plein. Les trois en-têtes de section perdent le filet gris de tête
  (`border-t pt-6`, vestige de feuille de carte).
- Non touché : liens, données, copie éditoriale.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur sur les
3 fichiers. Captures `next dev` + playwright `/` à 1440 et 390 px, `scrollWidth` = viewport. Contrastes :
rose #DB2777 sur blanc 4,6:1, indigo #4338CA sur `--band-indigo` 6,5:1. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Cartes internes de la fiche ville (`Card` « card-sheen ») : en-têtes `.grad-head-*` ?
2. Gabarits de sous-pages ville (ex. `climat`) : découper le gros bloc en bandes.
3. Hub `/classements` : cartes de classement, vestiges plaque / pointillés (`grep -rn "border-dashed\|plaque\|topo-bg" app components`).

## 2026-10-25 ~23:00 UTC — hub `/classements` (FR) + `/rankings` (EN) + `ClassementsJumpNav` — « Couleurs »

**Surface** : l'index des 19 classements, un des hubs les plus visités. Avant : 19 sections posées sur le fond
de page sans bande, tuiles d'icône `.plaque`, filet gris de « feuille », sur-titre « 19 feuilles » ; EN en
cartes à plaque numérotée.

**Changé**
- FR : hero en `.bg-aurora` + pastille « Édition 2026 · 19 classements » ; chaque catégorie devient une
  bande pleine largeur en rotation `band-indigo → pink → sky → aqua → lilac` (jamais deux voisines
  identiques), tuile d'icône dégradée `.grad-head-N` (rotation par index), libellé « Classement NN / 19 » en
  pastille blanche, « N°1 ville » en pilule rose, « Classement complet » en pilule `.btn-couleurs`
  (desktop et mobile). Filet de feuille retiré.
- Barre de raccourcis sticky : verre teinté `nav-couleurs-scrolled`, chip active en `.btn-couleurs`,
  chips blanches. ⚠️ Fond et box-shadow neutralisés **en style inline** : la règle `:where(main > section)`
  est hors `@layer`, donc elle bat les utilitaires Tailwind (`bg-transparent`, `shadow-none`) malgré sa
  spécificité nulle — sans ça la section sticky peignait une bande ciel pleine largeur par-dessus le contenu.
- EN : hero aurora, grille sur `band-indigo`, cartes blanches à ombre indigo (survol rose), numéro en tuile
  `.grad-head-N` au lieu de la plaque. Copie et données inchangées.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur sur les
3 fichiers. Captures `next dev` + playwright `/classements` 1440 et 390 px, `scrollWidth` = viewport.
EN non capturé (route `[locale]` en dev). L'avertissement d'hydratation vu en dev vient du script de capture
qui force l'opacité des `ScrollReveal`, pas du code. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages de détail `app/classements/[slug]` + `app/[locale]/rankings/[slug]` (plaques encore présentes).
2. Hubs Red Flags `app/red-flags/page.tsx` + `[locale]/red-flags` (plaque / topo-bg).
3. Cartes internes de la fiche ville (`Card` « card-sheen ») / gabarits de sous-pages ville en bandes.

## 2026-10-25 ~23:00 UTC (run suivant) — pages de détail `/classements/[slug]` (FR) + `/rankings/[slug]` (EN)

**Surface** : les 19 pages de classement × 2 locales (gabarit unique). Avant : hero sans fond propre avec
plaque émaillée « N°02 », tout le corps (podium, tableau, barre latérale) posé sur le fond de page,
tableau gris, CTA en carte pâle, commentaires et feedback sans bande.

**Changé**
- FR : hero `.bg-aurora`, tuile numérotée dégradée `.grad-head-N` (rotation par n° de classement, même
  logique que le hub) au lieu de la plaque, pastille blanche « Classement NN / 19 · Édition 2026 ». Corps
  dans une bande `band-indigo` ; titres Top 3 / Classement complet précédés d'une pastille rose / indigo ;
  tableau en carte blanche à ombre indigo, ligne d'en-tête en dégradé `grad-head-0` (libellés blancs), rangs
  1-3 en pastille indigo, lignes du top 3 légèrement teintées, lignes repliées (`RankingTableTail`) en blanc.
  CTA quiz devenu le seul bloc `band-bold` de la page (bouton pilule blanc). Commentaires en `band-pink`,
  feedback en `band-white`. Couleurs de score inchangées.
- EN : hero aurora pleine largeur + même tuile et pastille ; top 30 sur `band-indigo` en cartes blanches à
  ombre indigo (survol rose), rang en pilule indigo ; méthodologie sur `band-pink` en cartes blanches.
- Copie, données, liens : inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur sur les
3 fichiers. Captures `next dev` + playwright `/classements/famille` à 1440 et 390 px, `scrollWidth` =
viewport. EN non capturé (route `[locale]` en dev). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hubs Red Flags `app/red-flags/page.tsx` + `[locale]/red-flags` (plaque / topo-bg).
2. Cartes internes de la fiche ville (`Card` « card-sheen ») / gabarits de sous-pages ville en bandes (ex. `climat`).
3. `app/guides/[slug]` (gabarit guide : en-tête, sommaire, encadrés).

## 2026-10-26 ~03:00 UTC — hubs Red Flags `/red-flags` (FR) + `/red-flags` (EN) + `ContributionStats`

**Surface** : le hub Red Flags des deux locales et le composant partagé `ContributionStats` (aussi monté sur
les fiches `/red-flags/[slug]` des deux locales). Avant : hero `topo-bg` à voile papier, tout le corps sur le
fond de page dans un seul conteneur, symboles hachurés brique, plaque émaillée, filets pointillés, CTA en
cadre topo.

**Changé**
- Hero `.bg-aurora`, sur-titre en pastille blanche, chute du titre en `.gradient-text`.
- Une bande par section, jamais deux voisines identiques — FR : thèmes `band-indigo` → fiches `band-pink` →
  chiffres + catégories `band-sky` → communauté `band-aqua` → CTA `band-bold` (seul bloc vif, bouton pilule
  blanc) → « Pour aller plus loin » `band-lilac` → commentaires + feedback `band-white`. EN : fiches
  `band-pink` → chiffres + catégories `band-sky` → CTA `band-bold`.
- Cartes blanches à ombre indigo ; numéros en pilules ; chiffres clés à en-tête `.grad-head-N` ; icônes de
  catégorie en tuiles dégradées `.grad-head-N` (fin du `HATCH`) ; puces rondes roses ; « Toutes les villes »
  en `.btn-couleurs`.
- Fiches par ville : carte blanche sous la teinte de vigilance (couleurs de palier inchangées, réservées).
- `ContributionStats` : cartes blanches, compteurs sur fond `--band-indigo`, tuiles d'icône dégradées,
  bouton `.btn-couleurs`, filets pleins.
- Copie, données, liens : inchangés.

**Contrôles** : `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur sur les 3
fichiers. Captures `next dev` + playwright `/red-flags` 1440 et 390 px, `scrollWidth` = viewport. EN non
capturé (route `[locale]` en dev). Note outillage : tuer le serveur de dev avec un motif `-f` qui apparaît
dans la ligne de commande du shell tue le shell lui-même. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages thème `components/RedFlagThemePage.tsx` (43 en FR + la sélection EN) et fiches `/red-flags/[slug]`.
2. Cartes internes de la fiche ville (`Card` « card-sheen ») / gabarits de sous-pages ville en bandes (ex. `climat`).
3. `app/guides/[slug]` (gabarit guide : en-tête, sommaire, encadrés).

## 2026-10-26 ~11:00 UTC — pages thème Red Flags `RedFlagThemePage` (FR ×44) + `/red-flags/themes/[slug]` (EN)

**Surface** : le gabarit des pages thème Red Flags. FR : `components/RedFlagThemePage.tsx` (44 pages
`/red-flags/villes-*`). EN : `app/[locale]/red-flags/themes/[slug]/page.tsx`. Avant : en-tête en bande
rose unie (FR) ou papier topo voilé (EN), tout le corps dans un seul conteneur sur le fond de page, registre
à filets pointillés, encarts en cadre pointillé, numéros « Sheet NN » côté EN.

**Changé**
- Hero `.bg-aurora` ; lien retour et numéro « N° NN / 44 » en pastilles blanches.
- Bandes : réalité + classement `band-indigo` → méthodologie `band-sky` → autres thèmes `band-lilac` →
  commentaires `band-white` (FR). Pas de `band-bold` (aucun appel à l'action sur ce gabarit).
- « Ce que disent les chiffres » et « Méthodologie » en cartes blanches à en-tête dégradé (`grad-head-5`,
  `grad-head-0` : extrémités à ≥ 4,5:1 sur le blanc ; `grad-head-1/2` écartés pour contraste).
- Classement : une carte blanche à ombre indigo par ville, rang en pilule (indigo plein top 3, lavande
  ensuite), badge de gravité en pilule (couleurs de gravité inchangées). Fin des `divide-dashed`.
- Vignettes « autres thèmes » : cartes blanches, numéro en pilule rose. EN : « Sheet NN » → « No. NN »,
  lien « All red-flag reports » en `.btn-couleurs`, soulignement pointillé remplacé.
- h3 → h2 pour Méthodologie / Autres thèmes (sections de premier niveau). Copie et données inchangées.

**Contrôles** : `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur sur les 2
fichiers. Captures `next dev` + playwright `/red-flags/villes-sans-enfants` 1440 et 390 px, `scrollWidth` =
viewport. EN non capturé (route `[locale]` en dev). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Fiches ville `/red-flags/[slug]` (FR + EN `red-flags/[slug]`).
2. Cartes internes de la fiche ville (`Card` « card-sheen ») / gabarits de sous-pages ville en bandes (ex. `climat`).
3. `app/guides/[slug]` (gabarit guide : en-tête, sommaire, encadrés).

## 2026-10-26 ~16:00 UTC — fiches ville Red Flags `/red-flags/[slug]` (FR ×540) + EN `red-flags/[slug]`

**Surface** : les deux gabarits de fiche ville Red Flags (`app/red-flags/[slug]/page.tsx`,
`app/[locale]/red-flags/[slug]/page.tsx`). Avant : hero `topo-bg` voilé, nom de ville en `.plaque`, cartouche à
double filet, planche à filets `gap-px`, symboles hachurés (`HATCH`), méthode en cadre pointillé, vignettes
à filet pointillé, liens soulignés brique, tout sur le fond de page.

**Changé**
- Hero `.bg-aurora`, retour et sur-titre en pastilles blanches, nom de ville en `.gradient-text`.
- Bandes : vigilance `band-sky` → drapeaux `band-indigo` → (FR, si canicule) renvoi classement `band-pink`
  → méthode `band-aqua` → profils proches `band-lilac` → renvois + feedback `band-white`.
- Cartes blanches à ombre indigo partout ; icônes en tuiles `.grad-head-N` (fin du `HATCH`, constante et
  import `CSSProperties` supprimés) ; numéros en pilules ; badges de niveau en pilules (couleurs de niveau
  inchangées, réservées) ; pastilles de la bande de niveaux rondes ; méthode en carte à en-tête
  `grad-head-3` ; département en pilule rose ; renvois en pilules indigo.
- Copie, données, liens : inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur sur les
2 fichiers. Captures `next dev` + playwright `/red-flags/marseille` 1440 et 390 px, `scrollWidth` =
viewport. EN non capturé (route `[locale]` en dev). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Cartes internes de la fiche ville (`Card` « card-sheen ») / gabarits de sous-pages ville en bandes (ex. `climat`).
2. `app/guides/[slug]` (gabarit guide : en-tête, sommaire, encadrés).
3. Page agenda `/villes/[slug]/agenda` + `components/CityEvents.tsx`.

## 2026-10-26 ~23:00 UTC — gabarit guide `app/guides/[slug]` (FR ×1 354) + EN `app/[locale]/guides/[slug]` (×1 173)

**Surface** : les deux gabarits de guide. Avant : hero blanc avec aurore à 40 %, tout le corps (sommaire,
sections, tags, suggestions, CTA, sidebar) sur le fond de page, cartes à filet gris, CTA en encart indigo pâle,
newsletter et commentaires sans fond propre.

**Changé**
- Hero `.bg-aurora` pleine ; fil d'Ariane en pastille blanche ; emoji en tuile `grad-head-5` ; titre en
  `.gradient-text` ; chiffres clés en cartes blanches avec icône en tuile dégradée (rotation `grad-head-N`).
- Bandes : corps (sommaire + sections + sidebar) `band-indigo` → suite de lecture (tags, « Lire ensuite »,
  précédent/suivant, CTA) `band-sky` → newsletter `band-aqua` → commentaires `band-pink` (FR ; l'EN n'a ni
  newsletter ni commentaires).
- Sommaire et cartes de sidebar (« Villes mentionnées », « Comparer ces villes ») à en-tête dégradé ; numéros
  de sommaire en pilules lavande ; numéros de section en pilules `grad-head-0/5` alternées ; sections en cartes
  blanches à ombre indigo ; « Lire ensuite » en h2 `.gradient-text`, cartes blanches à emoji en tuile dégradée ;
  tags en pilules blanches ; CTA City Match en `band-bold` (le seul de la page), bouton blanc ; « Tous les
  guides » en pilule blanche. Score EN de la sidebar garde sa couleur de palier.
- Tags / suggestions / précédent-suivant / CTA sortis de la colonne `<article>` vers leur propre bande (la
  sidebar sticky ne longe plus que les sections). Copie, données, liens, JSON-LD : inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur sur les 2
fichiers. Captures `next dev` + playwright `/guides/10-choses-a-faire-a-lyon-2026` 1440 et 390 px,
`scrollWidth` = viewport. EN non capturé (route `[locale]` en dev). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Cartes internes de la fiche ville (`Card` « card-sheen ») / gabarits de sous-pages ville en bandes (ex. `climat`).
2. Page agenda `/villes/[slug]/agenda` + `components/CityEvents.tsx`.
3. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx` (encore à filet gris dans la sidebar).

## 2026-10-27 ~03:00 UTC — page agenda `/villes/[slug]/agenda` (FR ×540) + EN `/cities/[slug]/calendar` + `components/CityEvents.tsx`

**Surface** : les deux gabarits d'agenda ville et le bloc « À venir » partagé. Avant : hero blanc à filet,
tout le corps sur le fond de page, date d'événement en `.plaque` navy héritée, état vide en cadre pointillé,
badge Sport à filet, cartes à filet gris, et surtout des **pastilles de catégorie en ambre / émeraude /
violet**, couleurs réservées aux paliers de score.

**Changé**
- Hero `.bg-aurora`, icône en tuile `grad-head-5`, titre en `.gradient-text`.
- Bandes : « À venir » `band-sky` → « Au fil de l'année » `band-indigo` → méthode, renvois et discussion
  `band-white` (EN : le FeedbackWidget entre dans cette bande au lieu de flotter sur le fond de page).
- `CityEvents` : cartes blanches à ombre indigo, tuile de date dégradée en rotation (`grad-head-0/5/4`, fin
  de la plaque), état vide en carte blanche pleine (fin du pointillé), badge Sport en pilule rose, h2 en
  `.gradient-text`, `mb-12` retiré (la bande porte l'espacement).
- Mois en pilule dégradée en rotation ; catégories en pilules indigo / rose / aqua / ciel (fin de
  l'ambre, de l'émeraude et du violet) ; « Retour à la fiche » en pilule indigo. Copie, données, JSON-LD,
  ancres `#<id>` : inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3
fichiers : 3 erreurs `no-unescaped-entities` préexistantes (identiques avant le changement), 0 ajoutée.
Captures `next dev` + playwright `/villes/orleans/agenda` 1440 et 390 px, `scrollWidth` = viewport. EN non
capturé (route `[locale]` en dev). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Cartes internes de la fiche ville (`Card` « card-sheen ») / gabarits de sous-pages ville en bandes (ex. `climat`).
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. `components/ReportCTA.tsx` (carte à filet gauche, utilisée partout) et `DiscussionCTA` / `FeedbackWidget`.

## 2026-10-27 ~11:00 UTC — blocs de fin de sous-page : `DiscussionCTA`, `ReportCTA`, `FeedbackWidget`

**Surface** : les trois composants partagés qui ferment toutes les sous-pages ville (via `DiscussionCTA`),
les hubs (FeedbackWidget) et l'agenda / Red Flags / pages politiques (ReportCTA) — 112 fichiers les rendent.
Avant : cartes à filet gris sur fond de page, encart ReportCTA à filet gauche « Carte & plaque » (commentaire
d'en-tête inclus), boutons à bordure grise, 👎 actif en rouge `--danger` (couleur de palier détournée).

**Changé**
- Les trois en cartes blanches à ombre indigo (même ombre que `CityEvents`), sans filet.
- `DiscussionCTA` : tuile d'icône `grad-head-0`, chevron dans une pastille lavande qui vire à l'indigo au survol,
  léger soulèvement au survol.
- `ReportCTA` (variante carte) : tuile `grad-head-1` (mégaphone) devant titre + texte ; bouton principal en
  pilule dégradée `grad-head-0`, secondaires en pilules lavande (`--band-indigo`, texte #3730A3) ; la variante
  `inline` hérite des mêmes boutons. Commentaire d'identité mis à jour.
- `FeedbackWidget` : question et boutons sur une ligne en desktop (retour à la ligne sur mobile), « Utile » en
  pilule lavande → `grad-head-0` actif, « À améliorer » en pilule rose → `grad-head-1` actif (fin du rouge),
  « Envoyer » en pilule dégradée, textarea à anneau indigo. Logique, honeypot, copie : inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` 0 erreur sur les 3
fichiers. Captures `next dev` + playwright `/villes/orleans/climat` 1440 et 390 px, `scrollWidth` = viewport.
EN non capturé (mêmes composants, prop `locale`). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Gabarit de sous-page ville `climat` : les renvois de pied (« Profil complet », « Classement soleil ») sont
   encore des pastilles grises à filet, et les cartes « Villes au climat comparable » sont ternes.
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Cartes internes de la fiche ville (`Card` « card-sheen »).

## 2026-10-27 ~16:10 UTC — sous-page climat `/villes/[slug]/climat` (FR) + EN `/cities/[slug]/climate`

**Surface** : le gabarit climat. Avant : onze `<section>` à `pb-8` seul en rotation automatique (bandes collées
au contenu), cartes `glass` à filet, « Idéal / À éviter » en émeraude / orange, red flags en rouge / orange,
écarts à la moyenne en vert / orange (couleurs réservées aux paliers), villes comparables et renvois en pastilles
grises à filet. EN : cartes à filet sur fond de page, hero blanc.

**Changé**
- Hero `.bg-aurora` (FR et EN).
- FR en 4 bandes explicites : repères + diagramme + Idéal/À éviter en `band-indigo` ; red flags + rang soleil en
  `band-sky` ; villes comparables en `band-pink` (h2 `.gradient-text`, cartes blanches à ombre rose) ; renvois +
  DiscussionCTA en `band-white`.
- Cartes blanches à ombre indigo ; Idéal / À éviter à liseré haut indigo / rose ; red flags à tuile d'icône
  `grad-head-1` / `grad-head-2` ; écarts « vs moyenne FR » en indigo / rose ; renvois en pilules lavande.
- EN : stats + diagramme en `band-indigo`, « What it feels like » en `band-sky` (h2 dégradé, bouton `grad-head-0`,
  renvois en pilules), FeedbackWidget en `band-white`. La note nature garde sa couleur de palier. Copie, données,
  JSON-LD, liens : inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers :
1 erreur `no-unescaped-entities` préexistante côté EN, 0 ajoutée. Captures `next dev` + playwright
`/villes/nice/climat` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (route `[locale]` en dev).
`npm run build` non lancé.

**Prochaines surfaces candidates**
1. Autres sous-pages ville au même schéma `glass` + sections `pb-8` (`quartiers`, `transports`, `ecoles`).
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Cartes internes de la fiche ville (`Card` « card-sheen »).

## 2026-10-27 ~23:00 UTC — sous-page quartiers `/villes/[slug]/quartiers` (FR) + EN `/cities/[slug]/neighbourhoods`

**Surface** : le gabarit quartiers (540 villes × 2 locales). Avant : hero sur fond de page, fiches `Card` à filet,
puces de type en vert / violet / orange / ambre (couleurs de palier détournées), meilleure valeur du tableau en
émeraude, renvois en pastilles grises, encart « Passer Pro — 9,90 €/mois » (offre inexistante). EN : hero blanc
à filet, et **bug** : le JSX `<CityPhotoBand>` était collé à l'intérieur d'une chaîne gabarit, donc la page EN
affichait « {photo && ( <CityPhotoBand … /> )} » en texte brut dans le chapeau, sans photo.

**Changé**
- Hero `.bg-aurora` (FR et EN) ; EN : photo remise hors de la chaîne, sous le chapeau.
- Fiches quartier en `band-indigo`, cartes blanches à ombre indigo, tuile de score lavande, tags en pastilles
  ciel, lien Google Maps en pilule lavande, puces de type dans les familles indigo / bleu / cyan / rose / fuchsia.
- FR : tableau comparatif en `band-sky`, carte blanche à en-tête `grad-head-2`, meilleure note et loyer le plus bas
  marqués par une pastille lavande cerclée d'indigo (la couleur de palier du chiffre est conservée).
- FR : encart Pro supprimé (CLAUDE.md : retirer les teasers Premium) ; renvois en pilules + DiscussionCTA en
  `band-white`. EN : méthodologie à en-tête dégradé + DiscussionCTA en `band-white`.
- Données, copie, JSON-LD, liens : inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers :
0 problème (2 avertissements `Card` inutilisé en moins). Captures `next dev` + playwright `/villes/lyon/quartiers`
1440 et 390 px, `scrollWidth` = viewport. EN non capturé (route `[locale]` en dev). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Autres sous-pages ville au schéma `Card`/`glass` + sections `pb-8` (`transports`, `ecoles`, `logement`).
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Cartes internes de la fiche ville (`Card` « card-sheen »).

## 2026-10-28 ~03:00 UTC — sous-page transports `/villes/[slug]/transports` (FR) + EN `/cities/[slug]/transport`

**Surface** : le gabarit transports (540 villes × 2 locales). Avant : hero sur fond de page, cartes `glass`, réseaux
« présents » en vert émeraude et écart à la moyenne en vert / orange (couleurs de palier détournées), badge
« Estimation » ambre, 6 cartes réseaux dans une grille à 5 colonnes (Vélo orphelin sur une 2e ligne), renvois en
pastilles grises à filet. EN : un seul bloc blanc.

**Changé**
- Hero `.bg-aurora` (FR et EN ; EN : nom de ville en `.gradient-text`).
- FR en 4 bandes : repères + réseaux en `band-indigo` (cartes blanches à ombre indigo, réseau présent cerclé
  d'indigo avec pastille lavande, absent en carte translucide, grille `sm:3 / lg:6` sans orphelin) ; trajet
  domicile-travail en `band-sky` (badge « Estimation » rose) ; villes comparables en `band-pink` (h2 dégradé,
  cartes blanches à ombre rose) ; renvois en pilules lavande + DiscussionCTA en `band-white`.
- Écart « vs moyenne FR » en indigo / rose.
- EN : « What the score includes » en carte blanche sur `band-indigo`, « Getting around » en `band-sky` (h2 dégradé,
  bouton `grad-head-0`, renvois en pilules), FeedbackWidget en `band-white`. Copie, données, JSON-LD, liens inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers :
1 erreur `no-unescaped-entities` préexistante côté EN (`{c.name}'s`), 0 ajoutée. Captures `next dev` + playwright
`/villes/lyon/transports` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-pages `ecoles` et `logement` (même schéma `glass` + sections `pb-8`).
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Cartes internes de la fiche ville (`Card` « card-sheen »).

## 2026-10-28 ~11:00 UTC — sous-page écoles `/villes/[slug]/ecoles` (FR) + EN `/cities/[slug]/schools`

**Surface** : le gabarit écoles (540 villes × 2 locales). Avant : hero sur fond de page, cartes `glass`, écart à la
moyenne en vert / orange (couleurs de palier détournées), fiches établissements en bloc séparé, renvois en pastilles
grises à filet. EN : un seul bloc blanc.

**Changé**
- Hero `.bg-aurora` (FR et EN ; EN : nom de ville en `.gradient-text`).
- FR en 3 bandes : repères + « Établissements recensés » (nouveau h2) en `band-indigo`, cartes blanches à ombre
  indigo, sur-titres en indigo foncé ; villes comparables en `band-pink` (h2 dégradé, cartes à ombre rose) ;
  renvois en pilules lavande + MapsQuickSearch + DiscussionCTA en `band-white`.
- Écart « vs moyenne FR » en indigo / rose.
- EN : « How French schools work » en carte blanche sur `band-indigo`, « What the score reflects » en `band-sky`
  (h2 dégradé, bouton `grad-head-0`, renvois en pilules), Maps + FeedbackWidget en `band-white`. Copie, données,
  JSON-LD, liens inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers :
0 problème. Captures `next dev` + playwright `/villes/lyon/ecoles` 1440 et 390 px, `scrollWidth` = viewport.
EN non capturé. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page `logement` (même schéma `glass` + sections `pb-8`), puis `emploi` / `sante`.
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Cartes internes de la fiche ville (`Card` « card-sheen »).

## 2026-10-28 ~16:00 UTC — sous-page logement `/villes/[slug]/logement` (FR) + EN `/cities/[slug]/housing`

**Surface** : le gabarit logement (540 villes × 2 locales) + le composant partagé `PropertyPriceTable`. Avant : hero
blanc à filet, un seul conteneur de cartes à filet gris sur fond de page, icône d'alerte ambre (couleur de palier),
renvois en cartes grises.

**Changé**
- Hero `.bg-aurora`, icône dans une tuile `grad-head-0` (FR et EN).
- 4 bandes : marché locatif + prix DVF en `band-indigo` (cartes blanches à ombre indigo, `PropertyPriceTable` aligné) ;
  louer/acheter + loyers par quartier en `band-sky` (h2 dégradés, liens en pilules ; bande omise si aucun des deux
  blocs) ; conseils en `band-pink` (carte à ombre rose) ; « Aller plus loin » en tuiles lavande + DiscussionCTA /
  FeedbackWidget en `band-white`. EN : bouton retour en `grad-head-0`.
- Alerte « données non individualisées » en rose au lieu de l'ambre. Couleurs de palier de la tension et du score
  coût conservées (elles encodent une note). Copie, données, JSON-LD, liens inchangés.

**Contrôles** : `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3 fichiers : 0 erreur
(1 avertissement préexistant `TENSION_LABEL` inutilisé). Captures `next dev` + playwright `/villes/lyon/logement`
1440 et 390 px, `scrollWidth` = viewport. EN non capturé. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-pages `emploi` / `sante` (même schéma).
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Sous-page `louer-ou-acheter` (liée depuis logement).

## 2026-10-28 ~23:00 UTC — sous-page emploi `/villes/[slug]/emploi` (FR) + EN `/cities/[slug]/employment`

**Surface** : le gabarit emploi (540 villes × 2 locales). Avant : un seul bloc sur fond de page, carte composite à
filet gauche coloré, méthodologie et renvois en `Card` grises, lien classement en texte. EN : trois blocs blancs à filet.

**Changé**
- Hero `.bg-aurora`, emoji 💼 dans une tuile `grad-head-0` (FR) ; EN : nom de ville en `.gradient-text`.
- FR en 3 bandes : score composite (carte blanche à ombre indigo, plus de filet gauche) + quatre dimensions en
  `band-indigo` ; méthodologie en `band-sky` (h2 dégradé, carte à ombre cyan) ; renvois en tuiles lavande, lien
  classement national en pilule, DiscussionCTA en `band-white`.
- Les fonds/couleurs de niveau des `JobBlock` (vert/ambre/orange/rouge) sont conservés : ils encodent un niveau.
- EN : dimensions en cartes blanches sur `band-indigo`, « How to read this » en `band-sky` (h2 dégradé, bouton
  `grad-head-0`, bouton secondaire en pilule blanche), FeedbackWidget en `band-white`. Copie, données, JSON-LD, liens inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers :
0 problème. Captures `next dev` + playwright `/villes/lyon/emploi` 1440 et 390 px, `scrollWidth` = viewport.
EN non capturé (404 en dev, la réécriture EN n'existe que dans le Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page `sante` (même schéma), puis `teletravail`.
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Sous-page `louer-ou-acheter`.

## 2026-10-29 ~03:00 UTC — sous-page santé `/villes/[slug]/sante` (FR) + EN `/cities/[slug]/healthcare`

**Surface** : le gabarit accès aux soins (540 villes × 2 locales). Avant : un seul bloc sur fond de page, carte
composite à filet gauche coloré dérivé par `replace()` de la classe de fond, méthodologie et renvois en `Card` grises,
lien classement en texte, Maps + DiscussionCTA dans une section nue. EN : trois blocs blancs à filet.

**Changé** (même schéma que emploi, 28/10 23:00)
- Hero `.bg-aurora`, emoji 🩺 dans une tuile `grad-head-0` (FR) ; EN : nom de ville en `.gradient-text`.
- FR en 3 bandes : composite (carte blanche à ombre indigo, fin du filet gauche) + quatre dimensions en `band-indigo` ;
  méthodologie en `band-sky` (h2 dégradé, carte à ombre cyan) ; renvois en tuiles lavande, classement national en
  pilule, Maps + DiscussionCTA en `band-white`. Import `Card` retiré.
- Fonds de niveau des `HealthBlock` conservés (ils encodent un niveau).
- EN : dimensions en cartes blanches sur `band-indigo`, « What this covers » en `band-sky` (h2 dégradé, bouton
  `grad-head-0`, bouton secondaire en pilule blanche), Maps + FeedbackWidget en `band-white`. Copie, données, JSON-LD,
  liens inchangés.

**Contrôles** : `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème.
Captures `next dev` + playwright `/villes/lyon/sante` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé
(réécriture EN Worker uniquement). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page `teletravail` (même schéma), puis `air` / `bruit`.
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Sous-page `louer-ou-acheter`.

## 2026-10-29 ~16:00 UTC — sous-page télétravail `/villes/[slug]/teletravail` (FR) + EN `/cities/[slug]/remote-work`

**Surface** : le gabarit télétravail (593 villes × 2 locales). Le run de 11:00 n'a laissé ni commit ni journal.
Avant : hero blanc à filet, puis un seul bloc de `Card` grises (verdict, signaux, coworking, budget), renvois en `Badge` gris.

**Changé**
- Hero `.bg-aurora`, emoji 💻 en tuile `grad-head-0` (FR) ; EN : nom de ville en `.gradient-text`.
- Verdict + six signaux en `band-indigo` (cartes blanches à ombre indigo, jauge dégradé indigo → rose sur piste lavande ;
  les chiffres gardent `scoreColor`). Coworking + budget en `band-sky` (h2 dégradé, total dans un encart ciel).
  Renvois en `band-pink` : « Fiche complète » en `grad-head-0`, le reste en pilules blanches. DiscussionCTA / FeedbackWidget en `band-white`.
- Pastille de densité coworking (vert → orange) conservée : elle encode un niveau. Import `Card` retiré. Copie, données, JSON-LD, liens inchangés.

**Contrôles** : `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème.
Captures `next dev` + playwright `/villes/lyon/teletravail` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-pages `air` / `bruit` (même schéma).
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Sous-page `louer-ou-acheter`.

## 2026-10-30 ~03:00 UTC — sous-page air `/villes/[slug]/air` (FR) + EN `/cities/[slug]/air-quality` + `AirMeasuredCard`

**Surface** : le gabarit qualité de l'air (593 villes × 2 locales). Avant : un seul bloc sur fond de page, carte
composite à filet gauche dérivé par `replace()`, carte « mesuré en station » à filet ciel, méthodologie et renvois en `Card` grises.

**Changé** (même schéma que santé/emploi)
- Hero `.bg-aurora`, emoji 🌬️ en tuile `grad-head-0` (FR) ; EN : nom de ville en `.gradient-text`.
- Mesures en station en `band-aqua` (section rendue seulement si `cityAirEvaluated`, pour ne pas laisser de bande vide) ;
  `AirMeasuredCard` devient une carte blanche à ombre cyan (fin du filet `border-l-sky-500`, plus de `mt-6` interne).
- Composite + quatre polluants en `band-indigo` ; méthodologie en `band-sky` (h2 dégradé) ; renvois en tuiles lavande,
  classement en pilule, DiscussionCTA en `band-white`. EN : cartes blanches sur indigo, boutons `grad-head-0` + pilule, FeedbackWidget en `band-white`.
- Couleurs de niveau (`AIR_LEVEL_BG`, tons rouge/ambre/vert des mesures) conservées : elles encodent un niveau. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3 fichiers : 0 problème.
Captures `next dev` + playwright `/villes/lyon/air` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page `bruit` (même schéma), puis `eau` / `risques`.
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Sous-page `louer-ou-acheter`.

## 2026-10-30 ~16:00 UTC — sous-page bruit `/villes/[slug]/bruit` (FR) + EN `/cities/[slug]/noise`

**Surface** : le gabarit bruit (593 villes × 2 locales). Le run de 11:00 n'a laissé ni commit ni journal.
Avant : un seul bloc sur fond de page, composite à filet gauche dérivé par `replace()`, méthodologie et renvois en `Card` grises.

**Changé** (même schéma que air/santé)
- Hero `.bg-aurora`, emoji 🔊 en tuile `grad-head-0` (FR) ; EN : nom de ville en `.gradient-text`.
- Composite + quatre sources (+ paragraphe couloir aérien) en `band-indigo` ; méthodologie en `band-sky` (h2 dégradé,
  carte à ombre cyan) ; renvois en tuiles lavande, classement en pilule, DiscussionCTA en `band-white`. Import `Card` retiré.
- EN : cartes blanches sur indigo, « A note on noise » en `band-sky`, boutons `grad-head-0` + pilule, FeedbackWidget en `band-white`.
- Fonds de niveau `NOISE_LEVEL_BG` et `hazardColor` conservés (ils encodent un niveau). Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème.
Captures `next dev` + playwright `/villes/lyon/bruit` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-pages `eau` / `risques` (même schéma).
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Sous-page `louer-ou-acheter`.

## 2026-10-31 ~03:00 UTC — sous-page eau `/villes/[slug]/eau` (FR) + EN `/cities/[slug]/water`

**Surface** : le gabarit stress hydrique (593 villes × 2 locales). Avant : un seul bloc sur fond de page, composite à filet gauche dérivé par `replace()`, méthodologie et renvois en `Card` grises.

**Changé** (même schéma que bruit/air) : hero `.bg-aurora`, emoji 💧 en tuile `grad-head-0` (FR), nom de ville en `.gradient-text` (EN) ; composite + quatre facteurs en `band-indigo` (cartes blanches à ombre indigo) ; méthodologie / « Why this is on the list » en `band-sky` (h2 dégradé) ; renvois en tuiles lavande, classement en pilule, DiscussionCTA / FeedbackWidget en `band-white`. Import `Card` retiré. Fonds de niveau `WATER_LEVEL_BG` et `hazardColor` conservés. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 problème FR ; EN : 2 erreurs `no-unescaped-entities` préexistantes (copie éditoriale, inchangées). Captures `next dev` + playwright `/villes/marseille/eau` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page `risques` / EN `natural-risks` (même schéma, dernière du quartet environnement).
2. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
3. Sous-page `louer-ou-acheter`.

## 2026-10-31 ~11:00 UTC — sous-page risques `/villes/[slug]/risques` (FR) + EN `/cities/[slug]/natural-risks`

**Surface** : le gabarit risques naturels (593 villes × 2 locales), dernière du quartet environnement. Avant : un seul bloc sur fond de page, composite à filet gauche dérivé par `replace()`, méthodologie et renvois en `Card` grises.

**Changé** (même schéma que eau/bruit/air) : hero `.bg-aurora`, emoji ⚠️ en tuile `grad-head-0` (FR), nom de ville en `.gradient-text` (EN) ; composite + quatre dimensions en `band-indigo` ; méthodologie / « Why this matters when you buy » en `band-sky` (h2 dégradé) ; renvois en tuiles lavande, deux palmarès en pilules, DiscussionCTA / FeedbackWidget en `band-white`. Import `Card` retiré. `RISK_LEVEL_BG` et `hazardColor` conservés. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 problème FR ; EN : 2 erreurs `no-unescaped-entities` préexistantes (copie). Captures playwright `/villes/nice/risques` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (404 sous `next dev`, routage EN dans le Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hub `/guides` (`GuidesGrid`, en-tête, filtres) et `components/GuideCard.tsx`.
2. Sous-page `louer-ou-acheter`.
3. Hubs `/environnement` / `/risques` (palmarès nationaux liés depuis le quartet).

## 2026-11-01 ~03:00 UTC — hub `/guides` (FR) + EN `/guides` + `GuidesGrid` + `GuideCard`

**Surface** : le hub guides (1 453 guides FR, EN liste par catégorie). Avant : hero blanc filet bas, tout dans un seul bloc sur fond de page, tuiles de catégorie teintées vert/ambre/orange/violet (couleurs de paliers), pastilles emoji grises.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 📚 + pilule `grad-head-0`, titre partiel en `.gradient-text` ; grille en `band-indigo` (recherche et filtres blancs à ombre indigo, filtre actif `grad-head-0`, carte « À la une » liseré `grad-head-5` + pastille xl rose, bouton « Afficher… » en dégradé) ; index complet en `band-white` ; « Par thématique » en `band-pink` (tuiles blanches + `EmojiBadge` tournantes, fin des teintes de palier) ; tags en `band-sky` (compteurs cyan) ; CTA quiz en `band-bold`. `GuideCard` : carte blanche à ombre indigo, `EmojiBadge` `toneFor(slug)`, « Nouveau » en `grad-head-5`, tags indigo. EN : hero aurora, chaque catégorie devient une `section` en bande tournante, cartes blanches + `EmojiBadge`. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 4 fichiers : 0 problème. Captures playwright avant/après `/guides` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages catégorie `/guides/categorie/[id]` (FR) + `/guides/category/[cat]` (EN).
2. Sous-page `louer-ou-acheter`.
3. Hubs `/environnement` / `/risques`.

## 2026-11-01 ~16:00 UTC — pages catégorie guides `/guides/categorie/[id]` (FR) + EN `/guides/category/[cat]`

**Surface** : 7 pages FR + 6 EN, liées depuis le hub `/guides` (run de 03:00). Le run de 11:00 n'a laissé ni commit ni journal. Avant : hero blanc filet bas + `Badge`, liste plate sur fond de page, tuiles « autres thématiques » teintées vert/ambre/orange/violet/jaune (couleurs de paliers).

**Changé** (même schéma que le hub) : hero `.bg-aurora`, `EmojiBadge` de la catégorie + pilule `grad-head-0` (compteur), titre en `.gradient-text` ; liste plate dans une carte blanche à ombre indigo (`divide-y`, survol lavande, durée en pastille indigo) sur `band-indigo` ; autres thématiques en `band-pink`, tuiles blanches + `EmojiBadge toneFor(id)`. EN : champs `bg`/`color` de `CATEGORY_COPY` supprimés (teintes de palier). Import `Badge` retiré. Copie, données, JSON-LD inchangés ; la liste reste plate (perf).

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/guides/categorie/famille` et `/budget` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page `louer-ou-acheter`.
2. Hubs `/environnement` / `/risques`.
3. Pages `/tags` et `/tags/[slug]`.

## 2026-11-02 ~03:00 UTC — sous-page `/villes/[slug]/louer-ou-acheter` (FR) + EN `/cities/[slug]/own-vs-rent`

**Surface** : gabarit louer/acheter (593 villes × 2 locales). Le run de 23:00 n'a laissé ni commit ni journal. Avant : un seul bloc sur fond de page, `Card` grises, légende du ratio en encart gris, renvois en cartes grises.

**Changé** : hero `.bg-aurora` + tuile emoji 🏠 `grad-head-0` (EN : nom de ville en `.gradient-text`) ; verdict + tension locative en `band-indigo` (cartes blanches à ombre indigo, légende du ratio en encart lavande) ; chiffres, comparatif mensuel et payback en `band-pink` (h2 dégradés, cartes à ombre rose) ; renvois en tuiles lavande (surtitres indigo), note d'estimation, DiscussionCTA / FeedbackWidget en `band-white` ; boutons EN en pilule dégradée / lavande. Import `Card` retiré (FR). Teintes de verdict (`VERDICT_META.tone`) et couleur de tension conservées (paliers). Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/villes/lyon/louer-ou-acheter` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hubs `/environnement` / `/risques`.
2. Pages `/tags` et `/tags/[slug]`.
3. Hub `/louer-ou-acheter` (classement national lié depuis la sous-page).

## 2026-11-02 ~16:00 UTC — hub `/environnement` (FR) + EN `/environment`

**Surface** : le palmarès national environnement, lié depuis le quartet air/bruit/eau/risques. Le run de 11:00 n'a laissé ni commit ni journal. Avant : un seul bloc sur fond de page, `Badge` gris, tableaux en `Card` à en-tête gris, tuiles macro-régions et quartet en `Card` grises à emoji nu.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🌿 aqua, titre partiel en `.gradient-text`, badges en pilules (`grad-head-0` + blanches indigo) ; top 30 en `band-indigo` (tableau blanc à ombre indigo, en-tête lavande indigo, survol lavande) ; top 20 exposées en `band-pink` (en-tête rose `#9D174D`) ; méthodologie en `band-sky` ; macro-régions en `band-lilac` (tuiles blanches + `EmojiBadge toneFor(i)`) ; profils sensibles (FR) en `band-white` ; quartet en `band-aqua`. h2 en `.gradient-text`. Imports `Card`/`Badge` retirés. Couleurs de niveau (`ENV_LEVEL_COLOR`, rouge du stress) conservées. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/environnement` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hub `/risques` (FR) + EN `/natural-risks` (même schéma), puis les pages `[macroregion]` des deux hubs.
2. Pages `/tags` et `/tags/[slug]`.
3. Hub `/louer-ou-acheter` (classement national).

## 2026-11-03 ~04:00 UTC — hub `/risques` (FR) + EN `/natural-risks`

**Surface** : palmarès national risques naturels, lié depuis `/environnement` et la sous-page risques. Les runs de 23:00 et 03:00 n'ont laissé ni commit ni journal. Avant : un seul bloc sur fond de page, `Badge` gris, tableaux en `Card` à en-tête gris, tuiles macro-régions et renvois en `Card` grises à emoji nu.

**Changé** (schéma du hub environnement) : hero `.bg-aurora` + `EmojiBadge` ⚠️ rose, « Risques naturels » en `.gradient-text`, badges en pilules (`grad-head-0` + blanches indigo) ; top 30 exposées en `band-pink` (tableau blanc à ombre rose, en-tête `#9D174D`) ; top 20 tranquilles en `band-indigo` ; méthodologie en `band-sky` (carte blanche à ombre cyan) ; macro-régions en `band-lilac` (tuiles blanches + `EmojiBadge toneFor(i)`) ; renvois en `band-aqua`. h2 en `.gradient-text`. Imports `Card`/`Badge` retirés. Rouge/vert des composites et `RISK_LEVEL_COLOR` conservés (niveaux). Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/risques` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages `[macroregion]` des hubs `/risques` et `/environnement` (FR + EN).
2. Pages `/tags` et `/tags/[slug]`.
3. Hub `/louer-ou-acheter` (classement national).

## 2026-11-03 ~11:00 UTC — pages macro-région `/risques/[macroregion]` (FR) + EN `/natural-risks/[macroregion]`

**Surface** : 6 pages macro-région × 2 locales, liées depuis le hub risques (run de 04:00). Avant : un seul bloc sur fond de page, `Badge` gris, tableaux en `Card` à en-tête gris, tuiles « autres macro-régions » en `Card` grises à emoji nu, lien texte vers le palmarès.

**Changé** (schéma du hub) : hero `.bg-aurora` + `EmojiBadge` de la macro-région (rose), « Risques naturels » en `.gradient-text`, pilules `grad-head-0` + blanches indigo ; top 15 exposées en `band-pink` (en-tête `#9D174D`) ; top 10 tranquilles en `band-indigo` ; autres macro-régions en `band-lilac` (tuiles blanches + `EmojiBadge toneFor(i)`) + lien palmarès en pilule dégradée indigo → rose. Imports `Card`/`Badge` retirés. Rouge/vert des composites et couleurs de niveau conservés. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/risques/arc-mediterraneen` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages `/environnement/[macroregion]` (FR) + EN `/environment/[macroregion]` (même schéma).
2. Pages `/tags` et `/tags/[slug]`.
3. Hub `/louer-ou-acheter` (classement national).

## 2026-11-04 ~03:00 UTC — pages macro-région `/environnement/[macroregion]` (FR) + EN `/environment/[macroregion]`

**Surface** : 6 pages macro-région × 2 locales, liées depuis le hub environnement. Avant : un seul bloc sur fond de page, `Badge` gris, profil moyen et tableaux en `Card` grises, tuiles « autres macro-régions » à emoji nu, lien texte.

**Changé** (schéma de `/risques/[macroregion]`) : hero `.bg-aurora` + `EmojiBadge` aqua, « Villes les plus saines » en `.gradient-text`, pilules `grad-head-0` + blanches indigo ; profil moyen en `band-sky` (carte blanche à ombre cyan, tuiles cyan pâle) ; top 15 saines en `band-indigo` ; top 10 exposées en `band-pink` (en-tête `#9D174D`) ; autres macro-régions en `band-lilac` (tuiles blanches + `EmojiBadge toneFor(i)`) + lien palmarès en pilule dégradée. Imports `Card`/`Badge` retirés. `ENV_LEVEL_COLOR` et rouge du stress conservés. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/environnement/arc-alpin` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages `/tags` et `/tags/[slug]`.
2. Hub `/louer-ou-acheter` (classement national).
3. Sous-pages ville air / bruit / eau (quartet environnemental).

## 2026-11-04 ~11:00 UTC — index `/tags` + pages `/tags/[slug]` (FR + EN)

**Surface** : index thématique des guides et ~300 pages tag × 2 locales. Avant : hero blanc à filet, `Badge` gris, pilules grises, cartes de guide grises à emoji nu, boutons gris.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🏷️ (index indigo, tag `toneFor(slug)`), titre en `.gradient-text` ; nuage de tags / grille de guides en `band-indigo` (pilules blanches à liseré indigo et compteur lavande → dégradé au survol ; cartes blanches à ombre indigo, `EmojiBadge toneFor(g.slug)`, durée en indigo) ; tags liés + renvois en `band-pink` (h2 dégradé, pilule dégradée indigo → rose + pilule blanche). Import `Badge` retiré. Couleurs de catégorie conservées. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 4 fichiers : 0 problème. Captures playwright `/tags` et `/tags/2026` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hub `/louer-ou-acheter` (classement national).
2. Sous-pages ville air / bruit / eau (quartet environnemental).
3. Page agenda.

## 2026-11-05 ~03:00 UTC — hub `/louer-ou-acheter` (FR) + EN `/own-vs-rent`

**Surface** : classement national prix/loyer, deux locales. Avant : un seul bloc sur fond de page, `Badge` gris, deux tableaux en `Card` à en-tête gris, paragraphes éditoriaux en vrac.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🏠 indigo, titre partiel en `.gradient-text`, pilules `grad-head-0` + blanches indigo ; top 15 acheteurs en `band-indigo` (tableau blanc à ombre indigo, en-tête lavande `#4338CA`, scroll horizontal de secours) ; top 15 locataires en `band-pink` (en-tête `#9D174D`) ; mises en garde éditoriales (FR) + note d'URL dans une carte blanche en `band-sky`. h2 en `.gradient-text`. Imports `Card`/`Badge` retirés. Pastilles de verdict et vert/rouge de l'écart mensuel conservés (niveaux). Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/louer-ou-acheter` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé. Vu en passant (préexistant, hors design) : le HTML rendu colle « 593villes » dans l'intro alors que la source a l'espace.

**Prochaines surfaces candidates**
1. Sous-pages ville air / bruit / eau (quartet environnemental).
2. Page agenda.
3. Sous-page ville `/villes/[slug]/louer-ou-acheter` (+ EN `own-vs-rent`), suite logique de ce hub.

## 2026-11-05 ~11:00 UTC — sous-page ville `/villes/[slug]/fiscalite` (FR) + EN `/cities/[slug]/tax`

**Surface** : gabarit fiscalité × 593 villes × 2 locales (famille indexée en FR). Avant : `AmbientBackground` + un seul bloc sur fond de page, encadré d'avertissement ambre, 3 cartes et 5 blocs gris à filet, boutons blancs translucides. Note : le quartet air/bruit/eau était déjà en bandes (runs du 2026-10-31), d'où ce choix.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🧾 rose, titre partiel en `.gradient-text` (pastille de palier fiscal conservée) ; avertissement (carte blanche à liseré rose, icône `#BE185D`) + 3 chiffres clés en `band-indigo` (cartes blanches à ombre indigo, icônes en tuiles `grad-head-0/1/2`, chiffre en 2xl) ; « à retenir » + calcul taxe foncière en `band-sky` ; THRS + DMTO en `band-pink` ; estimation précise + renvois en `band-lilac` (pilule dégradée indigo → rose + pilules blanches) ; discussion (FR) / feedback (EN) en `band-white`. h2 des cartes en `.gradient-text`. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/villes/lyon/fiscalite` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page ville `/villes/[slug]/tension-locative` (+ EN), indexée, encore sans bandes.
2. Sous-page ville `/villes/[slug]/parcs` puis `/sport` (indexées).
3. Page agenda (hub).

## 2026-11-06 ~03:00 UTC — sous-page ville `/villes/[slug]/tension-locative` (FR) + EN `/cities/[slug]/rental-market`

**Surface** : gabarit tension locative × 593 villes × 2 locales. Avant : `AmbientBackground` + hero blanc, cartes `glass` et cartes grises sur fond de page, conseils en liste grise, renvois en boutons à filet, couleur de niveau `text-amber-400` illisible sur blanc.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🏠 indigo (titre `gradient-text-anim` et pastille de niveau conservés) ; 4 chiffres clés en `band-indigo` (cartes blanches à ombre indigo, icônes en tuiles `grad-head-0…3`) ; loyers de référence en `band-sky` (libellés `#0E7490`) ; conseils en `band-pink` (numéros en pastilles dégradées, carte « meilleure période » à liseré rose) ; villes comparables + renvois fusionnés en `band-lilac` (pilule dégradée indigo → rose + pilules blanches) ; discussion (FR) / feedback (EN) en `band-white`. h2 en `.gradient-text`. Couleur de niveau affichée via `levelText()` (red/amber/emerald-700, AA) — même famille, logique de niveau inchangée. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/villes/lyon/tension-locative` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page ville `/villes/[slug]/parcs` (+ EN), indexée.
2. Sous-page ville `/villes/[slug]/sport` (+ EN).
3. Page agenda (hub).

## 2026-11-06 ~11:00 UTC — sous-page ville `/villes/[slug]/parcs` (FR) + EN `/cities/[slug]/parks`

**Surface** : gabarit parcs × 593 villes × 2 locales (indexée). Avant : `AmbientBackground` + hero blanc (EN : emoji nu), cartes `glass`/grises sur fond de page, rang en `#N` gris, pastille « aire de jeux » en vert émeraude (couleur réservée aux paliers), renvois en boutons à filet.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🌳 aqua (EN : nom de ville en `gradient-text-anim` comme le FR), photo Commons conservée ; 4 chiffres clés en `band-indigo` (cartes blanches à ombre indigo, libellés `#4338CA`) ; liste des parcs en `band-sky` (cartes blanches à ombre cyan, rang en pastille `grad-head-${i % 6}`, pastille aire de jeux cyan `#0E7490`) ; « Changer d'air » en `band-pink` (cartes blanches, distance `#9D174D`) ; paragraphe plein air (FR) + source ODbL + renvois fusionnés en `band-lilac` (pilule dégradée indigo → rose + pilules blanches) ; discussion en `band-white`. h2 en `.gradient-text`. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/villes/lyon/parcs` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-page ville `/villes/[slug]/sport` (+ EN `sports-leisure`).
2. Hub `/parcs` (index national des parcs, renvoyé par cette page).
3. Page agenda (hub).

## 2026-11-07 ~03:00 UTC — sous-page ville `/villes/[slug]/sport` (FR) + EN `/cities/[slug]/sports-leisure`

**Surface** : gabarit sport × 593 villes × 2 locales, plus le composant partagé `SportSpots`. Avant : un seul bloc sur fond de page, `Badge` gris, cartes `Card` grises, emoji nu en EN, renvois en cartes à filet.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🏋️ rose, nom de ville en `gradient-text-anim` (FR et EN), pilules `grad-head-0` + blanche indigo (FR) ; score composite (carte blanche, liseré de niveau conservé) + 4 dimensions (fonds de niveau conservés) en `band-indigo` ; « Où s'entraîner » en `band-sky` (`SportSpots` : prop `className`, h2 `.gradient-text`, listes en cartes blanches à ombre cyan) ; méthodologie en carte blanche en `band-pink` ; « Aller plus loin » (cartes blanches lilas, lien classement national en pilule dégradée, paragraphe montagne en carte) en `band-lilac` ; Maps + discussion/feedback en `band-white`. Imports `Card`/`Badge` retirés (FR). Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3 fichiers : 0 problème. Captures playwright `/villes/lyon/sport` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hub `/parcs` (index national des parcs).
2. Hub `/sport` (classement national, renvoyé par cette page).
3. Page agenda (hub).

## 2026-11-07 ~11:00 UTC — hub `/parcs` (FR) + EN `/parks`

**Surface** : index national des parcs, 2 locales. Avant : `AmbientBackground`, hero blanc à filet, un seul gros bloc sur fond de page, cartes grises à dégradé, pastille aire de jeux en vert émeraude (couleur réservée aux paliers).

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🌳 aqua + pilule `grad-head-0`, fin du titre en `gradient-text-anim` ; 4 chiffres clés sortis du hero en `band-indigo` (cartes blanches à ombre indigo, chiffre 2xl `#4338CA`) ; liste des villes en `band-sky` (cartes blanches à ombre cyan, nombre de parcs en pastille `grad-head-${i % 6}` — pas de numéro de rang, les égalités de nombre sont fréquentes ; aire de jeux en cyan `#0E7490` sur `#CFFAFE` ; index `<details>` en carte blanche) ; couverture OSM + renvoi plein air (FR) + source ODbL dans une carte blanche en `band-lilac` ; feedback (FR) en `band-white`. h2 en `.gradient-text`. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/parcs` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé. Vu (préexistant, en dev) : « 13communes » collé, même symptôme que « 593villes ».

**Prochaines surfaces candidates**
1. Hub `/sport` (classement national, + EN).
2. Page agenda (hub).
3. Hubs Red Flags.

## 2026-11-08 ~03:00 UTC — hub `/sport` (FR) + EN `/sport`

**Surface** : classement national sport, 2 locales. Avant : un seul bloc sur fond de page, titre et `Badge` gris, tableaux dans des `Card` à en-tête gris, renvois en cartes à filet avec emoji nu, pas de feedback.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🏅 rose + pilule `grad-head-0`, fil d'Ariane complété, fin du titre en `gradient-text-anim`, pastilles blanches indigo ; top 30 en `band-indigo` (carte blanche à ombre indigo, en-tête `#EEF2FF`/`#4338CA`, rangs en indigo gras) ; top 20 inverse en `band-pink` (en-tête `#FCE7F3`/`#9D174D`) ; méthodologie en carte blanche en `band-sky` ; macro-régions + « Voir aussi » en `band-lilac` (cartes blanches à ombre lilas, `EmojiBadge` sm en rotation) ; `FeedbackWidget` (FR + EN `locale="en"`) en `band-white`. h2 en `.gradient-text`. Couleurs de niveau (paliers) conservées. Imports `Card`/`Badge` retirés. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/sport` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages `/sport/[macroregion]` (FR + EN), même gabarit de tableaux.
2. Page agenda (hub).
3. Hubs Red Flags.

## 2026-11-08 ~11:00 UTC — pages `/sport/[macroregion]` (FR) + EN `/sport/[macroregion]`

**Surface** : 6 macro-régions × 2 locales, gabarit des tableaux sport. Avant : un seul bloc sur fond de page, titre avec emoji nu, `Badge` gris, profil moyen et tableaux dans des `Card` à en-tête gris, autres macro-régions en cartes à filet, pas de feedback.

**Changé** : hero `.bg-aurora` + `EmojiBadge` (emoji de la macro-région, `toneFor`) + pilule `grad-head-0`, fil d'Ariane complet, nom de la macro-région en `gradient-text-anim`, pastilles blanches indigo ; profil moyen en `band-indigo` (4 cartes blanches à ombre indigo, libellés `#4338CA`) ; top 15 en `band-sky` (en-tête `#CFFAFE`/`#0E7490`, rangs cyan gras) ; top 10 inverse en `band-pink` (en-tête `#FCE7F3`/`#9D174D`) ; autres macro-régions en `band-lilac` (cartes blanches lilas, `EmojiBadge` sm) + lien national en pilule dégradée ; `FeedbackWidget` (EN `locale="en"`) en `band-white`. h2 en `.gradient-text`. Couleurs des paliers conservées. Imports `Card`/`Badge` retirés. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/sport/arc-alpin` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Page agenda (hub).
2. Hubs Red Flags.
3. Bandeau cookies.

## 2026-11-09 ~03:00 UTC — pages région `/regions/[region]` (FR ×18) + EN `/regions/[region]`

**Surface** : gabarit des 18 pages région, 2 locales. Avant : hero blanc à filet, emoji nu, `Badge` gris, critères en pastilles grises, tout le reste dans un seul bloc sur fond de page, guides en cartes à filet avec emoji nu, renvois en boutons gris ; EN sans feedback.

**Changé** : hero `.bg-aurora` + `EmojiBadge` (emoji de la région, `toneFor`) + pilule `grad-head-0`, nom de région en `gradient-text-anim`, chiffres du hero en pilules blanches indigo (FR) ; profil moyen (5 cartes blanches à ombre indigo, chiffre `#4338CA`, grille 3/5 colonnes) + teaser Synthèse en `band-indigo` (FR) ; top 3 en `band-pink`, liste complète en `band-sky` (`CityCard` et photos inchangées) ; départements (pilules blanches lilas) + guides (cartes blanches, `EmojiBadge` sm) + renvois (pilules blanches, quiz en pilule dégradée) en `band-lilac` ; feedback en `band-white`. EN : liste classée en `band-indigo` (cartes blanches, rang `#4338CA`, couleurs de palier conservées), guides en `band-lilac`, `FeedbackWidget locale="en"` ajouté en `band-white`. h2 en `.gradient-text`. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/regions/bretagne` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hub `/regions` (FR + EN).
2. Pages `/departements/[dept]` (FR + EN).
3. Hub `/comparer` puis `/leaderboard`.

## 2026-11-09 ~11:00 UTC — hub `/regions` (FR) + EN `/regions`

**Surface** : index des 18 régions, 2 locales. Avant : `AmbientBackground`, hero blanc, finder et 18 cartes dans un seul bloc sur fond de page (`glass` à filet, pastille d'emoji en dégradé indigo → **émeraude**, couleur réservée aux paliers), renvois en boutons gris ; EN : hero blanc, cartes à filet, emoji nu, pas de feedback.

**Changé** : hero `.bg-aurora` + fil d'Ariane + `EmojiBadge` 🗺️ + pilule `grad-head-0`, fin du titre en `gradient-text-anim` (EN aussi, lien « Compare two regions » en pilule dégradée) ; `RegionFinder` en `band-indigo` (composant `AreaFinder` inchangé) ; cartes région en `band-sky` (cartes blanches à ombre cyan, `EmojiBadge` `toneFor(slug)`, nom en `.gradient-text`, « Guide région » en pilule dégradée, top 3 avec rang en pastille `grad-head-0..2`, score `#4338CA`, autres villes en pilules cyan clair) ; renvois en `band-lilac` (pilules blanches indigo, « Chercher une ville » en pilule dégradée) ; `FeedbackWidget` (FR + EN `locale="en"`) en `band-white`. EN : liste en `band-indigo` (cartes blanches à ombre indigo, `EmojiBadge`). Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/regions` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages `/departements/[dept]` (FR + EN).
2. Hub `/departements` (même `AreaFinder`) puis `AreaFinder` lui-même.
3. Hub `/comparer` puis `/leaderboard`.

## 2026-11-10 ~03:00 UTC — pages `/departements/[dept]` (FR) + EN `/departments/[dept]` + `DepartementFiche` / `DepartementVoisins`

**Surface** : gabarit des pages département, 2 locales, et ses deux composants partagés. Avant : hero blanc à filet, emoji nu, `Badge` gris, axes en pastilles grises, tout le reste dans un seul bloc sur fond de page (teasers à filet, fiche et voisins en cartes à filet, libellés de catégorie de guide en émeraude/orange, couleurs réservées aux paliers) ; EN : hero blanc, liste à filet, pas de feedback.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 📍 `toneFor(slug)` + pilule `grad-head-0`, nom en `gradient-text-anim`, chiffres en pilules blanches indigo ; profil moyen (5 cartes blanches) + teasers fiscalité/synthèse (cartes blanches, `EmojiBadge` sm, « Voir » en pilule dégradée, 2 colonnes) + `DepartementFiche` en `band-indigo` ; top 3 en `band-pink`, autres villes en `band-sky` (`CityCard`/photos inchangées) ; guides (catégorie en indigo) + voisins + comparaisons (pilules lilas) + renvois (pilules blanches, quiz dégradé) en `band-lilac` ; feedback en `band-white`. EN : teasers + fiche en `band-indigo`, liste classée en `band-sky` (rang `#4338CA`, paliers conservés), voisins + comparaisons en `band-lilac`, `FeedbackWidget locale="en"` ajouté. `DepartementFiche` : cartes blanches ombrées, en-tête de tableau `#EEF2FF`/`#4338CA`, h2 `.gradient-text` ; `DepartementVoisins` : cartes blanches lilas. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 4 fichiers : 0 problème. Captures playwright `/departements/finistere` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hub `/departements` (FR + EN) puis `AreaFinder`.
2. Sous-pages `/departements/[dept]/fiscalite` et `/synthese` (FR + EN).
3. Hub `/comparer` puis `/leaderboard`.

## 2026-11-10 ~16:00 UTC — hub `/departements` (FR) + EN `/departments` + `AreaFinder` (partagé avec `/regions`)

**Surface** : index des départements, 2 locales, et le chercheur partagé `AreaFinder` (`DepartementFinder` + `RegionFinder`). Avant : `AmbientBackground`, hero blanc, carte + finder + index replié dans un seul bloc sur fond de page, index en `glass` à filet, renvois en boutons gris ; EN : hero blanc, pas de feedback. `AreaFinder` : recherche `glass`, tri en pastilles grises, tuiles à filet sur fond canvas, état vide en pointillés.

**Changé** : hero `.bg-aurora` + fil d'Ariane + `EmojiBadge` 🏙️ rose + pilule `grad-head-0`, fin du titre en `gradient-text-anim` (EN aussi) ; carte `DepartementMap` en `band-indigo`, finder en `band-sky`, index replié (carte blanche à ombre lilas, titre `.gradient-text`, n° en pastille indigo, « guide → » en rose `#BE185D`) + renvois (pilule dégradée + pilules blanches indigo) en `band-lilac`, `FeedbackWidget` (EN `locale="en"` ajouté) en `band-white`. `AreaFinder` : recherche blanche à anneau indigo, tri actif en `grad-head-0`, compteur `#4338CA`, tuiles blanches ombrées avec n° en pastille indigo, état vide sans pointillés. Couleurs de palier des scores conservées. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3 fichiers : 0 erreur (1 avertissement préexistant `exhaustive-deps` dans `AreaFinder`). Captures playwright `/departements` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Sous-pages `/departements/[dept]/fiscalite` et `/synthese` (FR + EN).
2. Hub `/comparer` puis `/leaderboard`.
3. `DepartementMap` (cadre de la figure, légende) et page agenda.

## 2026-11-11 ~03:00 UTC — `/departements/[dept]/fiscalite` (FR) + EN `/departments/[dept]/tax`

**Surface** : gabarit fiscalité départementale, 2 locales. Avant : `AmbientBackground`, hero blanc, avertissement en **ambre** (couleur réservée aux paliers), cartes à filet, tout dans un seul bloc sur fond de page, renvois en boutons gris, pas de feedback.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 💰 `toneFor(slug)` + pilule `grad-head-0`, nom du département en `gradient-text-anim`, pastille de palier fiscal conservée (palette `TIER_TONE` par niveau) sur fond blanc ; avertissement (carte blanche à anneau rose, icône `#BE185D`) + 3 cartes chiffrées (blanches ombrées, libellés/chiffres indigo) en `band-indigo` ; « Ce qu'il faut retenir » (EN : + « What you are actually paying », puces roses) en `band-pink` ; fiches par ville en `band-sky` (tuiles blanches à ombre cyan) ; renvois en pilules blanches indigo en `band-lilac` ; `FeedbackWidget` (EN `locale="en"`) ajouté en `band-white`. h2 en `.gradient-text`. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/departements/finistere/fiscalite` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `/departements/[dept]/synthese` (FR) + EN `/departments/[dept]/synthesis`.
2. Hub `/comparer` puis `/leaderboard`.
3. `DepartementMap` (cadre, légende) et page agenda.

## 2026-11-11 ~11:00 UTC — `/departements/[dept]/synthese` (FR) + EN `/departments/[dept]/synthesis`

**Surface** : gabarit synthèse départementale, 2 locales. Avant : hero blanc, `Badge` gris, profil moyen + 2 tableaux + renvois dans un seul bloc sur fond de page, cartes `Card` à filet, en-têtes de tableau gris, pas de feedback.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🧭 `toneFor(slug)` + pilule `grad-head-0`, nom du département en `gradient-text-anim`, chiffres en pilules blanches indigo ; profil moyen 8 axes (cartes blanches ombrées, chiffre `#312E81`) en `band-indigo` ; top en `band-sky` (tableau blanc, en-tête `#EEF2FF`/`#4338CA`, rang en pastille `grad-head-0..2` puis indigo clair) ; « profils les plus tendus » en `band-pink` (en-tête rose) ; renvois en cartes blanches avec `EmojiBadge` en `band-lilac` ; `FeedbackWidget` (EN `locale="en"`) ajouté en `band-white`. Fil d'Ariane gardé en `<nav>` simple (le composant `Breadcrumbs` aurait doublé le JSON-LD BreadcrumbList). Couleurs de palier conservées. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/departements/finistere/synthese` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hub `/comparer` (FR + EN).
2. `/leaderboard` (FR + EN).
3. `DepartementMap` (cadre, légende) et page agenda.

## 2026-11-12 ~03:00 UTC — hub `/comparer` (FR) + EN `/compare` + `CompareTool` (partagé)

**Surface** : comparateur de villes, 2 locales, et l'outil client partagé. Avant : `AmbientBackground`, hero blanc, outil + duels sur fond de page, couleurs de ville **bleu / violet / ambre** (violet et ambre réservés aux paliers), sélecteurs en pointillés, carte gagnante en émeraude, CTA quiz en accent pâle, cartes de duel tronquées à 390 px (« Ann… vs Greno… »), pas de feedback ; EN : aucun hero, liens en boutons à filet.

**Changé** : hero `.bg-aurora` + `EmojiBadge` ⚖️ + pilule `grad-head-0`, liens du chapeau en indigo ; outil en `band-indigo` (EN : `bg-aurora`, l'outil porte le h1) ; `CompareTool` : couleurs de ville indigo / rose / cyan, pilule `grad-head-0` + titre `.gradient-text`, recherche blanche à anneau indigo (plus de pointillés), tableau blanc ombré (en-tête `#EEF2FF`/`#4338CA`, lignes alternées), cartes résultat blanches (gagnante en anneau indigo), CTA quiz en `band-bold` (seul bloc vif de la page), état vide avec `EmojiBadge`. Duels en `band-sky` (cartes blanches à ombre cyan, « vs » en pastille `grad-head-5`, noms empilés et entiers sur téléphone) ; EN : renvois en `band-lilac` (pilule dégradée + pilule blanche), liste en `band-sky` ; `FeedbackWidget` ajouté en `band-white` (FR + EN). Couleurs vert/rouge du meilleur/pire score conservées (sémantique). Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3 fichiers : 0 problème. Captures playwright `/comparer` (Lyon vs Grenoble sélectionnées) 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `/leaderboard` (FR + EN).
2. Pages paire `/comparer/[pair]` (FR + EN).
3. `DepartementMap` (cadre, légende) et page agenda.

## 2026-11-12 ~11:00 UTC — `/leaderboard` (FR + EN) + `LeaderboardTable` (partagé)

**Surface** : classement global, 2 locales, et le tableau client filtrable. Avant : `AmbientBackground`, hero blanc, podium + tableau + stats + renvois dans un seul bloc sur fond de page, cartes à filet, en-têtes de tableau gris, renvois en boutons gris ; EN : sans feedback, tableau à lignes canvas.

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🏆 + pilule `grad-head-0`, « leaderboard » en `gradient-text-anim` (EN aussi) ; podium en `band-pink` (cartes blanches, bandeau de tête `grad-head-0..2` « 1re/2e/3e place ») ; tableau en `band-sky` (carte blanche ombrée cyan, en-tête `#EEF2FF`/`#4338CA`, colonne triée en rose `#BE185D`, lignes alternées, rang en pastille indigo, « Afficher la suite » en pilule `grad-head-0`, recherche et sélecteurs en pilules blanches, recherche pleine largeur sur téléphone) ; index replié en carte blanche ; stats + renvois (pilule dégradée + pilules blanches) en `band-lilac` ; `FeedbackWidget` en `band-white` (EN `locale="en"` ajouté). Couleurs de palier conservées. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 3 fichiers : 0 problème. Captures playwright `/leaderboard` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker). `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages paire `/comparer/[pair]` (FR + EN).
2. `DepartementMap` (cadre, légende).
3. Page agenda.

## 2026-11-13 ~03:00 UTC — `/comparer/[pair]` (FR, branche 2 villes) + `VsBattle` (partagé FR/EN)

**Surface** : pages duel (~centaines de paires) et le composant `VsBattle`, aussi rendu par l'EN `/compare/[pair]`. Avant : hero blanc à `Badge`, tout dans un seul bloc sur fond de page, cartes `Card` à filet, noms de ville en **bleu / violet** (violet réservé), challenger B sur pêche `#FBEFE7` (héritage crème), verdict en **émeraude** / égalité en **ambre** (réservés), CTA en badges, pas de feedback. Bug : `grid-cols-[1fr,auto,1fr]` (syntaxe Tailwind v3, ignorée en v4) → le duel s'empilait, barres et libellés sur des lignes séparées, FR et EN.

**Changé** : hero `.bg-aurora` + fil d'Ariane + `EmojiBadge` ⚔️ + pilule `grad-head-0`, noms en `gradient-text-anim` autour d'une pastille « vs » `grad-head-5` ; duel + lien synthèse en `band-indigo` ; climat + logement en `band-sky` (deux cartes blanches à bandeau `grad-head-5` / `grad-head-0`, côte à côte dès `lg`) ; « Pour quel profil » en `band-pink` (gagnant en pastille indigo / rose selon la ville) ; CTA en `band-bold` (seul bloc vif) ; comparaisons similaires en pilules blanches `band-lilac` ; commentaires + `FeedbackWidget` (ajouté) en `band-white`. `VsBattle` : grilles `[1fr_auto_1fr]` / `[auto_1fr_auto_1fr_auto]` (duel enfin côte à côte), challengers en dégradé indigo / rose sur blanc, carte duel blanche à titre `.gradient-text`, verdict en dégradé indigo → rose → cyan, gagnant en `.gradient-text`, égalité en indigo, halo rose. « Moins cher » passé en `emerald-700` (AA). Barres et chiffres gardent les couleurs de palier. Copie, données, JSON-LD inchangés.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` sur les 2 fichiers : 0 problème. Captures playwright `/comparer/lyon-vs-grenoble` 1440 et 390 px, `scrollWidth` = viewport. EN non capturé (routage Worker) mais profite du correctif `VsBattle`. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. EN `/compare/[pair]` (sections encore à la rotation automatique, CTA et liens à recolorer) + `TripletView` (branche 3 villes).
2. `/comparer/[pair]/synthese` (FR + EN `synthesis`).
3. `DepartementMap` (cadre, légende) puis page agenda.

## 2026-11-13 ~16:00 UTC — EN `/compare/[pair]` (branche 2 villes + branche 3 villes)

**Surface** : jumelle EN des pages duel, et les pages trio EN. Avant : hero blanc, tout en sections à rotation automatique sans titre illustré, tableaux gris à filet, villes trio en **bleu / violet / ambre** (violet et ambre réservés aux paliers), liens en boutons accent plats, pas de feedback.

**Changé** : hero `.bg-aurora` + fil d'Ariane indigo + `EmojiBadge` (⚔️ / 🥊) + pilule `grad-head-0`, noms en `gradient-text-anim` séparés par des pastilles « vs » `grad-head-5`. Duo : `VsBattle` + lien synthèse (carte blanche) en `band-indigo` ; logement en `band-sky` (tableau blanc, en-tête `#EEF2FF`) ; profils en `band-pink` (gagnant en pastille indigo/rose) ; liens fiches en `band-bold` ; `FeedbackWidget locale="en"` en `band-white`. Trio : villes en indigo / rose / cyan (`COLORS`, `HEAD`, `PILL`), cartes score à liseré dégradé + synthèse en `band-indigo`, tableau par critère en `band-sky` (lignes alternées), profils en `band-pink`, climat + logement en `band-aqua` (cartes à bandeau `grad-head-5` / `grad-head-0`), paires + fiches en `band-lilac`, feedback en `band-white`. Chiffres gardent les couleurs de palier. Données, JSON-LD inchangés ; seule copie ajoutée : l'accroche du `band-bold` duo.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` du fichier : 0 problème. Captures playwright `/en/compare/lyon-vs-grenoble` et `/en/compare/lyon-vs-marseille-vs-toulouse` (dev sert l'arbre `/en/` directement) 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. FR `TripletView` (branche 3 villes de `/comparer/[pair]`).
2. `/comparer/[pair]/synthese` (FR + EN `synthesis`).
3. `DepartementMap` (cadre, légende) puis page agenda.

## 2026-11-14 ~03:00 UTC — FR `/comparer/[pair]` branche 3 villes (`TripletView`)

**Surface** : pages trio FR. Avant : hero blanc à `Badge`, tout dans un seul bloc en `Card` à filet, villes en **bleu ciel / violet / orange** (violet et orange réservés aux paliers), verdict et gagnants de profil en **émeraude**, CTA en badges, renvois en boutons gris, feedback hors de `<main>`.

**Changé** : hero `.bg-aurora` + fil d'Ariane + `EmojiBadge` 🥊 + pilule `grad-head-0`, noms en `gradient-text-anim` séparés par des pastilles « vs » `grad-head-5`, régions en pilules indigo/rose/cyan ; synthèse + `CityCard` (photos gardées) + verdict (liseré dégradé, gagnant en `.gradient-text`) en `band-indigo` ; radar + tableau (vrai `<table>`, en-tête `#EEF2FF`, « top » en pastille indigo) côte à côte dès `lg` en `band-sky` ; profils en `band-pink` (gagnant en pilule couleur de ville) ; climat + logement en `band-aqua` (bandeaux `grad-head-5` / `grad-head-0`) ; CTA quiz en `band-bold` ; renvois en pilules blanches `band-lilac` ; commentaires + `FeedbackWidget` (déplacé de `page.tsx`) en `band-white`. Villes : `CITY_COLORS` indigo/rose/cyan (radar compris). « Moins cher » en `emerald-700`. Copie, données, JSON-LD inchangés.

**Fichiers** : `app/comparer/[pair]/TripletView.tsx`, `app/comparer/[pair]/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 2 fichiers : 0 problème. Captures playwright `/comparer/lyon-vs-marseille-vs-toulouse` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `/comparer/[pair]/synthese` (FR + EN `synthesis`).
2. `DepartementMap` (cadre, légende).
3. Page agenda.

## 2026-11-14 ~11:00 UTC — FR `/comparer/[pair]/synthese` (branches 2 et 3 villes)

**Surface** : pages synthèse 8 axes des paires et trios FR. Avant : hero blanc à `Badge`, tout dans un seul bloc en `Card` à filet, cartes score teintées palier, gagnant d'axe en **émeraude** (réservé), villes trio en **bleu ciel / violet / orange** (réservés), renvois en `Card` grises, pas de feedback.

**Changé** : hero `.bg-aurora` + fil d'Ariane indigo + `EmojiBadge` ✨ + pilule `grad-head-0`, noms en `gradient-text-anim` séparés par des pastilles « vs » `grad-head-5`, scores en pilules couleur de ville ; verdict en `band-indigo` (cartes blanches à bandeau `grad-head-0/1/3`, carte verdict à liseré dégradé, décompte en pilules) ; tableau axe par axe en `band-sky` (carte blanche, en-tête `#EEF2FF`, lignes alternées, gagnant en pilule indigo/rose/cyan) ; renvois en cartes blanches à liseré dégradé `band-lilac` ; `FeedbackWidget` en `band-white`. Chiffres gardent les couleurs de palier. Espace manquant « Annecydépasse » corrigé. Copie, données, JSON-LD inchangés.

**Fichiers** : `app/comparer/[pair]/synthese/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` du fichier : 0 problème. Captures playwright `/comparer/annecy-vs-grenoble/synthese` et `/comparer/lyon-vs-marseille-vs-toulouse/synthese` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. EN `/compare/[pair]/synthesis` (miroir quasi exact du FR : même traitement, mêmes constantes `TEXT`/`PILL`/`HEAD`/`LINK_CARD`).
2. `DepartementMap` (cadre, légende).
3. Page agenda.

## 2026-11-15 ~11:00 UTC — EN `/compare/[pair]/synthesis` (branches 2 et 3 villes)

**Surface** : jumelle EN des pages synthèse 8 axes. Avant : hero blanc à `Badge`, tout dans un seul bloc en `Card` à filet, cartes score teintées palier, gagnant d'axe en **émeraude**, villes trio en **bleu ciel / violet / orange** (réservés), renvois en `Card` grises, pas de feedback.

**Changé** : même traitement que le FR (mêmes constantes `TEXT`/`PILL`/`HEAD`/`LINK_CARD`) : hero `.bg-aurora` + fil d'Ariane indigo + `EmojiBadge` ✨ + pilule `grad-head-0`, noms en `gradient-text-anim` avec pastilles « vs » ; verdict en `band-indigo` ; tableau en `band-sky` (en-tête `#EEF2FF`, lignes alternées, gagnant en pilule indigo/rose/cyan) ; renvois en `band-lilac` (composant local `GoFurther`) ; `FeedbackWidget locale="en"` en `band-white` (ajouté). Chiffres gardent les couleurs de palier. Copie, données, JSON-LD inchangés.

**Fichiers** : `app/[locale]/compare/[pair]/synthesis/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` du fichier : 0 problème. Captures playwright `/en/compare/annecy-vs-grenoble/synthesis` et `/en/compare/lyon-vs-marseille-vs-toulouse/synthesis` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `DepartementMap` (cadre, légende).
2. Page agenda.
3. Hub `/comparer` (FR) + `/compare` (EN).

## 2026-11-15 ~16:00 UTC — `DepartementMap` (cadre + légende, FR `/departements` + EN `/departments`)

**Surface** : la carte cliquable des départements (composant partagé FR/EN ; les pages hub étaient déjà en bandes). Avant : `figure` blanche à filet gris, légende **dessinée dans le SVG** (texte réduit à ~3 px sur un téléphone de 390 px), France en gris `--bg-elevated`, petit texte de légende en 10,5 px.

**Changé** : cadre blanc à anneau indigo + ombre colorée ; en-tête `grad-head-5` avec `EmojiBadge` 🗺️ et pilule de comptage translucide ; zone carte sur dégradé indigo → blanc → cyan pâle, France remplie d'un dégradé SVG indigo → rose → cyan (`#dept-map-land`), contour `#A5B4FC` ; bulles à liseré blanc plus épais + ombre portée indigo, traits de décalage IDF en indigo ; légende sortie du SVG en pastilles HTML (point de palier + libellé + seuil « ≥ 7,5 »…, titre « Score moyen du département (10 = meilleur) »), lisible sur mobile. Couleurs de palier inchangées, liens toujours sans JS, liste sr-only conservée.

**Fichiers** : `components/DepartementMap.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` du fichier : 0 problème. Captures playwright `/departements` et `/en/departments` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Page agenda.
2. Hub `/comparer` (FR) + `/compare` (EN).
3. `DromStrip` (cartes outre-mer sous les cartes de France).

## 2026-11-16 ~03:00 UTC — surface carte de France (`FranceHeatmap` accueil FR/EN + `/carte` `CarteClient`)

**Surface** : les deux cartes de France (accueil FR + EN, `/carte`). Avant : fond **vert forêt** `#0B1E14→#1F3A2A`, halos vert/ambre/lime, France remplie et cerclée de **vert/lime** (réservés aux paliers ; les points « Bon » lime se fondaient dans le remplissage), quadrillage SVG (motif à lignes), séparateur pointillé, contrôles `/carte` en lime.

**Changé** : fond nuit indigo `#3B34A8→#251D72→#170F3D`, halos indigo/rose/cyan, projecteur curseur indigo pâle ; France remplie indigo pâle, contour dégradé indigo → rose → cyan, lueurs indigo ; quadrillage et pointillé supprimés ; cartouches DROM et contours de texte en indigo nuit ; contrôles `/carte` (onglets Villes/Départements/Régions, 2D, pilule de coloriage, légende) en indigo pâle/blanc ; halos de section verts/ambre → indigo/cyan. Couleurs de palier des points et légendes inchangées.

**Fichiers** : `components/FranceHeatmap.tsx`, `app/carte/CarteClient.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 2 fichiers : 1 erreur + 4 avertissements, identiques avant/après. Captures playwright `/` et `/carte` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `DromStrip` (cartes blanches simples sous les deux cartes : bandeau dégradé, pastilles).
2. Panneau latéral de `FranceHeatmap` (cartes `glass`, podium) et rail Top 10 de `/carte`.
3. Hero `/carte` (bandeau lilas uni, sans aurore ni emoji).

## 2026-11-17 ~03:00 UTC — `DromStrip` (outre-mer sous les cartes : accueil FR/EN + `/carte`)

**Surface** : le bandeau des 5 DROM sous les deux cartes de France. Avant : cartes blanches simples à filet gris, titre noir, villes en liens 10 px avec un point de palier et **sans note**, libellé « Outre-mer » en texte nu ; sur `/carte` (colonne étroite) 5 colonnes à ~130 px.

**Changé** : chaque territoire a un bandeau dégradé cliquable (`grad-head-0…4`, rotation par index) avec emoji, nom et pilule du nombre de villes ; villes en lignes nom + pilule de note (point de palier + note à virgule FR / point EN), survol indigo pâle, « +N autres villes » ; cartes arrondies ombrées ; libellé « 🏝️ Outre-mer » en pastille translucide ; grille en container queries (2 / 3 / 5 colonnes selon la largeur réelle), le dernier territoire impair prend toute la ligne sur téléphone. Couleurs de palier inchangées, liens sans JS.

**Fichiers** : `components/DromStrip.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` du fichier : 0 problème. Captures playwright `/`, `/carte`, `/en` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Panneau latéral de `FranceHeatmap` (cartes `glass`, podium) et rail Top 10 de `/carte`.
2. Hero `/carte` (bandeau lilas uni, sans aurore ni emoji).
3. Page agenda.

## 2026-11-17 ~11:00 UTC — panneaux latéraux des cartes (`FranceHeatmap` accueil FR/EN + rail `/carte`)

**Surface** : colonne à droite des deux cartes de France. Avant : cartes `glass` blanches à filet gris, titres en petites capitales, stat « villes ≥ 7.0 » et halo de l'astuce en **ambre** (réservé aux paliers), podium et Top 10 en notes colorées nues ; sur `/carte`, Top 10 en liste grise, fiche survolée `glass-strong`, liens bas blancs.

**Changé** : accueil — cartes blanches à bandeau dégradé (`grad-head-0` 📊 Vue d'ensemble, `grad-head-1` 🏆 Podium), 4 stats en tuiles pastel indigo / rose / lilas / cyan, podium sur dégradé rose → indigo pâle avec pilule de note (point de palier), astuce en carte aqua + `EmojiBadge` 💡, lien « Carte interactive » en dégradé indigo → violet → rose. `/carte` — Top 10 à bandeau `grad-head-0`, rangs en pastilles (podium en `grad-head-1`), notes en pilules ; fiche survolée à bandeau `grad-head-5` ; liens bas en aqua et dégradé. Couleurs de palier inchangées, copie inchangée.

**Fichiers** : `components/FranceHeatmap.tsx`, `app/carte/CarteClient.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 2 fichiers : 1 erreur + 4 avertissements, identiques avant/après. Captures playwright `/`, `/en`, `/carte` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hero `/carte` (bandeau lilas uni, sans aurore ni emoji ; bande blanche sous le hero).
2. Info-bulle de survol de `FranceHeatmap` (`glass-strong`).
3. Page agenda.

## 2026-11-18 ~03:00 UTC — pages carte (hero + bandes, FR `/carte` + EN `/map`)

**Surface** : gabarit des deux pages carte. Avant : hero **blanc** à filet gris (`bg-[var(--bg-surface)]`, qui bloquait la rotation des bandes), titre noir, carte posée sur le fond canevas ; côté EN, listes DROM et Top 10 en lignes blanches à filet gris dans le même bloc que la carte.

**Changé** : hero en `.bg-aurora` + `EmojiBadge` (🗺️ FR, 📍 EN car `FranceHeatmap` EN porte déjà 🗺️) + titre `.gradient-text` ; carte en bande `band-sky` ; EN — DROM en bande `band-pink` (🏝️, cartes blanches à anneau rose), Top 10 en bande `band-aqua` (🏆, rangs en pastilles `grad-head-1` podium / `grad-head-0`, notes en pilules point de palier + note). Copie et couleurs de palier inchangées.

**Fichiers** : `app/carte/page.tsx`, `app/[locale]/map/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 2 fichiers : 0 problème. Captures playwright `/carte` et `/en/map` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Info-bulle de survol de `FranceHeatmap` (`glass-strong`).
2. Page agenda.
3. Hub `/comparer` (FR) + `/compare` (EN).

## 2026-11-18 ~11:00 UTC — hub `/villes` (FR) + EN `/cities` + `VillesSearch` (partagé)

**Surface** : le hub de navigation de toutes les villes. Avant : hero sur fond uni (FR + `AmbientBackground`), stats en pilule `glass` avec « 3 % » en `purple-500` décoratif (contraste < 4,5:1), recherche `glass-strong` et bouton Filtres blanc ; panneau de filtres gris à puces filet gris ; grille et index A → Z posés sur le canevas ; en FR, terrain affiché avec un emoji en double (« 🌾 🌾 Plaine »).

**Changé** : hero en `.bg-aurora` + `EmojiBadge` 🧭, titre dégradé (EN `.gradient-text`) ; stats en tuiles pastel indigo / rose / cyan (point de palier violet devant « ≥ 7.5 ») ; recherche + grille en bande `band-sky` (fond collant mobile accordé au ciel) ; bouton Filtres en dégradé `grad-head-0` (`grad-head-5` ouvert, `aria-expanded`) ; panneau de filtres blanc à bandeau `grad-head-0` 🎛️, libellés de groupe à pastille d'icône teintée, puces actives en dégradé indigo → violet ; compteur en pilule ; « Afficher les N villes restantes » en dégradé ; état vide en carte rose + `EmojiBadge` ; index A → Z en bande `band-lilac`, `<details>` à bandeau `grad-head-4`. Copie, tri, cartes `CityCard` et couleurs de palier inchangés.

**Fichiers** : `app/villes/page.tsx`, `app/[locale]/cities/page.tsx`, `components/VillesSearch.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 3 fichiers : 0 problème. Captures playwright `/villes` et `/en/cities` 1440 et 390 px (+ panneau de filtres ouvert), `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Info-bulle de survol de `FranceHeatmap` (`glass-strong`).
2. `components/ui/Badge.tsx` / `Button.tsx` variante `secondary` (encore blanche à filet gris, partout).
3. Hub `/avis` (FR) + EN `/reviews`.

## 2026-11-19 ~03:00 UTC — hub `/avis` (FR) + EN `/reviews`

**Surface** : le hub « Avis et notes des villes ». Avant : **une seule section blanche** sans aucune bande (titre noir, badges gris, cartes `Card` à filet gris, listes top 20 / flop 10 en lignes grises à note nue, CTA à liseré gauche, `<details>` à filet, cartes « Aller plus loin » à filet).

**Changé** : 7 sections — hero `.bg-aurora` + `EmojiBadge` ⭐ + titre `.gradient-text`, stats en pilules pastel indigo / rose / cyan, carte de recherche blanche à liseré dégradé (bouton `grad-head-5`, secondaire aqua) ; critères en bande `band-indigo` (8 tuiles blanches à pastille emoji, `toneFor`) ; top 20 en `band-sky` et flop 10 en `band-pink` (rangs en pastilles, podium `grad-head-1`, notes en pilules point de palier + note) ; CTA « Noter votre ville » en `band-bold` (seul de la page) ; index A → Z en `band-lilac` (`<details>` à bandeau `grad-head-4`) ; « Aller plus loin » en `band-aqua` (cartes blanches à anneau teinté en rotation). Copie, tri, couleurs de palier inchangés ; `Card`/`Badge` plus importés.

**Fichiers** : `app/avis/page.tsx`, `app/[locale]/reviews/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 2 fichiers : 0 problème (avant/après). Captures playwright `/avis` et `/en/reviews` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Info-bulle de survol de `FranceHeatmap` (`glass-strong`).
2. `components/ui/Badge.tsx` (`default`) / `Button.tsx` (`secondary`) : encore blancs à filet gris, partout.
3. Pages `/methode` (FR) + EN `/methodology`.

## 2026-11-19 ~11:00 UTC — primitives partagées `Badge` + `Button` (`components/ui/`)

**Surface** : les deux primitives UI de tout le site (≈ 323 `<Badge>` par défaut, 85 `accent`, 24 `<Button>`, FR + EN). Avant : badge par défaut gris (`--bg-elevated`, filet gris, texte secondaire — illisible si posé dans une `.band-bold`, où le texte devient blanc), `accent` en indigo pâle plat, `subtle` gris ; bouton primaire indigo uni, secondaire gris à filet gris.

**Changé** : Badge — `default` en puce pastel indigo → lilas, encre fixe `#3730A3` (≈ 9:1, lisible même en bande vive) ; `accent` en pilule dégradée indigo → rose, texte blanc semi-gras ; `subtle` en étiquette aqua (`#155E75` sur `#E0F7FB`) ; `success/warning/danger` inchangés (sémantiques). Button — `primary` en dégradé indigo → violet ; `secondary` blanc à anneau indigo, texte indigo ; `ghost` survol indigo pâle. Navbar : bouton blanc forcé reçoit `!bg-none` pour ne pas hériter du dégradé.

**Fichiers** : `components/ui/Badge.tsx`, `components/ui/Button.tsx`, `components/Navbar.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 3 fichiers : 1 erreur Navbar (setState-in-effect l. 340) identique avant/après. Captures playwright `/villes/lyon`, `/classements/sans-voiture`, `/quitter`, 404 à 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Info-bulle de survol de `FranceHeatmap` (`glass-strong`).
2. Pages `/methode` (FR) + EN `/methodology`.
3. Hub `/comparer` (FR) + EN `/compare`.

## 2026-11-20 ~03:00 UTC — pages méthodologie (FR `/methode` + EN `/methodology`)

**Surface** : gabarit des deux pages méthode. Avant : FR — hero sur `AmbientBackground`, toutes les sections dans un seul conteneur (une seule bande), cartes `Card` à filet gris, tableaux `glass` à en-tête gris, coches `emerald-600` et puces `amber-400` (couleurs de palier en décoration), CTA blanc à liseré ; EN — un seul bloc blanc de listes à puces « · ».

**Changé** : hero `.bg-aurora` + `EmojiBadge` 🔍 + titre `.gradient-text` + pilules pastel ; FR — 8 sections : principes `band-indigo` (pastilles d'icône `grad-head-*`), formule `band-sky` (bandeau `grad-head-0`), calibration `band-pink` (bandeaux Étape 1/2 `grad-head-5`/`-4`, exemples en encarts teintés), sources `band-aqua` (en-tête `grad-head-0`, poids en pilules indigo, coches cyan), profils propriétaires `band-lilac` (en-tête `grad-head-4`, clés en étiquettes lilas), limites `band-indigo` (6 cartes numérotées), CTA `band-bold`. EN — 7 sections : axes en cartes à emoji (`band-indigo`), pipeline en 3 cartes à bandeau (`band-sky`), score global (`band-pink`, puces numérotées), sources (`band-aqua`), « don't do » (`band-lilac`), liens en `band-bold`. Copie inchangée.

**Fichiers** : `app/methode/page.tsx`, `app/[locale]/methodology/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 2 fichiers : 0 problème. Captures playwright `/methode` et `/en/methodology` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Info-bulle de survol de `FranceHeatmap` (`glass-strong`).
2. `components/StaticPageCrossLink.tsx` (encore blanc à filet gris, bas de toutes les pages statiques).
3. Hub `/comparer` (FR) + EN `/compare`.

## 2026-11-20 ~11:00 UTC — `FranceHeatmap` : info-bulle + puces d'axe (accueil FR/EN, `/en/map`)

**Surface** : la carte de France de l'accueil (plus fort trafic) et de l'EN `/map`. Avant : info-bulle `glass-strong` translucide, note en texte de couleur de palier (lime/ambre < 4,5:1 sur blanc), barres sur gris ; puces d'axe blanches translucides à filet gris, actif indigo uni ; bascule Villes/Régions grise. Bug : la position de l'info-bulle était calculée en % d'un bloc qui inclut aussi la bande DROM → carte décalée vers le bas, et sur téléphone elle débordait à gauche de l'écran.

**Changé** : info-bulle blanche à bandeau `grad-head-5` (nom, région, population en blanc), note dans une pastille blanche à point de palier + encre sombre, axe en étiquette translucide, axes à emoji sur rail `#EEF2FF`, « Voir la fiche » en pilule dégradée ; boîte de positionnement `relative` ajustée au seul SVG ; au toucher, carte centrée horizontalement au-dessus/au-dessous du point. Puces d'axe blanches à anneau indigo, active en dégradé indigo → violet (`aria-pressed`) ; bascule Villes/Départements/Régions en piste indigo pâle, active en dégradé rose. Copie et couleurs de palier inchangées.

**Fichiers** : `components/FranceHeatmap.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 1 erreur (set-state-in-effect l. 226) identique avant/après. Captures playwright `/` et `/en` 1440 et 390 px (tactile émulé), info-bulle Lyon ouverte, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `components/StaticPageCrossLink.tsx` (encore blanc à filet gris, bas des pages statiques).
2. Hub `/comparer` (FR) + EN `/compare`.
3. `components/DromStrip.tsx` : tuiles « Outre-mer » à texte de palier sur fond sombre (vérifier contraste).

## 2026-11-21 ~03:00 UTC — FAQ (FR `/faq` + EN `/faq`) + bloc partagé `StaticPageCrossLink`

**Surface** : la page FAQ des deux locales et le bloc « Ailleurs sur MaVilleIdéale » (bas de `/faq`, `/outils`, `/glossaire`, `/calendrier-immobilier`, `/methode`). Avant : FAQ FR en en-tête blanc à filet gris, six rubriques sur le canevas en cartes à filet gris, CTA indigo pâle, liens en boutons gris ; EN en un seul bloc blanc ; cross-link blanc à cartes grises.

**Changé** : hero `.bg-aurora` + `EmojiBadge` ❓ + titre `.gradient-text` ; FR — puces d'ancre vers les 6 rubriques (pastels indigo / rose / cyan, sans JS), une bande par rubrique (indigo, sky, pink, aqua, lilac, indigo) avec pastille emoji et « Rubrique N / 6 », questions en cartes blanches à pastille « Q » `grad-head-*` ; CTA contact + 3 liens en `band-bold` (seul de la page). EN — questions en `band-indigo`, même cartes, ligne de compteurs en pilule. Cross-link en `band-lilac`, cartes blanches à pastille emoji et anneau teinté en rotation. Copie et JSON-LD inchangés.

**Fichiers** : `app/faq/page.tsx`, `app/[locale]/faq/page.tsx`, `components/StaticPageCrossLink.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 3 fichiers : 0 problème. Captures playwright `/faq`, `/en/faq`, `/outils` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `/outils` : en-tête blanc à filet gris + grille d'outils sur canevas.
2. `/calendrier-immobilier` : en-tête blanc à filet + mois en cartes grises.
3. `/glossaire` : en-tête blanc + sections sans bande (1 300 lignes, découpage par lettre).

## 2026-11-21 ~11:00 UTC — hub Outils (FR `/outils` + EN `/tools`)

**Surface** : les deux hubs d'outils. Avant : en-tête blanc à filet gris + badge, 20 (FR) / 13 (EN) outils en une seule grille de cartes à filet gris sur le canevas (une seule bande), clé React `href` en double (`/city-match` ×2).

**Changé** : nouveau composant serveur partagé `components/ToolsHub.tsx` — hero `.bg-aurora` + `EmojiBadge` 🧰 + titre `.gradient-text`, puces d'ancre pastel vers chaque famille (sans JS) ; outils regroupés par famille (FR : Trouver ma ville / Budget et simulateurs / Comparer et explorer / Références ; EN : Find / Budget / Compare), une bande par famille (indigo, pink, sky, aqua → cross-link lilas), cartes blanches à anneau teinté indigo/rose/cyan en rotation, pastille emoji, appel coloré ; grille 3 colonnes en lg. Ordre de la liste source et ItemList JSON-LD inchangés ; copie des outils inchangée (titres de familles ajoutés).

**Fichiers** : `components/ToolsHub.tsx`, `app/outils/page.tsx`, `app/[locale]/tools/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 3 fichiers : 0 problème. Captures playwright `/outils` et `/en/tools` 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `/calendrier-immobilier` : en-tête blanc à filet + mois en cartes grises.
2. `/glossaire` : en-tête blanc + sections sans bande (1 300 lignes, découpage par lettre).
3. Hub `/comparer` (FR) + EN `/compare`.

## 2026-11-22 ~03:00 UTC — calendrier immobilier (FR `/calendrier-immobilier` + EN `/property-calendar`)

**Surface** : les deux pages calendrier. Avant : en-tête blanc à filet gris, légende et 12 mois en cartes grises sur le canevas (une seule bande), notes 1-5 en texte `-400` sur fond `/15` (jaune/lime illisibles, < 4,5:1), liens en boutons gris.

**Changé** : nouveau composant serveur partagé `components/PropertyCalendar.tsx` — hero `.bg-aurora` + `EmojiBadge` 📅 + titre `.gradient-text` + puces d'ancre vers les 12 mois (sans JS) ; vue d'ensemble `band-white` (légende sur encart lilas + tableau 12 × 4 à en-tête `grad-head-0`, mois liés aux ancres) ; un trimestre par bande (indigo, pink, sky, aqua), mois en cartes blanches à bandeau `grad-head-*` en rotation, actions en tuiles à pastille emoji ; liens en `band-bold` ; cross-link lilas (FR). Notes 1-5 en pastel de palier + encre foncée (AA). Données et copie inchangées.

**Fichiers** : `components/PropertyCalendar.tsx`, `app/calendrier-immobilier/page.tsx`, `app/[locale]/property-calendar/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 3 fichiers : 0 problème. Captures playwright FR/EN 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. `/glossaire` : en-tête blanc + sections sans bande (1 300 lignes, découpage par lettre).
2. `components/DromStrip.tsx` : tuiles « Outre-mer » (vérifier contraste du texte de palier).
3. Hubs `/comparer-departements` + `/comparer-regions` (FR/EN).

## 2026-11-22 ~11:00 UTC — glossaire (FR `/glossaire` + EN `/glossary`)

**Surface** : les deux glossaires (267 termes / 30 rubriques FR, 32 / 5 EN). Avant : en-tête blanc à filet gris + badge, sommaire en carte grise, toutes les rubriques sur le canevas (une seule bande), termes en cartes à filet gris.

**Changé** : nouveau composant serveur partagé `components/GlossaryView.tsx` — hero `.bg-aurora` + `EmojiBadge` 📖 + titre `.gradient-text`, pilule compteurs, sommaire en puces d'ancre pastel (`#sommaire`, sans JS) ; une bande par rubrique (indigo, pink, sky, aqua, lilac en rotation), pastille emoji + « Rubrique N / 30 », termes en cartes blanches 2 colonnes (md) à anneau teinté et liseré dégradé peint en fond (dl valide : dt/dd seuls), lien « Retour aux rubriques ». Ancres `#section-N`, JSON-LD et copie inchangés ; espace perdue « 267termes » corrigée. DromStrip (candidat précédent) était déjà en « Couleurs ».

**Fichiers** : `components/GlossaryView.tsx`, `app/glossaire/page.tsx`, `app/[locale]/glossary/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 3 fichiers : 0 problème. Captures playwright FR/EN 1440 et 390 px (hero + rubrique 2), `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Hubs `/comparer-departements` + `/comparer-regions` (FR/EN).
2. Hub `/comparer` (FR) + EN `/compare`.
3. `/methode` (FR/EN) : vérifier en-tête et sections.

## 2026-11-23 ~03:00 UTC — hubs comparateurs départements + régions (FR `/comparer-departements`, `/comparer-regions` + EN `/compare-departments`, `/compare-regions`)

**Surface** : les quatre hubs de duels. Avant : en-tête blanc, départements en cartes grises par région sur le canevas (une seule bande), pastilles grises ; régions en cartes `Card` + `Badge`, combinaisons en pastilles grises, cross-link en carte blanche. FR départements affichait « 390duels » (espace JSX perdue).

**Changé** : nouveau composant serveur partagé `components/AreaDuelsHub.tsx` (`DepartmentDuelsHub`, `RegionDuelsHub`) — hero `.bg-aurora` + `EmojiBadge` + titre `.gradient-text` ; départements : puces d'ancre pastel vers les 13 régions (sans JS), une bande par région (rotation indigo/pink/sky/aqua/lilac), pastille emoji régionale + « N duels », duels en pastilles blanches à anneau teinté et « vs » rose. Régions : prioritaires en `band-indigo` (cartes blanches à bandeau `grad-head-*`), combinaisons en `band-sky` (pastilles blanches), cross-link en `band-bold` (seul de la page). Copie, métadonnées, JSON-LD et URL inchangés.

**Fichiers** : `components/AreaDuelsHub.tsx`, `app/comparer-departements/page.tsx`, `app/comparer-regions/page.tsx`, `app/[locale]/compare-departments/page.tsx`, `app/[locale]/compare-regions/page.tsx`.

**Contrôles** : `npm ci`, `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` des 5 fichiers : 0 erreur (2 warnings préexistants `no-unused-expressions` dans `pairsByRegion`). Captures playwright des 4 pages 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages paires `/comparer-departements/[pair]` + `/comparer-regions/[pair]` (FR/EN, 468 pages).
2. Hub `/comparer` (FR) + EN `/compare`.
3. `/methode` (FR/EN) : vérifier en-tête et sections.

## 2026-11-23 ~11:00 UTC — pages paires départements (FR `/comparer-departements/[pair]` + EN `/compare-departments/[pair]`)

**Surface** : les ≈ 390 pages de duel × 2 locales. Avant : en-tête texte nu sur le canevas, tableau et listes en `Card` à filet gris (une seule bande), notes en texte `scoreHex` -400/-500 sur blanc (lime/ambre < 4,5:1).

**Changé** : nouveau composant serveur partagé `components/DepartmentDuelView.tsx` — hero `.bg-aurora` + `EmojiBadge` ⚖️ + titre `.gradient-text` + tableau d'affichage des deux scores globaux (« vs » rose) ; duel critère par critère en `band-white` (en-tête `grad-head-0`, lignes zébrées, ligne globale teintée, notes en pastille de palier pastel + encre -700, AA) ; meilleures villes en `band-indigo` (cartes à bandeau `grad-head-1`/`-2`, rangs en pastilles rose/cyan) ; « Aller plus loin » en `band-bold`. Copie, métadonnées, JSON-LD inchangés.

**Fichiers** : `components/DepartmentDuelView.tsx`, `app/comparer-departements/[pair]/page.tsx`, `app/[locale]/compare-departments/[pair]/page.tsx`.

**Contrôles** : `npx tsc --noEmit` propre, `npm run integrity` vert, `npx eslint` : 0 erreur (2 warnings préexistants `allPairs`). Captures playwright `ain-vs-allier` FR/EN 1440 et 390 px, `scrollWidth` = viewport. `npm run build` non lancé.

**Prochaines surfaces candidates**
1. Pages paires `/comparer-regions/[pair]` (FR/EN, 478/435 lignes) — réutiliser `DepartmentDuelView` si la structure le permet.
2. Hub `/comparer` (FR) + EN `/compare`.
3. `/methode` (FR/EN) : vérifier en-tête et sections.

## 2026-11-25 ~19:15 UTC — guides « A vs B » : tableau « Le duel en chiffres » (FR `/guides/[slug]` + EN `/guides/[slug]`)

**Surface** : les 41 guides FR `*-vs-*` à deux villes (meilleur CTR du site, 2,4 %) et leurs jumeaux EN. Avant : le lecteur devait lire l'intro puis la table des matières pour voir le verdict ; les tableaux markdown ne s'affichent pas dans le gabarit guide.

**Changé** : nouveau composant serveur `components/VersusScoreboard.tsx` (zéro JS) placé avant la table des matières : notes globales rendues des deux villes (couleur de palier), verdict une ligne, 8 critères en tableau 3 colonnes lisible à 390 px (gagnant en pastille indigo), légende du sens de la note, lien vers `/comparer/<paire>` (ou `/compare/`) et fiches villes. Notes lues via `CITIES_SEED` (valeurs rendues). Garde : ne s'affiche que si le slug « a-vs-b » correspond aux deux premières villes liées.

**Contrôles** : `npx tsc --noEmit` propre, `npm run integrity` vert, eslint du composant propre. Pas de capture ni de build (cloud).

**Prochaines surfaces** : pages paires `/comparer-regions/[pair]`, hub `/comparer` + EN `/compare`, `/classements/*` (verdict en haut).

## 2026-11-28 ~19:15 UTC — paires de villes : verdict dès l'en-tête (FR `/comparer/[pair]` + EN `/compare/[pair]`)

**Surface** : les ≈ 720 paires (gabarit au CTR de 3,4 %). Avant : le verdict n'était lisible qu'en bas du bloc animé (~2 s), rien à l'écran d'ouverture sur téléphone.

**Changé** : composant serveur `components/PairVerdict.tsx` sous le titre — « X devance Y : 7,1 contre 6,9 », axes gagnés par chaque ville (écart ≥ 0,3, 3 max), loyer T2 si connu, légende du sens de la note, ancres `#duel` / `#profils`, liens vers les deux fiches. Notes lues via `CITIES_SEED` (valeurs rendues). Palette indigo/rose, 0 JS, 0 dépendance.

**Contrôles** : `npx tsc --noEmit` propre, `npm run integrity` vert, rendu `renderToStaticMarkup` Lyon/Bordeaux FR et EN vérifié. Pas de build ni de capture (cloud).

**Prochaines surfaces** : `/classements/*` (verdict en haut), hub `/comparer` + EN `/compare`, triplets `TripletView`.

## 2026-12-02 ~19:15 UTC — `/classements/[slug]` + EN `/rankings/[slug]` : bloc « En bref »

**Surface** : les 19 classements × 2 locales (CTR 2,4 %). Avant : le lecteur devait descendre sous le chapô pour voir qui est premier.
**Changé** : composant serveur `components/RankingVerdict.tsx` dans le hero (zéro JS) — top 3 cliquable avec les notes du classement, ex æquo en tête annoncé, légende « 10 = meilleur », boutons « Voir tout le classement » (`#classement-complet`), « Comparer A et B » (si la paire existe), « Vous y vivez ? Donnez votre avis » (`#discussions`).
**Contrôles** : `tsc` propre, `integrity` vert, rendu `renderToStaticMarkup` budget FR / famille EN vérifié. Pas de build ni capture (cloud).
**Suite** : hub `/comparer` + EN `/compare`, triplets `TripletView`, quartiers.

## 2026-12-05 ~19:15 UTC — hub `/comparer` + EN `/compare` : cartes de duel avec notes

**Surface** : hub des comparaisons (CTR 3,4 %, pos. 9,9). Avant : les duels populaires n'étaient que deux noms ; le visiteur devait ouvrir la paire pour voir qui l'emporte.
**Changé** : composant serveur `components/DuelCard.tsx` (zéro JS) : note globale rendue de chaque ville en couleur de palier, pastille « devant » (lecteurs d'écran inclus), « Voir le duel → », phrase de légende (10 = meilleur). Branché sur FR (50 duels) et EN (≤ 120). Notes via `CITIES_SEED` (rendues).
**Contrôles** : `tsc` propre, `integrity` vert, rendu `renderToStaticMarkup` FR/EN vérifié. Pas de build ni capture (cloud).
**Suite** : triplets `TripletView`, quartiers, `/avis`.

## 2026-12-29 ~19:00 UTC — cartes 3D : `/carte` refaite, relief des départements, frise climat

**Surface** : vue 3D de `/carte` (demande du propriétaire). Avant : carte inclinée à l'envers (le nord vers le lecteur), rectangles plats couchés, hauteurs toutes pareilles, contour d'une cinquantaine de points.
**Changé** : moteur WebGL2 maison `components/france3d/` (aucune dépendance, 14 Ko de contours compressés, chargé à la demande, dessine seulement quand quelque chose bouge). `/carte` : colonnes par ville, volumes par département et par région. Nouveau bloc « La France en relief » (`components/ReliefFrance.tsx`) sur `/departements`, EN `/departments` et EN `/map`. `/climat-2040-timelapse` : bascule 2D/3D, et fond vert foncé remplacé par l'indigo des autres cartes.
**Règles** : les hauteurs vont de la plus petite à la plus grande valeur, pas de zéro, et la page le dit ; les départements sans donnée DVF restent gris ; listes et valeurs lisibles sans la 3D ; message de repli sans WebGL ; `prefers-reduced-motion` respecté.
**Suite** : la même vue pour une seule région si elle est utilisée.
