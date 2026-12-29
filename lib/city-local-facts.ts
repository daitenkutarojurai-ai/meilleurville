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
  // 2026-12-02 — /villes/montpellier : 1 330 impressions, position 19,3 ; « avis montpellier » 475 impr., pos. 17,1.
  montpellier: [
    {
      fr: "Depuis le 21 décembre 2023, bus et tramways sont gratuits pour tous les habitants de la Métropole, à toute heure, sur simple pass gratuité : Montpellier est la plus grande métropole européenne à l'avoir fait.",
      en: "Since 21 December 2023, buses and trams have been free for every resident of the Métropole, at all hours, with a free pass: Montpellier is the largest European metro area to have done so.",
      source: "Montpellier Méditerranée Métropole, Banque des Territoires",
    },
    {
      fr: "Sa faculté de médecine reçoit ses statuts le 17 août 1220 et enseigne sans interruption depuis : elle se présente comme la plus ancienne école universitaire de médecine encore en activité.",
      en: "Its medical school received its statutes on 17 August 1220 and has taught without a break ever since; it presents itself as the oldest university medical school still in operation.",
      source: "Université de Montpellier, ministère de la Culture",
    },
    {
      fr: "Le quartier Antigone, confié à l'architecte Ricardo Bofill en 1979 et bâti dans les années 1980-1990, aligne 36 hectares d'immeubles néoclassiques entre la place de la Comédie et le Lez.",
      en: "The Antigone district, commissioned from architect Ricardo Bofill in 1979 and built through the 1980s and 1990s, lines up 36 hectares of neoclassical blocks between Place de la Comédie and the Lez.",
      source: "Ministère de la Culture (Drac Occitanie), Le Routard",
    },
  ],
  // 2026-12-02 — /villes/strasbourg : 1 735 impressions, position 17,0 ; « strasbourg avis » 142 impr., pos. 13,4.
  strasbourg: [
    {
      fr: "La Grande-Île est inscrite au patrimoine mondial de l'Unesco depuis 1988 ; l'inscription a été étendue en juillet 2017 à la Neustadt, le quartier impérial allemand, pour un ensemble de 183 hectares.",
      en: "The Grande-Île has been a UNESCO World Heritage Site since 1988; in July 2017 the listing was extended to the Neustadt, the German imperial district, for a combined 183 hectares.",
      source: "Unesco, Ville de Strasbourg",
    },
    {
      fr: "Le Christkindelsmärik, créé en 1570, est l'un des plus anciens marchés de Noël d'Europe ; il s'est fixé place Broglie en 1871 et a longtemps été le seul de France.",
      en: "The Christkindelsmärik, founded in 1570, is one of Europe's oldest Christmas markets; it settled on Place Broglie in 1871 and was long the only one in France.",
      source: "Ville de Strasbourg, Office de tourisme de Strasbourg",
    },
    {
      fr: "La ville est le siège officiel du Parlement européen, où se tiennent ses sessions plénières mensuelles, et accueille aussi le Conseil de l'Europe et la Cour européenne des droits de l'homme.",
      en: "The city is the official seat of the European Parliament, which holds its monthly plenary sessions here, and is also home to the Council of Europe and the European Court of Human Rights.",
      source: "Parlement européen, Conseil de l'Europe",
    },
  ],
  // 2026-12-02 — /villes/alencon : 1 172 impressions, position 11,5, CTR 0,68 % ; « alençon avis » 211 impr., pos. 12,6.
  alencon: [
    {
      fr: "Le savoir-faire de la dentelle au point d'Alençon, une dentelle à l'aiguille faite entièrement à la main, est inscrit au patrimoine culturel immatériel de l'Unesco depuis le 16 novembre 2010 ; il faut sept à dix ans pour le maîtriser.",
      en: "The craft of Alençon needle lace, made entirely by hand, has been on UNESCO's Intangible Cultural Heritage list since 16 November 2010; mastering it takes seven to ten years.",
      source: "Unesco, ministère de la Culture",
    },
    {
      fr: "Sainte Thérèse de Lisieux y est née le 2 janvier 1873, au 50 rue Saint-Blaise : la maison de la famille Martin, prolongée par une chapelle des années 1920, se visite.",
      en: "Saint Thérèse of Lisieux was born here on 2 January 1873, at 50 rue Saint-Blaise; the Martin family house, extended by a 1920s chapel, is open to visitors.",
      source: "Sanctuaire d'Alençon, Orne Tourisme",
    },
    {
      fr: "La forêt d'Écouves, aux portes de la ville, fait partie du parc naturel régional Normandie-Maine, créé en 1975 à cheval sur l'Orne, la Sarthe, la Mayenne et la Manche.",
      en: "The Écouves forest, on the city's doorstep, belongs to the Normandie-Maine regional nature park, created in 1975 across the Orne, Sarthe, Mayenne and Manche departments.",
      source: "Parc naturel régional Normandie-Maine, Insee",
    },
  ],
  // 2026-12-02 — /villes/senlis : 1 149 impressions, position 7,2 ; « senlis avis » 120 impr., pos. 6,1.
  senlis: [
    {
      fr: "C'est à Senlis, en 987, qu'une assemblée des grands du royaume élit Hugues Capet roi des Francs, quelques jours avant son sacre à Noyon : le début de la dynastie capétienne.",
      en: "It was at Senlis, in 987, that an assembly of the realm's magnates elected Hugh Capet king of the Franks, a few days before his coronation at Noyon: the start of the Capetian dynasty.",
      source: "Larousse, Hérodote",
    },
    {
      fr: "Le château royal, reconstruit au XIIe siècle sur un site d'origine mérovingienne, est présenté comme le plus ancien palais des rois capétiens encore conservé en élévation.",
      en: "The royal château, rebuilt in the 12th century on a site of Merovingian origin, is described as the oldest Capetian royal palace still standing above ground.",
      source: "Ville de Senlis, Office de tourisme Chantilly-Senlis",
    },
    {
      fr: "La cathédrale Notre-Dame, commencée vers 1153 et consacrée en 1191, compte parmi les premiers grands édifices gothiques de France.",
      en: "Notre-Dame cathedral, begun around 1153 and consecrated in 1191, is one of the earliest major Gothic buildings in France.",
      source: "Columbia University (Mapping Gothic France), Le Routard",
    },
  ],
  // 2026-12-02 — /villes/limoges : « vivre à limoges » 175 impr., pos. 16,5 ; guide vivre-a-limoges 935 impr., pos. 11,7.
  limoges: [
    {
      fr: "Limoges est labellisée Ville créative de l'Unesco depuis le 31 octobre 2017, dans la catégorie artisanat et arts populaires, pour ses arts du feu (porcelaine, émail, vitrail).",
      en: "Limoges has been a UNESCO Creative City since 31 October 2017, in the crafts and folk art category, for its fire arts (porcelain, enamel, stained glass).",
      source: "Destination Limoges, France.fr",
    },
    {
      fr: "La porcelaine y naît après la découverte du kaolin à Saint-Yrieix à la fin des années 1760 ; l'indication géographique « Porcelaine de Limoges », homologuée par l'INPI le 1er décembre 2017, impose une fabrication et une décoration en Haute-Vienne.",
      en: "Porcelain-making took off after kaolin was found at nearby Saint-Yrieix in the late 1760s; the \"Porcelaine de Limoges\" geographical indication, approved by INPI on 1 December 2017, requires manufacture and decoration in the Haute-Vienne.",
      source: "INPI, Larousse",
    },
    {
      fr: "La gare des Bénédictins, œuvre de Roger Gonthier ouverte en 1929, avec son dôme et son campanile, est inscrite aux monuments historiques depuis 1975 et régulièrement citée parmi les plus belles gares de France.",
      en: "The Bénédictins station, designed by Roger Gonthier and opened in 1929, with its dome and bell tower, has been a listed historic monument since 1975 and is often cited among France's most beautiful stations.",
      source: "Région Nouvelle-Aquitaine, Destination Limoges",
    },
  ],
  // 2026-12-29 — /villes/lyon : 969 impressions, 14 clics ; « actualités lyon » 463 impr., pos. 5,5 ; « lyon » 386 impr., pos. 5,1.
  lyon: [
    {
      fr: "La Presqu'île est une zone à trafic limité depuis juin 2025 ; depuis le 9 décembre 2026, les voitures y circulent de nouveau du lundi au vendredi de 6 h à 20 h, mais l'accès reste restreint la nuit et du vendredi 20 h au lundi 6 h.",
      en: "The Presqu'île has been a limited-traffic zone since June 2025; since 9 December 2026 cars have been allowed back in from 6 am to 8 pm, Monday to Friday, but access is still restricted at night and from 8 pm on Friday to 6 am on Monday.",
      source: "LyonMag, Le Bonbon Lyon",
    },
    {
      fr: "Les voitures Crit'Air 3, 4, 5 et non classées sont interdites, sauf dérogation, dans la zone à faibles émissions depuis le 1er janvier 2025 ; la suppression des ZFE votée en 2026 a été censurée par le Conseil constitutionnel le 21 mai, et la règle s'applique toujours.",
      en: "Cars rated Crit'Air 3, 4, 5 or unrated have been banned from the low-emission zone, barring exemptions, since 1 January 2025; the 2026 vote to scrap such zones was struck down by the Constitutional Council on 21 May, so the rule still applies.",
      source: "L'Argus, Selectra",
    },
    {
      fr: "Le tramway T9, qui reliera Vaulx-en-Velin La Soie à Charpennes par le campus de La Doua, a pris du retard : sa mise en service est désormais attendue en juin 2027.",
      en: "Tram line T9, which will link Vaulx-en-Velin La Soie to Charpennes via the La Doua campus, is running late: it is now expected to open in June 2027.",
      source: "Lyon Capitale, LyonMag",
    },
  ],
  // 2026-12-29 — angers : 1 705 impressions, 18 clics (cibles.md § 5) ; « avis angers » 165 impr., pos. 13,7.
  angers: [
    {
      fr: "Les lignes B et C du tramway roulent depuis le 8 juillet 2023, en plus de la ligne A ; le réseau de bus a été entièrement redessiné le même jour.",
      en: "Tram lines B and C have been running since 8 July 2023, alongside line A; the whole bus network was redrawn on the same day.",
      source: "Transbus, Alstom",
    },
    {
      fr: "Bull, le fabricant de supercalculateurs racheté par l'État le 31 mars 2026, a inauguré à Angers le 2 octobre 2026 un nouveau bâtiment de production, qui fait passer la cadence de 6 à 12 baies de calcul par mois. C'est la première phase d'un chantier de 80 millions d'euros prévu jusqu'en 2028.",
      en: "Bull, the supercomputer maker bought by the French State on 31 March 2026, inaugurated a new production building in Angers on 2 October 2026, doubling output from 6 to 12 computing racks a month. It is the first phase of an €80 million rebuild due to run until 2028.",
      source: "Solutions Numériques, The Next Web",
    },
    {
      fr: "La Maine déborde : la crue de février 2026 a culminé à 6,39 m, avec des ponts et des dizaines de rues fermés, un tramway perturbé et des coupures d'électricité ciblées.",
      en: "The Maine floods: in February 2026 it peaked at 6.39 m, closing bridges and dozens of streets, disrupting the tram and leading to targeted power cuts.",
      source: "Ville d'Angers, AFP",
    },
  ],
  // 2026-12-29 — /villes/saintes : 892 impressions, position 10,6, CTR 0,78 % ; « avis saintes » 185 impr., pos. 16,9.
  saintes: [
    {
      fr: "La Charente peut envahir la ville : en février 2026, elle est montée à environ 6,50 m et au moins 1 300 maisons ont été inondées.",
      en: "The Charente can flood the town: in February 2026 it rose to about 6.50 m and at least 1,300 homes were flooded.",
      source: "La Gazette France (AFP), L'Avenir",
    },
    {
      fr: "La ligne de TER Niort-Saintes a rouvert en février 2025 après des travaux de 115 millions d'euros sur près de 77 km, qui doivent permettre aux trains de rouler de nouveau à 100 km/h.",
      en: "The Niort-Saintes regional rail line reopened in February 2025 after €115 million of work on nearly 77 km of track, designed to let trains run at 100 km/h again.",
      source: "Région Nouvelle-Aquitaine, préfecture et SNCF Réseau",
    },
    {
      fr: "Aux portes de la ville, la base aérienne 722 abrite l'école qui forme, dès la classe de première, de futurs techniciens de l'armée de l'Air et de l'Espace : c'est l'un des grands employeurs du secteur.",
      en: "On the edge of town, Air Base 722 is home to the school that trains future French Air and Space Force technicians, some from the second-to-last year of secondary school: it is one of the area's large employers.",
      source: "Insee, ministère des Armées",
    },
  ],
  // 2026-12-29 — le-puy-en-velay : 1 057 impressions, 8 clics, CTR 0,76 %, position 11,5.
  "le-puy-en-velay": [
    {
      fr: "La route de Saint-Étienne est en chantier : la RN88 doit contourner Saint-Hostien et Le Pertuis par 10,7 km à deux fois deux voies, et la première pierre du viaduc de la Roudesse a été posée en avril 2026.",
      en: "The road to Saint-Étienne is a building site: the RN88 is to bypass Saint-Hostien and Le Pertuis on 10.7 km of dual carriageway, and the first stone of the Roudesse viaduct was laid in April 2026.",
      source: "Région Auvergne-Rhône-Alpes, Autorité environnementale (IGEDD)",
    },
    {
      fr: "Une ligne aérienne vers Paris-Orly part de l'aéroport du Puy, exploitée par Twin Jet en avion de 19 places sous obligation de service public ; elle s'est arrêtée au printemps 2024, faute de rentabilité, avant de reprendre le 2 septembre 2024.",
      en: "Le Puy's airport has a route to Paris-Orly, flown by Twin Jet with 19-seat aircraft under a public service obligation; it stopped in spring 2024 because it was losing money, then resumed on 2 September 2024.",
      source: "Journal officiel, Air Journal, info.fr",
    },
    {
      fr: "La cathédrale Notre-Dame et l'hôtel-Dieu Saint-Jacques sont inscrits au patrimoine mondial de l'Unesco depuis 1998, au titre des chemins de Compostelle : l'une des quatre grandes voies françaises part du Puy.",
      en: "Notre-Dame cathedral and the Hôtel-Dieu Saint-Jacques have been UNESCO World Heritage since 1998 as part of the Routes of Santiago de Compostela: one of the four main French routes starts in Le Puy.",
      source: "Unesco, ministère de la Culture",
    },
  ],
  // 2026-12-29 — autun : 479 impressions, position 8,8, CTR 0,84 %.
  autun: [
    {
      fr: "On n'accouche plus à Autun : la maternité a fermé en décembre 2022. Un centre de périmaternité assure le suivi avant et après la naissance, et les accouchements se font au Creusot, à Chalon-sur-Saône, à Beaune ou à Dijon.",
      en: "Babies are no longer delivered in Autun: the maternity ward closed in December 2022. A local centre handles care before and after birth, and deliveries take place in Le Creusot, Chalon-sur-Saône, Beaune or Dijon.",
      source: "Assemblée nationale (questions écrites), ARS Bourgogne-Franche-Comté",
    },
    {
      fr: "Autun fabrique des collants : en 2023, DIM a annoncé y rapatrier d'Allemagne environ 19 millions de paires par an, en plus des quelque 60 millions déjà produites sur place.",
      en: "Autun makes tights: in 2023 DIM announced it was moving about 19 million pairs a year there from Germany, on top of the 60 million or so already produced on site.",
      source: "FashionUnited, Marques de France",
    },
    {
      fr: "Le musée Rolin est fermé depuis octobre 2022 et sa réouverture n'est prévue qu'en 2030 : le projet le réunit à l'ancienne prison panoptique, un bâtiment circulaire autour duquel s'organisera la visite.",
      en: "The Musée Rolin has been closed since October 2022 and is not due to reopen until 2030: the project joins it to the former panopticon prison, a circular building that will be the starting point of the visit.",
      source: "Autun Tourisme, La Gazette France",
    },
  ],
  // 2026-12-29 — albi : 620 impressions, 15 clics (cibles.md § 5).
  albi: [
    {
      fr: "Une passerelle pour piétons et vélos, accrochée au viaduc ferroviaire, franchit le Tarn depuis 2025 : elle relie sans voiture le quartier du Castelviel à la plaine de Pratgraussal, sur l'autre rive.",
      en: "A foot and cycle bridge hung from the railway viaduct has crossed the Tarn since 2025: it gives a car-free link between the Castelviel district and the Pratgraussal plain on the opposite bank.",
      source: "Le Routard, Wallonie-Bruxelles Architectures",
    },
    {
      fr: "Les berges du Tarn s'effondrent par endroits : un plan de prévention de l'État, approuvé le 14 décembre 2022 pour 19 communes de Saint-Juéry à Mézens, encadre les constructions près de la rivière, Albi comprise.",
      en: "The banks of the Tarn are collapsing in places: a State risk-prevention plan, approved on 14 December 2022 for 19 communes from Saint-Juéry to Mézens, governs building near the river, Albi included.",
      source: "Géorisques, Communauté d'agglomération Gaillac-Graulhet",
    },
    {
      fr: "La Verrerie ouvrière, fondée en 1896 par les verriers de Carmaux avec le soutien de Jean Jaurès, produit toujours : devenue un site du groupe Verallia, elle a remis en service en 2025 un four rénové.",
      en: "The Verrerie Ouvrière glassworks, founded in 1896 by the glassmakers of Carmaux with Jean Jaurès's support, is still in production: now part of the Verallia group, it brought a renovated furnace back into service in 2025.",
      source: "Glass International, AFP, Géorisques",
    },
  ],
  // 2026-12-29 — dax : 1 276 impressions, 14 clics ; /dax/quartiers 659 impr., position 7,8, CTR 0,61 %.
  dax: [
    {
      fr: "La ligne à grande vitesse Bordeaux-Dax, qui ferait gagner environ 20 minutes, est officiellement visée pour 2034, mais le Conseil d'orientation des infrastructures juge 2042 plus réaliste (avis d'avril 2026), ce que contestent les collectivités.",
      en: "The Bordeaux-Dax high-speed line, which would save about 20 minutes, is officially due in 2034, but the national infrastructure advisory council considers 2042 more realistic (April 2026 opinion), which local authorities dispute.",
      source: "Banque des Territoires, Batiweb",
    },
    {
      fr: "La ville vit des cures thermales : environ 33 000 curistes par an, encore un quart de moins qu'en 2019. Leur remboursement à 65 % est maintenu dans le budget 2027 de la Sécurité sociale, dans l'attente d'un avis de la Haute Autorité de santé.",
      en: "The town lives off its thermal spas: about 33,000 spa patients a year, still a quarter fewer than in 2019. The 65% reimbursement is kept in France's 2027 social security budget, pending an opinion from the national health authority.",
      source: "Le Journal des Entreprises, Landes Attractivité, Maire-info",
    },
    {
      fr: "Les pilotes d'hélicoptère des armées et de la gendarmerie apprennent à voler à Dax, à l'école de l'aviation légère de l'armée de Terre, sur les appareils de la société HéliDax, choisie par l'État en 2008.",
      en: "Helicopter pilots for the French armed forces and the gendarmerie learn to fly in Dax, at the Army Light Aviation school, on aircraft run by HéliDax, the company chosen by the State in 2008.",
      source: "Assemblée nationale, Défense Conseil International",
    },
  ],
  // 2026-12-29 — agde : 960 impressions, 17 clics (cibles.md § 5).
  agde: [
    {
      fr: "Deux villes en une : avec Le Cap d'Agde, la commune dépasse 200 000 personnes au cœur de l'été, plusieurs fois sa population à l'année. À essayer en août et en janvier avant de s'installer.",
      en: "Two towns in one: with Le Cap d'Agde, the commune tops 200,000 people at the height of summer, several times its year-round population. Try it in both August and January before moving.",
      source: "Office de tourisme Cap d'Agde Méditerranée, TourMaG",
    },
    {
      fr: "La gare est sur la ligne actuelle Montpellier-Béziers ; la ligne nouvelle, attendue vers 2034, contournera Agde. Le ministère des Transports s'attend à ce qu'une part importante des TGV continue de s'y arrêter, sans pouvoir en fixer le nombre.",
      en: "The station is on the existing Montpellier-Béziers line; the new line, expected around 2034, will bypass Agde. The transport ministry expects a large share of TGVs to keep stopping there, but cannot say how many.",
      source: "Assemblée nationale (questions écrites), préfecture de la région Occitanie",
    },
    {
      fr: "Le plan de prévention des inondations, approuvé le 15 mai 2014, couvre à la fois les débordements de cours d'eau et la submersion marine : la zone d'un logement se vérifie avant de signer.",
      en: "The flood-prevention plan, approved on 15 May 2014, covers both river flooding and flooding from the sea: check which zone a property falls in before signing.",
      source: "Ville d'Agde (PLU), Géorisques",
    },
  ],
  // 2026-12-29 — ales : 927 impressions, 16 clics (cibles.md § 5).
  ales: [
    {
      fr: "Les trains de voyageurs, suspendus depuis 2012 vers Bessèges, doivent revenir jusqu'à Saint-Ambroix en 2028 ; pour la suite de la ligne, la Région vise 2030, mais l'Autorité environnementale notait en juin 2026 un calendrier non défini.",
      en: "Passenger trains towards Bessèges, suspended since 2012, are due back as far as Saint-Ambroix in 2028; for the rest of the line the Region is aiming for 2030, but in June 2026 the environmental authority noted that no timetable had been set.",
      source: "Objectif Gard, Autorité environnementale (IGEDD)",
    },
    {
      fr: "Les crues cévenoles sont rapides et violentes, et la ville a été inondée en 2002 : un plan de prévention approuvé le 9 novembre 2010 pour le Gardon d'Alès limite les constructions dans les zones exposées.",
      en: "Floods coming down from the Cévennes are fast and violent, and the town was hit in 2002: a prevention plan for the Gardon d'Alès river, approved on 9 November 2010, restricts building in exposed areas.",
      source: "Géorisques, Dreal (cartographie du risque inondation)",
    },
    {
      fr: "IMT Mines Alès, fondée en 1843, est l'une des plus anciennes écoles d'ingénieurs de France ; son campus principal est toujours en ville.",
      en: "IMT Mines Alès, founded in 1843, is one of France's oldest engineering schools; its main campus is still in the town.",
      source: "IMT Mines Alès, Alès Agglomération",
    },
  ],
  // 2026-12-29 — fontainebleau : 973 impressions, 9 clics ; fiche 597 impr., position 11,4, CTR 0,67 %.
  fontainebleau: [
    {
      fr: "L'incendie de juillet 2026 a parcouru environ 2 000 hectares de la forêt, près d'un dixième du massif ; 80 % des surfaces ont rouvert au public le 22 août, mais des secteurs brûlés, surtout aux Trois-Pignons, restaient interdits en septembre.",
      en: "The July 2026 fire burned about 2,000 hectares of the forest, close to a tenth of the massif; 80% of it reopened to the public on 22 August, but burnt areas, mainly around Trois-Pignons, were still off limits in September.",
      source: "Sortiraparis (ONF), FFRandonnée, Universalis",
    },
    {
      fr: "L'Insead, l'une des grandes écoles de commerce mondiales, y est installée depuis 1957 ; son campus est en pleine rénovation, avec une première tranche livrée en 2026.",
      en: "INSEAD, one of the world's leading business schools, has been based here since 1957; its campus is being renovated, with a first phase completed in 2026.",
      source: "Insead, Wilmotte & Associés",
    },
    {
      fr: "La gare de Fontainebleau-Avon, située à Avon, met Paris-Gare de Lyon à environ 40 minutes par la ligne R du Transilien ; le centre-ville et le château se rejoignent ensuite en bus.",
      en: "Fontainebleau-Avon station, in neighbouring Avon, is about 40 minutes from Paris-Gare de Lyon on Transilien line R; the town centre and the château are then a bus ride away.",
      source: "Fontainebleau Tourisme, Visit Paris Region",
    },
  ],
  // 2026-12-29 — saint-die-des-vosges : 653 impressions, 14 clics (cibles.md § 5).
  "saint-die-des-vosges": [
    {
      fr: "Fermée en décembre 2018 à cause de l'état de la voie, la ligne de train vers Épinal a rouvert le 12 décembre 2021 : la ville est reliée par le rail à la fois à Épinal et à Strasbourg.",
      en: "Closed in December 2018 because of the state of the track, the rail line to Épinal reopened on 12 December 2021: the town has trains to both Épinal and Strasbourg.",
      source: "Gouvernement, Railway Gazette",
    },
    {
      fr: "Pour passer en Alsace, le tunnel Maurice-Lemaire traverse les Vosges sur près de 7 km ; il est à péage, un coût à compter si l'on travaille de l'autre côté du massif.",
      en: "To reach Alsace, the Maurice-Lemaire tunnel runs under the Vosges for nearly 7 km; it is a toll tunnel, a cost to budget for if you work on the other side of the mountains.",
      source: "APRR, Centre d'études des tunnels (Cetu)",
    },
    {
      fr: "Le Festival international de géographie, gratuit et créé en 1990, se tient chaque automne : la 37e édition était programmée du 2 au 4 octobre 2026.",
      en: "The International Geography Festival, free to attend and founded in 1990, takes place every autumn: the 37th edition was scheduled for 2-4 October 2026.",
      source: "La Gazette France, académie de Nancy-Metz",
    },
  ],
  // 2026-12-29 — boulogne-sur-mer : 879 impressions, 13 clics (cibles.md § 5).
  "boulogne-sur-mer": [
    {
      fr: "Boulogne est le premier port de pêche de France : plus de 5 000 emplois dépendent de la zone de Capécure, où passent chaque année plus de 300 000 tonnes de produits de la mer.",
      en: "Boulogne is France's leading fishing port: more than 5,000 jobs depend on the Capécure district, which handles over 300,000 tonnes of seafood a year.",
      source: "Le Journal des Entreprises, Port Boulogne Calais",
    },
    {
      fr: "La Liane, qui se jette dans le port, a été placée en vigilance rouge crues le 7 novembre 2023 : les écoles ont fermé dans une trentaine de communes de son bassin, Boulogne comprise.",
      en: "The Liane, which flows into the harbour, was put on red flood alert on 7 November 2023: schools closed in some thirty communes across its basin, Boulogne included.",
      source: "Préfecture du Pas-de-Calais, Communauté d'agglomération du Boulonnais",
    },
    {
      fr: "Nausicaá, présenté comme le plus grand aquarium d'Europe, a reçu 884 000 visiteurs en 2025 ; une extension est annoncée pour 2028.",
      en: "Nausicaá, billed as Europe's largest aquarium, welcomed 884,000 visitors in 2025; an extension is announced for 2028.",
      source: "Delta FM, La Gazette France",
    },
  ],
};

export function cityLocalFacts(slug: string): CityLocalFact[] {
  return CITY_LOCAL_FACTS[slug] ?? [];
}
