/**
 * Programmes Awin (éditeur 2903693, espace publicitaire mavilleideale.fr).
 *
 * Un programme n'est affiché que si `joined: true`, c'est-à-dire accepté par
 * l'annonceur dans l'interface Awin : un lien vers un programme en attente
 * redirige bien, mais ne rapporte rien. Candidatures envoyées le 2026-11-25,
 * état relu dans Awin le 2026-12-23 : HomeServe, SeDomicilier et Tiqets acceptés ; refusés et
 * retirés d'ici : Hiscox, Appart'City, SNCF Connect, lastminute.com, Camping and Co ;
 * Rent A Car fermé.
 * Booking.com n'est plus sur Awin (programme fermé le 2026-06-30) ;
 * Tiqets (mid 7437) accepté le 2026-12-23 : liens par ville dans `lib/tiqets.ts`.
 * Leonardo Hotels accepté aussi, mais écarté : paiement à 422 jours en moyenne.
 * Viator (mid 7222) : candidature envoyée le 2026-12-22, à ajouter ici si elle est
 * acceptée ; pages en français uniquement, pas de code promo ;
 * passer `joined` à true au fur et à mesure des acceptations
 * (ui.awin.com → Annonceurs → Mes programmes).
 *
 * Pas de script Awin (MasterTag, Convert-a-Link) : la politique de
 * confidentialité promet zéro traceur tiers sur le site. Les liens `cread.php`
 * suffisent, Awin ne pose ses cookies qu'après le clic, sur son propre domaine.
 */

export const AWIN_PUBLISHER_ID = "2903693";

export type AwinPlacement = "installation" | "vacances" | "entreprise";

export interface AwinProgramme {
  mid: number;
  name: string;
  joined: boolean;
  placement: AwinPlacement;
  /** Intitulé du lien, à l'infinitif ou nominal, sans superlatif. */
  label: string;
  /** Une phrase factuelle sur ce que fait le service. */
  blurb: string;
  /** Réservé aux destinations de montagne (`activityFitness(city, "montagne") >= 5`). */
  mountainOnly?: boolean;
}

export const AWIN_PROGRAMMES: AwinProgramme[] = [
  // Installation : check-list « s'installer à… »
  { mid: 126967, name: "AnyVan", joined: false, placement: "installation", label: "Devis de déménagement AnyVan", blurb: "Déménageurs et transport de meubles, devis en ligne." },
  { mid: 48701, name: "Ohm Énergie", joined: false, placement: "installation", label: "Ouvrir son contrat d'électricité avec Ohm Énergie", blurb: "Fournisseur d'électricité, souscription en ligne." },
  { mid: 19021, name: "LesFurets", joined: false, placement: "installation", label: "Comparer les assurances habitation sur LesFurets", blurb: "Comparateur d'assurances habitation et auto." },
  { mid: 30641, name: "HomeServe", joined: true, placement: "installation", label: "Dépannage maison HomeServe", blurb: "Plomberie, électricité, serrurerie : contrats d'assistance et dépannages." },
  // Vacances : pages /vacances
  { mid: 67556, name: "Holidu", joined: false, placement: "vacances", label: "Locations de vacances sur Holidu", blurb: "Comparateur de locations de vacances." },
  { mid: 116941, name: "Gites.fr", joined: false, placement: "vacances", label: "Gîtes sur Gites.fr", blurb: "Gîtes et maisons de vacances en France." },
  { mid: 13329, name: "Les Castels", joined: false, placement: "vacances", label: "Campings Les Castels", blurb: "Collection de campings en France." },
  // Candidature envoyée le 2026-12-22
  { mid: 13143, name: "Montagne Vacances", joined: false, placement: "vacances", label: "Séjours sur Montagne Vacances", blurb: "Locations et séjours à la montagne.", mountainOnly: true },
  // Entreprise : guides pour indépendants et créateurs (AWIN_BUSINESS_GUIDES).
  // Avis clients globalement bons, mais plaintes répétées sur la résiliation : garder la mise en garde.
  { mid: 24149, name: "SeDomicilier", joined: true, placement: "entreprise", label: "Domicilier son entreprise avec SeDomicilier", blurb: "Adresse de siège social, contrat en ligne. Avant de signer, vérifiez la durée d'engagement et les conditions de résiliation." },
];

/** Guides où une adresse d'entreprise répond à la question du lecteur. */
export const AWIN_BUSINESS_GUIDES = new Set([
  "auto-entrepreneur-choisir-sa-ville-france-2026",
  "devenir-freelance-en-province-quelles-villes-france-2026",
  "meilleures-villes-coworking-freelance-ecosysteme-2025",
  "meilleures-villes-creer-entreprise-startup-france-2025",
  "meilleures-villes-entrepreneurs-startups-france-2026",
  "meilleures-villes-freelances-independants-france-2026",
]);

/**
 * Lien de suivi Awin. `clickref` = emplacement + ville, lisible dans les rapports Awin.
 * `destination` : page précise du site de l'annonceur (sinon sa page d'accueil).
 */
export function awinLink(mid: number, clickref: string, destination?: string): string {
  const url = new URL("https://www.awin1.com/cread.php");
  url.searchParams.set("awinmid", String(mid));
  url.searchParams.set("awinaffid", AWIN_PUBLISHER_ID);
  url.searchParams.set("clickref", clickref.slice(0, 50));
  if (destination) url.searchParams.set("ued", destination);
  return url.toString();
}

export function activeAwinProgrammes(placement: AwinPlacement, opts: { mountain?: boolean } = {}): AwinProgramme[] {
  return AWIN_PROGRAMMES.filter(
    (p) => p.joined && p.placement === placement && (!p.mountainOnly || opts.mountain),
  );
}
