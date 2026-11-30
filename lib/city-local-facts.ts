/**
 * Faits propres à une ville, affichés dans le bloc « En bref : vivre à X » de la fiche
 * (`app/villes/[slug]/CityProfile.tsx`) et repris dans la réponse FAQ « Fait-il bon vivre à X ? »
 * (`lib/city-faq.ts`, donc aussi dans le JSON-LD FAQPage).
 *
 * Pourquoi : le bloc « En bref » est généré des scores pour les 593 fiches ; deux fiches s'y
 * ressemblent. Les villes qui ont déjà de la traction (docs/seo/cibles.md § 5) reçoivent ici,
 * une par run de la routine 2/4, 3 faits vérifiables qui ne sortent d'aucun gabarit.
 *
 * Règles : zéro import (le module reste lisible par n'importe quel composant) ; chaque fait est
 * recoupé par deux sources publiques et résumé avec nos mots ; `source` est un nom lisible
 * par un humain, jamais un chemin du dépôt ; aucun score ni loyer ici (ceux-là viennent de
 * `CITIES_SEED` / `HOUSING`, valeurs rendues) ; FR et EN disent la même chose.
 */
export interface CityLocalFact {
  fr: string;
  en: string;
  source: string;
}

export const CITY_LOCAL_FACTS: Record<string, CityLocalFact[]> = {
  // 2026-11-25 — /villes/nantes : 2 713 impressions, position 14,3, CTR 0,59 % (Search Console 90 j).
  nantes: [
    {
      fr: "Bus, tramways et navettes fluviales sont gratuits tous les samedis et dimanches depuis le 24 avril 2021 (hors navette aéroport), pour les habitants comme pour les visiteurs.",
      en: "Buses, trams and river shuttles have been free every Saturday and Sunday since 24 April 2021 (airport shuttle excluded), for residents and visitors alike.",
      source: "Nantes Métropole",
    },
    {
      fr: "Première ville de France à avoir remis le tramway en service, dès janvier 1985 : ses trois lignes structurent la vie sans voiture, et deux nouvelles (6 et 7, vers Saint-Herblain et La Chapelle-sur-Erdre) sont annoncées pour fin 2027.",
      en: "The first French city to bring the tram back, in January 1985; its three lines are the backbone of car-free living, and two more (lines 6 and 7, to Saint-Herblain and La Chapelle-sur-Erdre) are scheduled for late 2027.",
      source: "Semitan, Nantes Métropole",
    },
    {
      fr: "Désignée Capitale verte de l'Europe 2013 par la Commission européenne, saluée pour ses transports et sa trame de parcs et de cours d'eau.",
      en: "Named European Green Capital 2013 by the European Commission, cited for its transport policy and its network of parks and waterways.",
      source: "Commission européenne",
    },
  ],
  // 2026-11-26 — /villes/rennes : 3 027 impressions toutes pages ; « vivre à rennes » pos. 19, « rennes avis » pos. 9.
  rennes: [
    {
      fr: "Rennes a ouvert son métro automatique en mars 2002 (ligne a, Kennedy – La Poterie) ; la ligne b, de Saint-Jacques-Gaîté à Cesson-Viasilva, roule depuis le 20 septembre 2022.",
      en: "Rennes opened its driverless metro in March 2002 (line a, Kennedy – La Poterie); line b, from Saint-Jacques-Gaîté to Cesson-Viasilva, has run since 20 September 2022.",
      source: "STAR, Rennes Métropole",
    },
    {
      fr: "Le marché des Lices, tenu chaque samedi matin depuis 1622 (400 ans fêtés en 2022), réunit plus de 250 producteurs et commerçants ; il est souvent présenté comme le deuxième marché alimentaire de France.",
      en: "The Marché des Lices, held every Saturday morning since 1622 (400th anniversary in 2022), gathers more than 250 producers and traders and is often described as France's second-largest food market.",
      source: "Tourisme Bretagne, Ville de Rennes",
    },
    {
      fr: "La ligne b est la première au monde à utiliser le système Cityval de Siemens : deux lignes automatiques se croisent désormais au centre (Sainte-Anne, Gares), ce qui permet de vivre sans voiture dans la plupart des quartiers.",
      en: "Line b is the world's first to run on Siemens' Cityval system; two driverless lines now cross in the centre (Sainte-Anne, Gares), which makes car-free living realistic in most districts.",
      source: "Rennes Métropole, Siemens Mobility",
    },
  ],
  // 2026-11-26 — /villes/ile-de-re : 1 949 impressions, 73 clics (1re ville de cibles.md § 5).
  "ile-de-re": [
    {
      fr: "L'île est reliée au continent depuis le 19 mai 1988 par un pont d'environ 2,9 km au départ de La Rochelle : on y vit à l'année sans bateau, mais l'accès en voiture est soumis à une écotaxe.",
      en: "The island has been linked to the mainland since 19 May 1988 by a bridge of about 2.9 km from La Rochelle: you can live there year-round without a boat, but driving across carries an eco-toll.",
      source: "Département de la Charente-Maritime, Destination Île de Ré",
    },
    {
      fr: "Les fortifications de Vauban de Saint-Martin-de-Ré sont inscrites au patrimoine mondial de l'Unesco depuis juillet 2008, dans le réseau des sites majeurs de Vauban.",
      en: "Vauban's fortifications at Saint-Martin-de-Ré have been on the UNESCO World Heritage List since July 2008, as part of the Major Sites of Vauban.",
      source: "Unesco, Destination Île de Ré",
    },
    {
      fr: "L'île compte dix villages reliés par un réseau de pistes cyclables séparées de la circulation : le vélo y est le moyen de déplacement du quotidien, et la population est multipliée l'été.",
      en: "The island's ten villages are linked by cycle paths separated from traffic: cycling is the everyday way to get around, and the population swells several times over in summer.",
      source: "Destination Île de Ré",
    },
  ],
  // 2026-11-26 — /villes/amboise : 891 impressions, 35 clics.
  amboise: [
    {
      fr: "Léonard de Vinci s'y installe à l'automne 1516, à l'invitation de François Ier, au manoir du Cloux (l'actuel Clos Lucé), où il meurt le 2 mai 1519 ; sa tombe se trouve dans la chapelle Saint-Hubert du château.",
      en: "Leonardo da Vinci moved here in autumn 1516, at François I's invitation, to the manor of Cloux (today's Clos Lucé), where he died on 2 May 1519; his tomb lies in the château's Saint-Hubert chapel.",
      source: "Château royal d'Amboise, Clos Lucé",
    },
    {
      fr: "Le château royal, palais des rois de France à la Renaissance et résidence favorite de François Ier, domine la ville et la Loire.",
      en: "The royal château, palace of the French kings during the Renaissance and François I's favourite residence, overlooks the town and the Loire.",
      source: "Château royal d'Amboise, France.fr",
    },
    {
      fr: "La ville est dans le Val de Loire inscrit au patrimoine mondial de l'Unesco en 2000 (environ 280 km de Sully-sur-Loire à Chalonnes) et sur l'itinéraire de la Loire à Vélo.",
      en: "The town sits within the Loire Valley stretch listed by UNESCO in 2000 (about 280 km from Sully-sur-Loire to Chalonnes) and on the Loire à Vélo cycle route.",
      source: "Unesco, Office de tourisme Amboise Val de Loire",
    },
  ],
  // 2026-11-26 — /villes/narbonne : 1 520 impressions, 34 clics ; « vivre à narbonne ou perpignan » pos. 4,7.
  narbonne: [
    {
      fr: "Fondée en 118 av. J.-C. sous le nom de Narbo Martius, c'est la première colonie romaine de Gaule et hors d'Italie ; la voie Domitienne en est encore visible place de l'Hôtel-de-Ville.",
      en: "Founded in 118 BC as Narbo Martius, it was the first Roman colony in Gaul and outside Italy; a stretch of the Via Domitia is still visible on the town-hall square.",
      source: "Ville de Narbonne, Narbo Via",
    },
    {
      fr: "Le musée Narbo Via, dessiné par Foster + Partners et consacré à la Narbonne antique, a ouvert le 19 mai 2021.",
      en: "Narbo Via, the Foster + Partners-designed museum of Roman Narbonne, opened on 19 May 2021.",
      source: "Préfecture de la région Occitanie, ministère de la Culture",
    },
    {
      fr: "Le canal de la Robine traverse le centre-ville : il fait partie du canal du Midi, inscrit au patrimoine mondial de l'Unesco en 1996, et rejoint la Méditerranée à Port-la-Nouvelle.",
      en: "The Canal de la Robine runs through the town centre; it is part of the Canal du Midi World Heritage site (UNESCO, 1996) and reaches the Mediterranean at Port-la-Nouvelle.",
      source: "Unesco, ministère de la Culture",
    },
  ],
  // 2026-11-28 — /villes/marseille : 1 274 impressions, 29 clics (cibles.md § 5).
  marseille: [
    {
      fr: "Fondée vers 600 av. J.-C. par des Grecs venus de Phocée sous le nom de Massalia, Marseille revendique le titre de plus ancienne ville de France ; le Vieux-Port occupe toujours la calanque du Lacydon où la cité est née.",
      en: "Founded around 600 BC by Greeks from Phocaea as Massalia, Marseille claims to be France's oldest city; the Old Port still fills the Lacydon inlet where it began.",
      source: "Ville de Marseille, Odysseum (Éducation nationale)",
    },
    {
      fr: "Le parc national des Calanques, créé par décret le 18 avril 2012, est le premier parc national d'Europe à la fois terrestre, marin et périurbain : ses criques commencent dans les quartiers sud de la ville.",
      en: "Calanques National Park, created by decree on 18 April 2012, is Europe's first national park that is at once land-based, marine and peri-urban: its coves begin in the city's southern districts.",
      source: "Parc national des Calanques, Journal officiel",
    },
    {
      fr: "Le Mucem, premier musée national transféré de Paris vers une autre ville, a ouvert le 7 juin 2013 sur le môle J4, l'année où Marseille était Capitale européenne de la culture.",
      en: "The Mucem, the first national museum moved out of Paris, opened on 7 June 2013 on the J4 pier, the year Marseille was European Capital of Culture.",
      source: "Mucem, France.fr",
    },
  ],
  // 2026-11-28 — /villes/dinard : 1 258 impressions, 25 clics ; guide dinard-vs-saint-malo du 27/11.
  dinard: [
    {
      fr: "Environ 400 villas et hôtels de la Belle Époque (407 recensés) sont protégés depuis 2000 par une zone de protection du patrimoine : c'est l'un des ensembles balnéaires les plus fournis de France.",
      en: "About 400 Belle Époque villas and hotels (407 listed) have been protected since 2000 by a heritage conservation zone, one of the largest seaside ensembles in France.",
      source: "Dinard Côte d'Émeraude Tourisme, Paris Zigzag",
    },
    {
      fr: "Le Festival du film britannique (devenu britannique et irlandais) s'y tient chaque automne depuis 1989 ; l'édition 2026 était programmée du 7 au 11 octobre.",
      en: "The British (now British and Irish) Film Festival has been held here every autumn since 1989; the 2026 edition was scheduled for 7-11 October.",
      source: "Festival du film de Dinard, Tourisme Bretagne",
    },
    {
      fr: "Saint-Malo est à 10 minutes en vedette (Compagnie Corsaire, liaison assurée depuis 1904, de fin mars à début novembre), et l'usine marémotrice de la Rance, inaugurée le 26 novembre 1966, relie aussi les deux rives par la route.",
      en: "Saint-Malo is a 10-minute boat ride away (Compagnie Corsaire, running since 1904, late March to early November), and the Rance tidal power station, inaugurated on 26 November 1966, also links both banks by road.",
      source: "Compagnie Corsaire, EDF",
    },
  ],
  // 2026-11-28 — /villes/saint-malo : 716 impressions, 24 clics.
  "saint-malo": [
    {
      fr: "L'intra-muros, détruit à environ 80 % pendant les combats de l'été 1944, a été reconstruit dans l'esprit d'origine, en granit et derrière ses remparts : la ville close que l'on habite aujourd'hui date en grande partie des années 1950.",
      en: "The walled town, about 80% destroyed in the fighting of summer 1944, was rebuilt in its original spirit, in granite and behind its ramparts: most of the intra-muros you live in today dates from the 1950s.",
      source: "Chemins de mémoire (ministère des Armées), Saint-Malo Tourisme",
    },
    {
      fr: "La Route du Rhum, transat en solitaire vers la Guadeloupe créée en 1978, part de Saint-Malo tous les quatre ans ; en 2026, les 115 bateaux ont dû quitter le bassin Vauban sur trois jours, au rythme des marées et des écluses.",
      en: "The Route du Rhum, the solo transatlantic race to Guadeloupe founded in 1978, starts from Saint-Malo every four years; in 2026 the 115 boats needed three days to leave the Vauban basin, paced by tides and locks.",
      source: "Ministère de la Mer, Figaro Nautisme",
    },
    {
      fr: "Chateaubriand, mort en juillet 1848, repose sur l'îlot du Grand Bé, accessible à pied seulement à marée basse ; lors des grandes marées, une corne avertit les promeneurs que la mer remonte.",
      en: "Chateaubriand, who died in July 1848, is buried on the Grand Bé islet, reachable on foot only at low tide; during spring tides a horn warns walkers that the sea is coming back in.",
      source: "Saint-Malo Tourisme, Atlas Obscura",
    },
  ],
  // 2026-11-28 — /villes/dinan : 1 515 impressions, 23 clics, fiche en position 8,8.
  dinan: [
    {
      fr: "Ses remparts, longs d'environ 3 km, sont les plus longs de Bretagne ; le chemin de ronde se parcourt à pied depuis la porte du Jerzual ou la porte Saint-Malo.",
      en: "Its ramparts, about 3 km long, are the longest in Brittany; the wall walk is open on foot from the Porte du Jerzual or the Porte Saint-Malo.",
      source: "Lonely Planet, Tourisme Bretagne",
    },
    {
      fr: "La vieille ville garde plus d'une centaine de maisons à pans de bois des XVe-XVIIe siècles, et la rue du Jerzual descend en pente raide jusqu'au port sur la Rance ; la basilique Saint-Sauveur conserve le cœur de Bertrand du Guesclin.",
      en: "The old town keeps more than a hundred half-timbered houses from the 15th to 17th centuries, the steep Rue du Jerzual drops down to the port on the Rance, and the Basilica of Saint-Sauveur holds Bertrand du Guesclin's heart.",
      source: "Tourisme Bretagne, France This Way",
    },
    {
      fr: "La Fête des remparts, organisée tous les deux ans depuis 1983, attire plus de 100 000 visiteurs sur un week-end ; la prochaine édition est annoncée les 24 et 25 juillet 2027.",
      en: "The Fête des Remparts, held every two years since 1983, draws more than 100,000 visitors over one weekend; the next edition is announced for 24-25 July 2027.",
      source: "Tourisme Bretagne, Dinan Cap Fréhel Tourisme",
    },
  ],
  // 2026-11-28 — /villes/cannes : 2 481 impressions, 21 clics ; /cannes/statistiques et /avis-honnete en cibles § 7.
  cannes: [
    {
      fr: "Le premier Festival de Cannes s'est ouvert le 20 septembre 1946 dans l'ancien casino ; il se tient chaque mois de mai au Palais des Festivals, inauguré en décembre 1982 au bout de la Croisette.",
      en: "The first Cannes Film Festival opened on 20 September 1946 in the old casino; it now runs every May at the Palais des Festivals, inaugurated in December 1982 at the end of the Croisette.",
      source: "Ville de Cannes, Festival de Cannes",
    },
    {
      fr: "Au large, les îles de Lérins se rejoignent en bateau depuis le Vieux-Port : sur Saint-Honorat, une communauté de moines vit encore à l'abbaye fondée par saint Honorat au début du Ve siècle.",
      en: "Offshore, the Lérins Islands are a boat ride from the Old Port: on Saint-Honorat a community of monks still lives at the abbey founded by Saint Honoratus in the early 5th century.",
      source: "Abbaye de Lérins, Unesco (liste indicative)",
    },
    {
      fr: "Sur l'île Sainte-Marguerite, le Fort Royal, devenu prison d'État en 1685, a détenu le Masque de fer pendant onze ans, jusqu'en 1698 ; il abrite aujourd'hui le musée du Masque de fer et du Fort Royal.",
      en: "On Île Sainte-Marguerite, the Fort Royal, a state prison from 1685, held the Man in the Iron Mask for eleven years until 1698; it now houses the Musée du Masque de Fer et du Fort Royal.",
      source: "Ville de Cannes, Chemins de mémoire (ministère des Armées)",
    },
  ],
  // 2026-11-30 — /villes/concarneau : 1 194 impressions, 21 clics (cibles.md § 5).
  concarneau: [
    {
      fr: "La Ville Close, vieille ville fortifiée sur un îlot d'environ 350 m de long au milieu du port, se rejoint à pied par un pont ; ses remparts, repris par Vauban au XVIIe siècle, sont classés monument historique depuis 1899.",
      en: "The Ville Close, the walled old town on an islet about 350 m long in the middle of the harbour, is reached on foot by a bridge; its ramparts, reworked by Vauban in the 17th century, have been a listed monument since 1899.",
      source: "Ministère de la Culture (base Mérimée), Tourisme Bretagne",
    },
    {
      fr: "Le festival des Filets Bleus, né en 1905 pour venir en aide aux familles de pêcheurs pendant la crise de la sardine, est présenté comme le plus ancien festival de Bretagne ; il se tient chaque mois d'août sur le port.",
      en: "The Filets Bleus festival, founded in 1905 to support fishing families during the sardine crisis, is billed as Brittany's oldest festival; it takes over the harbour every August.",
      source: "Tourisme Bretagne, Festival des Filets Bleus",
    },
    {
      fr: "La station de biologie marine, fondée en 1859 par Victor Coste, professeur au Collège de France, est la plus ancienne encore en activité ; elle se visite par son aquarium, le Marinarium.",
      en: "The marine biology station, founded in 1859 by Victor Coste, a professor at the Collège de France, is the oldest still in operation; its aquarium, the Marinarium, is open to visitors.",
      source: "Muséum national d'Histoire naturelle, Patrimoine de Bretagne",
    },
  ],
  // 2026-11-30 — /villes/laon : 958 impressions, 21 clics.
  laon: [
    {
      fr: "La ville haute est perchée sur une butte d'une centaine de mètres au-dessus de la plaine picarde, encore ceinte d'environ 7 km de remparts, en grande partie du XIIIe siècle : on vit entre une ville haute historique et une ville basse autour de la gare.",
      en: "The upper town sits on a hill about a hundred metres above the Picardy plain, still ringed by some 7 km of ramparts, mostly 13th-century: daily life splits between a historic upper town and a lower town around the station.",
      source: "Encyclopædia Universalis, Aisne Tourisme",
    },
    {
      fr: "La cathédrale Notre-Dame, commencée vers 1155 et achevée vers 1235, est l'un des premiers grands édifices gothiques de France ; des bœufs sculptés grandeur nature, hommage aux attelages qui ont monté la pierre, veillent en haut de ses tours.",
      en: "Notre-Dame cathedral, begun around 1155 and finished around 1235, is one of France's first great Gothic buildings; life-size carved oxen, a tribute to the teams that hauled the stone uphill, stand at the top of its towers.",
      source: "Ministère de la Culture, Columbia University (Mapping Gothic France)",
    },
    {
      fr: "Le Poma 2000, mini-métro à câble qui reliait la gare à la ville haute depuis 1989, a cessé de rouler le 27 août 2016, faute de financer son entretien : la montée se fait depuis en bus, en voiture ou à pied par les escaliers.",
      en: "The Poma 2000, a cable-hauled mini-metro linking the station to the upper town since 1989, stopped running on 27 August 2016 because its upkeep could not be funded: the climb is now by bus, car or on foot up the steps.",
      source: "Assemblée nationale (questions écrites), remontees-mecaniques.net",
    },
  ],
  // 2026-11-30 — /villes/granville : 763 impressions, 21 clics.
  granville: [
    {
      fr: "Le carnaval de Granville, dont les traces remontent au XVIIe siècle, est inscrit depuis 2016 au patrimoine culturel immatériel de l'humanité par l'Unesco ; il réunit chaque février près de 150 000 personnes.",
      en: "The Granville carnival, traced back to the 17th century, has been on UNESCO's Intangible Cultural Heritage list since 2016 and draws close to 150,000 people every February.",
      source: "Ministère de la Culture, Unesco",
    },
    {
      fr: "Les îles Chausey, à une quinzaine de kilomètres au large, font partie de la commune : seule la Grande Île est habitée, et des vedettes la desservent depuis le port de Granville, quotidiennement l'été.",
      en: "The Chausey Islands, about fifteen kilometres offshore, belong to the commune: only Grande Île is inhabited, and boats serve it from Granville harbour, daily in summer.",
      source: "Office de tourisme Granville Terre et Mer, DREAL Normandie",
    },
    {
      fr: "Christian Dior a grandi à la villa Les Rhumbs, sur la falaise ; la maison et son jardin, propriété de la Ville, abritent depuis 1997 le musée Christian Dior, ouvert d'avril à novembre.",
      en: "Christian Dior grew up at the Villa Les Rhumbs, on the clifftop; the house and its garden, owned by the town, have housed the Christian Dior museum since 1997, open from April to November.",
      source: "Musée Christian Dior, Normandie Tourisme",
    },
  ],
  // 2026-11-30 — /villes/carcassonne : 645 impressions, 21 clics.
  carcassonne: [
    {
      fr: "La Cité, ville fortifiée à double enceinte restaurée par Viollet-le-Duc de 1853 à 1879, est inscrite au patrimoine mondial de l'Unesco depuis 1997.",
      en: "La Cité, the double-walled fortified town restored by Viollet-le-Duc from 1853 to 1879, has been a UNESCO World Heritage Site since 1997.",
      source: "Unesco, Office de tourisme de Carcassonne",
    },
    {
      fr: "Les habitants vivent surtout dans la ville basse, la bastide Saint-Louis, bâtie au XIIIe siècle de l'autre côté de l'Aude sur un plan en damier autour de la place Carnot, où se tient le marché.",
      en: "Most residents live in the lower town, the Bastide Saint-Louis, laid out in the 13th century across the Aude on a grid plan around Place Carnot, home of the market.",
      source: "Office de tourisme de Carcassonne, Aude Tourisme",
    },
    {
      fr: "Le canal du Midi, détourné par Carcassonne en 1810, longe la ville basse ; il est lui aussi inscrit à l'Unesco, depuis le 7 décembre 1996, ce qui donne à la ville deux biens du patrimoine mondial.",
      en: "The Canal du Midi, rerouted through Carcassonne in 1810, runs past the lower town; it too has been on the UNESCO list since 7 December 1996, giving the city two World Heritage properties.",
      source: "Unesco, Office de tourisme de Carcassonne",
    },
  ],
  // 2026-11-30 — /villes/bordeaux : 1 704 impressions, 20 clics.
  bordeaux: [
    {
      fr: "« Bordeaux, port de la Lune » est inscrit au patrimoine mondial de l'Unesco depuis le 28 juin 2007 : 1 731 hectares, l'un des plus vastes ensembles urbains classés, soit près de la moitié de la ville.",
      en: "\"Bordeaux, Port of the Moon\" has been a UNESCO World Heritage Site since 28 June 2007: 1,731 hectares, one of the largest listed urban areas, close to half the city.",
      source: "Unesco, Ville de Bordeaux",
    },
    {
      fr: "Le tramway, ouvert le 21 décembre 2003, est le premier au monde à rouler sans caténaire dans le centre historique grâce à l'alimentation par le sol (APS) d'Alstom.",
      en: "The tram, opened on 21 December 2003, was the world's first to run without overhead wires through a historic centre, using Alstom's ground-level power supply (APS).",
      source: "Bordeaux Métropole, Alstom",
    },
    {
      fr: "Depuis l'ouverture de la LGV Sud Europe Atlantique le 2 juillet 2017, Paris n'est plus qu'à environ 2 h 04 en TGV direct, contre 3 h 14 auparavant.",
      en: "Since the Sud Europe Atlantique high-speed line opened on 2 July 2017, Paris is about 2 h 04 away by direct TGV, down from 3 h 14.",
      source: "Région Nouvelle-Aquitaine, Assemblée nationale",
    },
  ],
};

export function cityLocalFacts(slug: string): CityLocalFact[] {
  return CITY_LOCAL_FACTS[slug] ?? [];
}
