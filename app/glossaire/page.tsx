import { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlossaryView, type GlossarySection } from "@/components/GlossaryView";
import { StaticPageCrossLink } from "@/components/StaticPageCrossLink";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pathAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Glossaire immobilier, école, santé, emploi & mobilité",
  description:
    "DPE, TAEG, APL, carte scolaire, cat-nat, ARE, TEOM, Enedis, tarif réglementé, propane, listes électorales : les termes utiles pour s'installer en France.",
  alternates: pathAlternates("/glossaire", "/glossary"),
};

type Section = GlossarySection;

const SECTIONS: Section[] = [
  {
    title: "Immobilier · achat et location",
    emoji: "🏠",
    terms: [
      {
        term: "DPE (Diagnostic de Performance Énergétique)",
        def: "Classe la consommation énergétique d'un logement de A (≤70 kWh/m²/an) à G (>420 kWh/m²/an). Depuis 2025, les logements G sont interdits à la location ; F le seront en 2028, E en 2034. À vérifier impérativement avant achat — un DPE F/G impose des travaux d'isolation parfois lourds (10-30 k€).",
      },
      {
        term: "Frais de notaire",
        def: "Droits de mutation + émoluments + débours, ~7-8 % du prix d'achat dans l'ancien, ~2-3 % dans le neuf. À ajouter au prix d'achat dans tout calcul de capacité d'emprunt. Pour un T3 à 250 k€ dans l'ancien : ~17-19 k€ de frais de notaire.",
      },
      {
        term: "Taxe foncière",
        def: "Impôt local annuel payé par le propriétaire (résidence principale ou secondaire). Calculée sur la valeur locative cadastrale × taux communal + départemental. Varie fortement : ~600 €/an pour un T3 à Limoges, ~1 800 €/an pour un T3 à Marseille. À vérifier avant achat — peut peser sur la rentabilité locative.",
      },
      {
        term: "Taxe d'habitation",
        def: "Supprimée pour les résidences principales depuis 2023. Toujours due sur les résidences secondaires, avec majoration possible (jusqu'à +60 %) dans les communes en zone tendue. À vérifier avant achat secondaire en bord de mer ou ville touristique.",
      },
      {
        term: "Encadrement des loyers",
        def: "Plafond légal du loyer/m² pour un logement, modulé par typologie, époque de construction, étage. En vigueur à Paris, Lille, Lyon-Villeurbanne, Bordeaux, Montpellier, Plaine-Commune et Est-Ensemble. Dépassement seulement avec complément de loyer justifié (charme architectural, équipements premium). Faute : restitution rétroactive + amende ~5 000 €.",
      },
      {
        term: "Loi Carrez",
        def: "Mesure officielle de la surface privative d'un bien en copropriété : sont déduits les zones de hauteur sous plafond <1,80 m, murs, cloisons, escaliers, gaines. Mentionnée obligatoirement dans toute promesse de vente. Une erreur >5 % donne droit à une diminution proportionnelle du prix.",
      },
      {
        term: "Loi Boutin",
        def: "Mesure de la surface habitable d'un logement loué (vide ou meublé). Plus restrictive que Carrez : exclut aussi les balcons, terrasses, caves, garages, sous-sols. Doit être indiquée dans le bail.",
      },
      {
        term: "Charges récupérables / non récupérables",
        def: "Charges de copropriété qu'un propriétaire bailleur peut (récupérables : entretien parties communes, ascenseur, eau froide) ou ne peut pas (non-récupérables : ravalement, gros travaux, syndic) refacturer au locataire. Le ratio non-récupérables / loyer brut est un déterminant clé du rendement net.",
      },
    ],
  },
  {
    title: "Investissement locatif",
    emoji: "💼",
    terms: [
      {
        term: "LMNP (Loueur Meublé Non Professionnel)",
        def: "Statut fiscal pour bailleur louant en meublé, recettes <23 k€/an OU <50 % revenus du foyer. Deux régimes : micro-BIC (abattement 50 %, simple) ou réel (amortissement du bien — souvent fiscalement neutre les premières années). Régime favorable pour investisseur particulier.",
      },
      {
        term: "LMP (Loueur Meublé Professionnel)",
        def: "Statut quand recettes >23 k€/an ET >50 % revenus foyer. Plus contraignant administrativement (BIC professionnel, cotisations sociales URSSAF) mais permet déficit imputable sur revenu global. Rentable au-delà de 3-4 biens loués.",
      },
      {
        term: "Rendement brut / net",
        def: "Brut = loyer annuel ÷ prix d'achat. Net = (loyer - taxe foncière - charges non récup. - assurances - vacance estimée - travaux annuels) ÷ (prix d'achat + frais notaire). L'écart brut/net est typiquement de 1-1,5 point en France (ex : 5,5 % brut → 4 % net).",
      },
      {
        term: "Encadrement loyer de référence",
        def: "Loyer médian par zone géographique, typologie, époque de construction et caractère meublé/vide. Publié par OLAP (Paris) et observatoires régionaux. Sert de base à l'encadrement légal et permet d'évaluer la cohérence d'un loyer proposé avant achat.",
      },
      {
        term: "Vacance locative",
        def: "Période où un logement est non loué. À Bordeaux, Lyon, Toulouse : ~2-4 % moyens (15-22 jours/an). À Limoges, Saint-Étienne : ~6-8 %. À budgétiser dans tout calcul de rendement réaliste — un mois de vacance/an retire ~8 % au rendement brut.",
      },
      {
        term: "Pinel / Pinel+",
        def: "Réduction d'impôt pour acquisition logement neuf locatif (12 % du prix sur 6 ans, 18 % sur 9 ans, 21 % sur 12 ans, Pinel+ avec critères énergétiques). En extinction depuis 2024, prolongée éventuellement 2025-2027. Méfiance : programmes Pinel souvent surcôtés vs ancien comparable.",
      },
      {
        term: "Denormandie",
        def: "Réduction d'impôt similaire au Pinel, mais pour acquisition + rénovation dans l'ancien en centre-ville de communes éligibles (≤200 000 hab., revitalisation centre). Travaux ≥25 % prix total. Particulièrement intéressant Limoges, Saintes, Roubaix, Cherbourg.",
      },
    ],
  },
  {
    title: "Urbanisme et environnement",
    emoji: "🌳",
    terms: [
      {
        term: "ZFE (Zone à Faibles Émissions)",
        def: "Périmètre urbain où les véhicules les plus polluants sont progressivement interdits, obligatoire dans les agglomérations de plus de 150 000 habitants (Lyon, Marseille, Toulouse, Bordeaux, Nantes, Strasbourg, Montpellier, Nice…). Le dispositif a été donné pour mort au printemps 2026, à tort : sa suppression, votée le 15 avril 2026 dans la loi de simplification de la vie économique, a été censurée par le Conseil constitutionnel le 21 mai 2026 comme cavalier législatif — une censure de procédure au titre de l'article 45 de la Constitution, et non sur le fond. Le cadre légal des ZFE reste donc en vigueur, et la vignette Crit'Air reste exigée pour y circuler. Ce qui varie, et beaucoup, c'est le calendrier d'exclusion des vignettes et le régime de sanction, décidés métropole par métropole et souvent repoussés : à vérifier sur le site de la métropole concernée avant d'acheter un véhicule ancien ou de déménager.",
      },
      {
        term: "PLU (Plan Local d'Urbanisme)",
        def: "Document communal/métropolitain fixant les règles d'occupation des sols. Détermine si vous pouvez surélever, agrandir, changer destination d'un bien. À consulter avant achat avec projet de travaux. Consultable en mairie ou sur Géoportail-urbanisme.gouv.fr.",
      },
      {
        term: "Zonage A/B1/B2/C (logement)",
        def: "Zonage national mesurant la tension du marché immobilier, déterminant éligibilité Pinel, PTZ, etc. A bis (Paris) > A (grandes métropoles) > B1 (villes moyennes tendues) > B2 (villes moyennes détendues) > C (rural). Une commune en B2 ouvre droit au PTZ ancien (avec travaux) jusqu'en 2027.",
      },
      {
        term: "PTZ (Prêt à Taux Zéro)",
        def: "Prêt sans intérêts pour primo-accédants, sous conditions de revenus, complémentaire d'un prêt classique. Limité à 50 % du montant total (selon zone). Recentré 2024-2027 sur neuf en collectif zones tendues + ancien avec travaux en B2/C. Souvent décisif pour primo-accédants modestes.",
      },
      {
        term: "DROM",
        def: "Départements et Régions d'Outre-Mer : Guadeloupe (971), Martinique (972), Guyane (973), Réunion (974), Mayotte (976). Régime fiscal et logement spécifique (LBU, défiscalisation outre-mer). Saint-Pierre-et-Miquelon et certains TOM (Polynésie, Nouvelle-Calédonie) ne sont pas DROM.",
      },
      {
        term: "Carte ATMO (qualité de l'air)",
        def: "Indice quotidien de qualité de l'air par agglomération (1-10), publié par associations agréées (AirParif, Atmo Sud, Atmo Auvergne-Rhône-Alpes...). Mesure 5 polluants : PM10, PM2,5, NO2, O3, SO2. Consultable sur atmo-france.org. Utile avant déménagement avec asthme/allergies.",
      },
    ],
  },
  {
    title: "Connectivité et télétravail",
    emoji: "📡",
    terms: [
      {
        term: "Fibre FTTH (Fiber To The Home)",
        def: "Connexion fibre optique jusqu'à l'intérieur du logement. Débit symétrique 1-8 Gbps selon offre. Couverture FTTH en France : ~95 % théorique fin 2025, mais variable rue par rue. Vérifier précisément l'adresse sur carte ARCEP (cartefibre.arcep.fr) avant achat en télétravail.",
      },
      {
        term: "DSL / VDSL",
        def: "Anciennes technologies cuivre (jusqu'à 100 Mbps selon distance au répartiteur). En extinction progressive d'ici 2030. Si une adresse n'a que du VDSL et pas de fibre prévue, télétravail intensif risqué.",
      },
      {
        term: "4G fixe / 5G fixe",
        def: "Solution mobile remplaçant le fixe quand fibre/DSL indisponibles. Débit variable selon couverture (10-300 Mbps). Compromis acceptable rural, mais saturé en zone touristique l'été (juillet-août : débit divisé par 3-5 en Hossegor, Île de Ré, Cassis, etc.).",
      },
      {
        term: "Couverture mobile (carte ARCEP)",
        def: "Carte officielle de couverture 2G/3G/4G/5G par opérateur. À consulter avant tout déménagement rural ou côtier. Disponible sur monreseaumobile.arcep.fr. Permet de tester un signal réel à une adresse précise.",
      },
      {
        term: "Coworking",
        def: "Espace de travail partagé avec abonnement (200-400 €/mois). Utile pour rompre l'isolement télétravailleur, accéder à un réseau professionnel, avoir une adresse pro. Quasi tous les chefs-lieux de département ont au moins un espace ; les villes moyennes (Brest, Quimper, La Rochelle) en ont plusieurs.",
      },
    ],
  },
  {
    title: "Crédit immobilier et financement",
    emoji: "🏦",
    terms: [
      {
        term: "TAEG (Taux Annuel Effectif Global)",
        def: "Coût total du crédit en pourcentage annuel, intégrant taux nominal, frais de dossier, assurance emprunteur obligatoire, garantie (caution ou hypothèque) et frais de tenue de compte. C'est le seul indicateur qui permet de comparer honnêtement deux offres : un prêt à 3,2 % peut afficher un TAEG à 4,1 % une fois l'assurance ajoutée. Tout établissement bancaire est tenu de l'afficher dans la fiche d'information précontractuelle.",
      },
      {
        term: "Taux d'usure",
        def: "Plafond légal du TAEG fixé chaque trimestre par la Banque de France. Au-delà, une banque ne peut légalement pas prêter. Calculé comme le TAEG moyen pratiqué le trimestre précédent majoré d'un tiers. Important pour les profils limites (revenus modestes, primo-accédants, seniors) — quand les taux montent vite, le taux d'usure peut bloquer des dossiers même solvables.",
      },
      {
        term: "Capacité d'emprunt",
        def: "Montant maximum qu'une banque accepte de prêter, dérivé du taux d'endettement maximal (35 % des revenus nets, assurance comprise, règle HCSF) et de la durée (25 ans maximum dans l'ancien, 27 ans avec différé dans le neuf). Pour un couple à 4 500 €/mois nets, capacité ~230-260 k€ sur 20 ans selon taux et apport. Hors apport personnel, qui s'ajoute au montant emprunté.",
      },
      {
        term: "HCSF (Haut Conseil de Stabilité Financière)",
        def: "Autorité fixant les règles prudentielles du crédit immobilier en France depuis janvier 2022. Deux verrous : taux d'effort ≤35 % et durée ≤25 ans (27 ans dans le neuf avec différé). Les banques disposent d'une marge de dérogation de 20 % de leur production trimestrielle pour des dossiers atypiques (revenus élevés, primo-accédants).",
      },
      {
        term: "Assurance emprunteur",
        def: "Assurance obligatoire couvrant décès, invalidité, parfois perte d'emploi du souscripteur. Représente 25-35 % du coût total d'un crédit. La loi Lemoine (2022) autorise sa résiliation et son changement à tout moment, sans frais — un levier d'économie de 5 000-20 000 € sur un crédit de 250 k€. Délégation possible dès la signature : ne pas accepter l'assurance groupe de la banque sans comparer.",
      },
      {
        term: "Garantie (caution vs hypothèque)",
        def: "Sûreté exigée par la banque pour se protéger du défaut de paiement. Deux options : caution (organisme type Crédit Logement, ~1-1,5 % du capital, partiellement restituée en fin de prêt) ou hypothèque/IPPD (~1,5-2 %, frais de mainlevée si revente avant terme). La caution est plus souple, l'hypothèque s'impose pour certains profils (SCI familiale, revenus atypiques).",
      },
      {
        term: "Apport personnel",
        def: "Somme apportée par l'acquéreur en complément du prêt. Standard exigé par les banques en 2026 : 10-15 % du prix d'achat hors frais de notaire, ou 20 % frais inclus. En dessous de 10 %, dossier rarement accepté hors primo-accédants jeunes à fort potentiel salarial. L'apport idéal couvre frais de notaire + frais de dossier + garantie, ce qui évite d'emprunter pour des coûts non amortissables.",
      },
      {
        term: "Prêt in fine",
        def: "Crédit dont seuls les intérêts sont remboursés mensuellement, le capital étant restitué en une seule fois à l'échéance (souvent via un nantissement assurance-vie). Utilisé surtout en investissement locatif : intérêts plus élevés mais 100 % déductibles des revenus fonciers. Réservé à des profils patrimoniaux — pas adapté à une résidence principale.",
      },
      {
        term: "Renégociation et rachat de crédit",
        def: "Deux leviers pour réduire le coût d'un prêt en cours. Renégociation : avec sa banque actuelle, en cas de baisse de taux ≥0,7-1 point sur le capital restant dû. Rachat : par une banque concurrente, qui solde l'ancien prêt et propose un nouveau taux. Pertinent quand le capital restant dépasse 70 k€ et qu'il reste au moins 10 ans de remboursement. Frais à anticiper : indemnités de remboursement anticipé (max 3 % ou 6 mois d'intérêts) + nouveaux frais de dossier.",
      },
    ],
  },
  {
    title: "Fiscalité locale et déménagement",
    emoji: "📑",
    terms: [
      {
        term: "Quotient familial",
        def: "Mécanisme français de calcul de l'IR tenant compte de la composition du foyer (1 part par adulte, 0,5 par enfant à charge, 1 pour 3e enfant et plus). Détermine la tranche marginale d'imposition (TMI). À recalculer si déménagement avec changement de situation familiale.",
      },
      {
        term: "TMI (Tranche Marginale d'Imposition)",
        def: "Taux d'impôt sur le revenu appliqué à la dernière tranche de revenu. Tranches 2025 : 0 %, 11 %, 30 %, 41 %, 45 %. Détermine fiscalité réelle d'un investissement locatif (revenus fonciers s'ajoutent au revenu global).",
      },
      {
        term: "Prélèvements Sociaux (PS)",
        def: "17,2 % sur revenus du capital (loyers, plus-values immobilières, dividendes). S'ajoutent à l'IR. Pour un investisseur TMI 30 % : taux fiscal total revenus locatifs = 30 + 17,2 = 47,2 % sur la base imposable.",
      },
      {
        term: "Cotisation Foncière des Entreprises (CFE)",
        def: "Impôt local payé par les indépendants/auto-entrepreneurs domiciliés à leur adresse résidentielle. Varie fortement par commune (~200 €/an à Marseille, jusqu'à ~600 €/an à Paris). À anticiper pour télétravailleurs freelance changeant de ville.",
      },
      {
        term: "ISF / IFI (Impôt sur la Fortune Immobilière)",
        def: "Remplaçant de l'ISF depuis 2018, ne porte que sur le patrimoine immobilier net >1,3 M€. Tranches 0,5 %-1,5 %. Concerne investisseurs avec plusieurs biens. La résidence principale bénéficie d'un abattement 30 %.",
      },
      {
        term: "Plus-value immobilière",
        def: "Différence entre prix de vente et prix d'achat (+ frais et travaux). Exonérée pour résidence principale. Pour résidence secondaire ou locatif : 19 % IR + 17,2 % PS, soit 36,2 %, avec abattements progressifs (exonération totale IR après 22 ans détention, exonération PS après 30 ans).",
      },
    ],
  },
  {
    title: "Aides au logement et soutiens publics",
    emoji: "🤝",
    terms: [
      {
        term: "APL (Aide Personnalisée au Logement)",
        def: "Aide mensuelle versée par la CAF aux locataires (et à certains accédants) sous condition de ressources. Montant variable selon revenus N-2 du foyer, loyer payé, zone géographique (I/II/III), composition familiale. Pour un étudiant seul en T1 à 600 €/mois en zone II : ~100-180 €/mois. À demander dès la signature du bail — rétroactif uniquement sur le mois de la demande. Versement direct au bailleur possible (tiers payant).",
      },
      {
        term: "Visale (garantie locative gratuite)",
        def: "Caution locative gratuite proposée par Action Logement, ouverte aux moins de 31 ans (tous statuts, étudiants compris) et aux salariés du privé en mobilité dans les 6 mois suivant l'embauche. Couvre les impayés de loyer pendant toute la durée du bail (jusqu'à 36 mensualités). Visa à demander en ligne avant la signature du bail — le bailleur en récupère le numéro et l'enregistre. Souvent plus simple qu'un garant familial, notamment pour primo-locataires ou expat retour.",
      },
      {
        term: "Loc'Avantages (ex-Cosse)",
        def: "Dispositif fiscal incitant les bailleurs à louer en dessous du marché en échange d'une réduction d'impôt (15 % à 65 % des loyers selon le niveau de décote : Loc1 / Loc2 / Loc3). Conventionnement de 6 ans minimum avec l'Anah. Pour un locataire : loyer 15-45 % sous le marché, plafonds de ressources à respecter, dépôt de dossier directement auprès du propriétaire conventionné. Surfaces concernées surtout dans les zones tendues (Paris, Lyon, Bordeaux, Lille).",
      },
      {
        term: "Action Logement (ex-1 % logement)",
        def: "Organisme paritaire collectant la contribution des employeurs ≥50 salariés (0,45 % de la masse salariale) pour financer aides au logement et logements sociaux. Gère Visale, Mobili-Pass, Mobili-Jeune, Loca-Pass, AIDE Mobili-Aide, et propose des logements intermédiaires. À solliciter dès qu'un déménagement est lié à une mutation, embauche, alternance ou formation — la plupart des aides sont gratuites mais peu connues.",
      },
      {
        term: "Mobili-Pass / Mobili-Jeune",
        def: "Aides Action Logement pour salariés du privé mutés ou embauchés à plus de 70 km de leur domicile (Mobili-Pass : prise en charge double loyer ou frais d'agence jusqu'à 3 500 €) ou pour jeunes actifs/alternants de moins de 30 ans en formation pro (Mobili-Jeune : subvention loyer 10-100 €/mois pendant 11 mois, sous plafond de revenus). Demande en ligne dans les 6 mois suivant l'événement déclencheur.",
      },
      {
        term: "Loca-Pass (avance dépôt de garantie)",
        def: "Prêt à 0 % d'Action Logement finançant le dépôt de garantie d'un logement locatif privé ou social, jusqu'à 1 200 €. Remboursable en 25 mois maximum après une franchise de 3 mois. Ouvert aux moins de 30 ans, alternants, salariés du privé en mobilité. Utile pour déménager sans immobiliser de trésorerie — souvent décisif quand le dépôt + 1er loyer + frais d'agence dépassent 3 000 €.",
      },
      {
        term: "FSL (Fonds de Solidarité Logement)",
        def: "Dispositif départemental d'aide d'urgence pour locataires en difficulté : impayés de loyer, dépôt de garantie, premiers loyers, factures d'énergie, frais d'assurance habitation. Conditions de ressources strictes, instruction par le département (CCAS ou travailleurs sociaux). Montant et plafonds variables selon le département. À mobiliser tôt en cas de fragilité financière — la commission peut suspendre une procédure d'expulsion.",
      },
      {
        term: "GLI (Garantie Loyers Impayés)",
        def: "Assurance souscrite par le propriétaire bailleur (et non le locataire) couvrant impayés de loyer, dégradations, frais de procédure. Coût : 2-4 % du loyer annuel charges comprises, payé par le bailleur. Conditions d'éligibilité du locataire : revenus nets ≥ 2,7-3,3 fois le loyer, CDI confirmé ou équivalent. Incompatible avec Visale (un seul dispositif à la fois). Souvent imposée par les agences pour les profils non-CDI standard — connaître les seuils permet de préparer son dossier.",
      },
      {
        term: "MaPrimeAdapt'",
        def: "Aide forfaitaire de l'Anah pour adapter un logement au vieillissement ou au handicap (douche de plain-pied, monte-escalier, élargissement de portes, WC surélevés). Ouverte aux 60+ en perte d'autonomie (GIR 1-6) ou aux personnes en situation de handicap, sous conditions de ressources. Couverture 50-70 % des travaux jusqu'à 22 000 €. Décisive avant un déménagement vers une résidence principale destinée à durer 15-20 ans — préparer le logement pour les années 75-85.",
      },
    ],
  },
  {
    title: "Bail, état des lieux et droits du locataire",
    emoji: "📝",
    terms: [
      {
        term: "Bail (contrat de location)",
        def: "Contrat écrit entre bailleur et locataire, obligatoire pour toute location en résidence principale. Durée minimale : 3 ans (bail vide) ou 1 an (bail meublé, 9 mois pour étudiant). Reconduction tacite à l'identique sauf congé valide. Mentions obligatoires : identité des parties, surface loi Boutin, loyer, charges, dépôt de garantie, DPE, état des risques. Un bail incomplet ou non écrit reste valide mais ouvre des contestations — exiger systématiquement la version signée des deux côtés.",
      },
      {
        term: "État des lieux d'entrée et de sortie",
        def: "Constat écrit et contradictoire de l'état du logement à la remise des clés (entrée) puis à la restitution (sortie). Sert d'unique référence pour évaluer dégradations imputables au locataire. À détailler pièce par pièce, équipement par équipement, idéalement avec photos datées. En cas de désaccord, recourir à un commissaire de justice (huissier) : frais ~150-250 € partagés à 50/50 entre bailleur et locataire. Sans état des lieux, le logement est réputé en bon état à l'entrée — le bailleur ne peut rien retenir au départ.",
      },
      {
        term: "Dépôt de garantie",
        def: "Somme versée à la signature du bail pour couvrir d'éventuels impayés ou dégradations. Plafonné par la loi : 1 mois de loyer hors charges en location vide, 2 mois en meublé. À restituer dans les 1 mois (logement rendu conforme à l'état d'entrée) ou 2 mois (en cas de retenues) après remise des clés. Au-delà, le bailleur doit 10 % du loyer mensuel par mois de retard. À ne pas confondre avec la caution, qui désigne le garant.",
      },
      {
        term: "Caution / Garant",
        def: "Personne (physique ou morale) qui s'engage à payer le loyer si le locataire fait défaut. Caution simple : le bailleur poursuit d'abord le locataire ; caution solidaire (cas courant) : le bailleur peut réclamer directement au garant. Acte de cautionnement obligatoirement manuscrit, daté, signé, avec montant maximal couvert et durée. Visale (Action Logement) remplace gratuitement un garant familial — utile pour primo-locataires, expat retour, jeunes actifs.",
      },
      {
        term: "Préavis de départ (locataire)",
        def: "Délai pendant lequel le locataire doit continuer à payer le loyer après notification de son départ. Bail vide : 3 mois, réduit à 1 mois en zone tendue, mutation pro, perte d'emploi, premier emploi, état de santé, bénéficiaire RSA/AAH, attribution logement social. Bail meublé : 1 mois partout. Notification par lettre recommandée avec AR, remise en main propre contre récépissé, ou acte d'huissier — sinon le préavis n'a pas démarré. Date d'envoi = point de départ.",
      },
      {
        term: "Préavis de congé (bailleur)",
        def: "Le bailleur ne peut donner congé qu'à l'échéance du bail, avec préavis de 6 mois (vide) ou 3 mois (meublé), et uniquement pour vente, reprise (habitation personnelle ou proche désigné) ou motif légitime et sérieux (impayés répétés, troubles de voisinage). Notification par lettre recommandée AR ou acte d'huissier. En cas de vente, le locataire bénéficie d'un droit de préemption au prix proposé. Locataires 65+ aux ressources modestes : congé limité, sauf relogement assuré.",
      },
      {
        term: "Bail mobilité",
        def: "Bail meublé court (1 à 10 mois, non renouvelable, non reconductible) réservé aux salariés en mission, étudiants, alternants, stagiaires, formations pro ou mutations temporaires. Aucun dépôt de garantie possible, mais Visale gratuit obligatoirement accepté. Pas de préavis légal côté locataire (sortie au terme du bail). Utile pour tester une ville avant de s'y installer définitivement — pratique pour expat retour ou candidat à la relocation.",
      },
      {
        term: "Charges et régularisation annuelle",
        def: "Provisions mensuelles versées en plus du loyer pour couvrir les charges récupérables (eau, ascenseur, entretien parties communes, taxe d'enlèvement des ordures ménagères). Régularisation obligatoire chaque année : le bailleur fournit un décompte précis. Si le total réel est inférieur, il rembourse ; supérieur, il facture le complément. Demande de justificatifs possible jusqu'à 6 mois après envoi du décompte. Provisions chroniquement sous-estimées = mauvaise surprise au moment du solde.",
      },
      {
        term: "Trêve hivernale",
        def: "Période du 1ᵉʳ novembre au 31 mars pendant laquelle aucune expulsion locative ne peut être exécutée, même avec décision de justice. Concerne aussi les coupures d'énergie (électricité, gaz, chaleur) à la résidence principale. Ne suspend pas l'obligation de payer le loyer ni les procédures en cours — une expulsion ordonnée avant le 31 octobre s'exécutera dès le 1ᵉʳ avril. Cas exclus : squatteurs, logement insalubre, relogement assuré.",
      },
      {
        term: "Loi Alur (Accès au Logement et un Urbanisme Rénové)",
        def: "Loi de 2014 ayant largement encadré le rapport locatif : bail type obligatoire, plafonnement des frais d'agence, encadrement des loyers en zone tendue, état des lieux normalisé, transparence des charges. Définit aussi la liste limitative des justificatifs qu'un bailleur peut demander (CNI, justificatif de domicile, 3 derniers bulletins de salaire, dernier avis d'imposition, RIB) — toute pièce demandée hors liste est illégale et passible d'amende.",
      },
      {
        term: "Complément de loyer",
        def: "Supplément que peut ajouter un bailleur en zone d'encadrement (Paris, Lille, Lyon-Villeurbanne, Bordeaux, Montpellier, Plaine Commune, Est Ensemble, une partie de l'agglomération de Grenoble et du Pays basque) au-dessus du loyer de référence majoré, justifié par des caractéristiques exceptionnelles : terrasse spacieuse, vue dégagée sur monument, équipements premium, prestations haut de gamme. Doit être détaillé dans le bail. Contestable dans l'année suivant la signature devant la commission départementale de conciliation — restitution rétroactive possible.",
      },
      {
        term: "Décence du logement",
        def: "Critères minimaux légaux d'un logement loué à titre de résidence principale : surface minimale 9 m² et 2,20 m sous plafond (ou volume 20 m³), pas de risque pour la santé/sécurité, équipements essentiels (chauffage, eau potable chaude/froide, évacuation eaux usées, sanitaires intérieurs, électricité aux normes, cuisine), performance énergétique minimale (DPE F maxi à partir de 2025, E en 2034, D en 2034 pour les nouvelles locations). Un logement indécent ouvre droit à : travaux à charge du bailleur, baisse de loyer, suspension de l'APL, dommages et intérêts.",
      },
    ],
  },
  {
    title: "Copropriété et charges collectives",
    emoji: "🏢",
    terms: [
      {
        term: "Copropriété",
        def: "Statut juridique d'un immeuble divisé en lots privatifs (appartement, cave, parking) et parties communes (escalier, toit, façade, ascenseur, jardin). Tout propriétaire d'un lot devient automatiquement copropriétaire des parties communes au prorata de ses tantièmes. Régie par la loi de 1965 et son décret d'application, complétée par la loi ELAN (2018) et la loi Climat & Résilience (2021). À distinguer de la monopropriété : un immeuble entier appartenant à un seul propriétaire ne suit pas ce régime.",
      },
      {
        term: "Syndic de copropriété",
        def: "Mandataire chargé d'administrer l'immeuble : exécution des décisions d'AG, tenue des comptes, paiement des fournisseurs, suivi des travaux, gestion du personnel (gardien). Syndic professionnel (cabinet rémunéré, ~150-300 €/lot/an) ou bénévole (un copropriétaire élu, gratuit, fréquent dans les petites copros <10 lots). Mandat de 1 à 3 ans, renouvelable. Changer de syndic suppose une mise en concurrence : la loi ALUR oblige le conseil syndical à présenter plusieurs devis en AG si demandé.",
      },
      {
        term: "Assemblée générale (AG)",
        def: "Réunion annuelle obligatoire de tous les copropriétaires (parfois extraordinaire en cours d'année) où sont votées les décisions de gestion : approbation des comptes, budget prévisionnel, travaux, élection du conseil syndical, renouvellement du syndic. Convocation par lettre recommandée AR 21 jours avant. Trois majorités : simple (art. 24), absolue (art. 25), double (art. 26) selon la nature de la décision. Un copropriétaire absent peut donner pouvoir, dans la limite de 3 mandats par mandataire (10 % des voix maximum).",
      },
      {
        term: "Conseil syndical",
        def: "Groupe de 3 à 9 copropriétaires bénévoles élus en AG pour assister et contrôler le syndic. Vérifie les comptes, examine les devis travaux, prépare l'ordre du jour des AG, sert d'interlocuteur entre copropriétaires et syndic. Pouvoir consultatif uniquement — les décisions appartiennent à l'AG. Obligatoire dans toute copropriété sauf vote contraire à la majorité absolue. Un conseil actif est l'un des meilleurs indicateurs de santé d'une copro avant achat.",
      },
      {
        term: "Règlement de copropriété",
        def: "Acte notarié fondateur de la copropriété fixant les règles d'usage (destination des lots, autorisations de travaux, usage des parties communes, animaux, bruit) et la répartition des charges. Annexé à tout acte de vente — un copropriétaire ne peut s'y opposer après acquisition. À lire impérativement avant achat : certains règlements interdisent l'exercice d'une activité professionnelle, la location meublée touristique, ou imposent une homogénéité de façade qui empêche le double-vitrage extérieur.",
      },
      {
        term: "Tantièmes / millièmes",
        def: "Quote-part de chaque lot dans la copropriété, exprimée en millièmes (ou parfois dix-millièmes) du total. Détermine deux choses : la répartition des charges générales (entretien, syndic, ascenseur si commun à tous) et le poids des voix en AG. Un T3 de 70 m² au 4ᵉ étage peut représenter ~85/1000 ; un studio en RDC sans ascenseur, ~25/1000. Le calcul tient compte de la surface, l'étage, l'exposition et la consistance du lot — il ne se modifie qu'à l'unanimité.",
      },
      {
        term: "Charges courantes vs travaux",
        def: "Deux budgets distincts en copropriété. Charges courantes (budget prévisionnel) : eau, électricité parties communes, ménage, ascenseur, assurance, honoraires syndic, gardien — payées par provisions trimestrielles, régularisées une fois par an. Charges travaux (hors budget) : ravalement, toiture, ascenseur, chaudière collective — votées au cas par cas en AG et appelées séparément. Un acheteur doit demander au syndic l'état des charges sur les 3 dernières années + le carnet d'entretien pour anticiper les appels futurs.",
      },
      {
        term: "Fonds travaux (loi ALUR)",
        def: "Réserve financière obligatoire depuis 2017 dans toute copropriété de plus de 5 ans, alimentée par une cotisation annuelle d'au moins 5 % du budget prévisionnel (relevée à 2,5 % du montant des travaux du PPT depuis 2024). Versement non remboursable au copropriétaire vendeur — le fonds reste attaché au lot. Indispensable pour amortir les gros travaux sans appel de fonds brutal. Un fonds bien doté (>5 000 €/lot) est un excellent signal de santé ; un fonds proche de 0 dans une vieille copro = alerte.",
      },
      {
        term: "Appel de fonds",
        def: "Demande de paiement émise par le syndic aux copropriétaires : provision trimestrielle (charges courantes), avance de trésorerie (avance permanente), ou appel exceptionnel pour travaux votés. Délai de paiement : 30 jours après notification. Impayés : majoration légale 10 %, puis mise en demeure, puis procédure judiciaire. Les impayés de plusieurs copropriétaires fragilisent la copro entière — toujours vérifier le taux d'impayés (consultable auprès du syndic) avant d'acheter.",
      },
      {
        term: "Plan pluriannuel de travaux (PPT)",
        def: "Document obligatoire depuis la loi Climat & Résilience (2021) pour toute copropriété de plus de 15 ans, projetant les travaux à réaliser sur 10 ans (entretien, sauvegarde de l'immeuble, économies d'énergie). Élaboré par un professionnel certifié, voté à la majorité absolue, mis à jour tous les 10 ans. Sert de base au fonds travaux et permet d'anticiper les ravalements, mises aux normes ascenseur, isolation thermique. Doit être consultable avant tout acte de vente — son absence dans une copro >15 ans est un manquement légal.",
      },
      {
        term: "DPE collectif et audit énergétique",
        def: "Évaluation énergétique de l'immeuble entier (et non lot par lot). DPE collectif obligatoire depuis 2024 pour les copros de plus de 50 lots, étendu à toutes les copros >15 lots en 2025 puis toutes les copros en 2026. Audit énergétique réglementaire requis avant tout PPT dans les copropriétés classées D, E, F ou G. Conditionne l'éligibilité à MaPrimeRénov' Copropriétés (jusqu'à 25 % des travaux d'isolation collective). Un classement F ou G en collectif annonce des travaux lourds à voter dans les 5 ans.",
      },
      {
        term: "Pré-état daté",
        def: "Document remis par le syndic avant la signature du compromis de vente d'un lot en copropriété : montant des charges courantes appelées sur l'année, état des sommes dues par le vendeur, fonds travaux versé, procédures en cours. Complété par l'état daté définitif (article 5 du décret de 1967) à la signature notariée. Permet à l'acquéreur de connaître exactement les engagements financiers transmis avec le lot. Document payant (~250-500 € selon syndic) facturé au vendeur. À examiner ligne par ligne avant tout achat.",
      },
    ],
  },
  {
    title: "Diagnostics, compromis et signature de vente",
    emoji: "🔍",
    terms: [
      {
        term: "DDT (Dossier de Diagnostic Technique)",
        def: "Ensemble obligatoire de diagnostics annexé au compromis puis à l'acte authentique de vente. Réunit DPE, amiante, plomb (CREP), termites, état des installations gaz et électricité, ERP, assainissement non collectif, mérule (zones à risque), bruit (zones aéroportuaires) selon la nature du bien et sa localisation. Coût total ~400-800 € pour un appartement, ~600-1 200 € pour une maison. À la charge du vendeur. Absence ou diagnostic erroné : le vendeur engage sa responsabilité et l'acquéreur peut demander réduction du prix voire annulation de la vente.",
      },
      {
        term: "Diagnostic amiante",
        def: "Repérage obligatoire de l'amiante pour tout logement dont le permis de construire est antérieur au 1ᵉʳ juillet 1997. Vérifie matériaux des listes A (flocages, calorifugeages, faux plafonds) et B (toitures, bardages, conduits, dalles vinyle). Durée de validité illimitée si négatif, repérage périodique tous les 3 ans si positif. Présence d'amiante non dégradée n'interdit pas la vente — la dégradation (état 3) impose travaux de désamiantage (10-50 k€). Diagnostic obligatoire aussi pour les travaux ou la démolition.",
      },
      {
        term: "CREP (Constat de Risque d'Exposition au Plomb)",
        def: "Diagnostic plomb obligatoire pour les logements dont le permis de construire est antérieur au 1ᵉʳ janvier 1949. Repère les revêtements (peintures murales, boiseries, plinthes) contenant plus de 1 mg/cm² de plomb. Validité : 1 an si positif, illimitée si négatif, 6 ans en location. Plomb à un niveau dégradé impose travaux de mise en sécurité avant occupation par des enfants ou femmes enceintes (intoxication = saturnisme). Vendeur tenu d'informer l'acquéreur des risques.",
      },
      {
        term: "État termites et mérule",
        def: "Diagnostic termites obligatoire dans les zones délimitées par arrêté préfectoral (large bande Sud-Ouest, Nouvelle-Aquitaine, Occitanie, vallée du Rhône, Île-de-France partielle). Validité : 6 mois. La mérule (champignon lignivore) fait l'objet d'une obligation déclarative dans les zones identifiées, mais pas d'un diagnostic systématique : le vendeur doit informer l'acquéreur s'il connaît une infestation. Infestation active = travaux 5-30 k€ et dévalorisation immédiate du bien.",
      },
      {
        term: "État des installations gaz et électricité",
        def: "Diagnostics obligatoires pour toute installation gaz ou électricité de plus de 15 ans, à l'occasion d'une vente. Vérifient la sécurité (vétusté, mise à la terre, disjoncteur différentiel, tableau, prises) et signalent les anomalies sans imposer leur réparation avant vente. Validité : 3 ans. Une installation très dégradée n'empêche pas la vente mais informe l'acquéreur du coût futur de mise aux normes (3-15 k€ pour une remise à niveau complète).",
      },
      {
        term: "ERP / ERRIAL (État des Risques)",
        def: "État des Risques et Pollutions, document obligatoire informant l'acquéreur ou locataire des risques naturels (inondation, séisme, mouvement de terrain, retrait-gonflement argiles), miniers, technologiques, radon et pollution des sols affectant le bien. Établi à partir du formulaire officiel et des arrêtés préfectoraux, validité 6 mois. Téléchargeable gratuitement sur errial.georisques.gouv.fr. Indispensable pour mesurer le risque d'un bien en zone PPRI, PPRT ou de retrait-gonflement (fissures structurelles).",
      },
      {
        term: "PPRI / PPRT (Plans de Prévention des Risques)",
        def: "Documents réglementaires délimitant les zones exposées aux risques d'inondation (PPRI) ou technologiques (PPRT, autour de sites SEVESO). Trois niveaux : zone rouge (constructions interdites), zone bleue (constructions autorisées avec prescriptions), zone blanche (sans contrainte). Un bien en zone rouge peut être inconstructible et difficilement assurable. À consulter sur Géorisques avant toute promesse d'achat — déterminant pour les villes littorales, fluviales et industrielles.",
      },
      {
        term: "Diagnostic assainissement non collectif",
        def: "Obligatoire pour les maisons non raccordées au tout-à-l'égout, à effectuer par le SPANC (Service Public d'Assainissement Non Collectif) de la commune. Évalue conformité de la fosse septique ou filière équivalente (filtre à sable, microstation). Validité : 3 ans. Installation non conforme : travaux à exécuter dans l'année suivant la vente (3-12 k€). Souvent négocié en moins-value sur le prix de vente — à ne pas négliger en milieu rural ou périurbain.",
      },
      {
        term: "Compromis de vente (promesse synallagmatique)",
        def: "Avant-contrat engageant réciproquement vendeur et acquéreur : le vendeur s'engage à céder, l'acquéreur à acheter, sous conditions suspensives (obtention du prêt, absence de servitude, etc.). Signature avec un acompte de 5-10 % du prix (séquestre chez le notaire ou l'agence). Rétractation possible par l'acquéreur dans les 10 jours (loi SRU) sans motif ni pénalité. Au-delà, défaut d'exécution = perte de l'acompte ou poursuite en exécution forcée. Délai standard jusqu'à la signature notariée : 2 à 3 mois.",
      },
      {
        term: "Promesse unilatérale de vente",
        def: "Avant-contrat où seul le vendeur s'engage à vendre à un prix fixé pendant un délai d'option (souvent 2-3 mois). L'acquéreur paie une indemnité d'immobilisation (5-10 % du prix), perdue s'il renonce hors conditions suspensives. À enregistrer aux impôts dans les 10 jours (~125 €) sous peine de nullité. Plus souple côté acquéreur que le compromis, moins fréquente — surtout utilisée pour les transactions atypiques (immeubles, terrains à bâtir, biens à diviser).",
      },
      {
        term: "Conditions suspensives",
        def: "Événements futurs et incertains qui conditionnent la conclusion définitive de la vente. La plus courante : obtention du prêt immobilier dans un délai (45 à 60 jours) et à des conditions précises (taux maximal, montant minimal, durée). Autres : purge du droit de préemption urbain, absence de servitude grevant le bien, obtention d'un permis de construire. Si la condition n'est pas réalisée, la vente est caduque et l'acompte restitué à l'acquéreur. À rédiger précisément : taux trop bas ou montant exagéré = clause requalifiée en condition potestative (nulle).",
      },
      {
        term: "Délai de rétractation SRU",
        def: "Délai légal de 10 jours calendaires accordé à tout acquéreur non professionnel d'un logement après signature du compromis (ou de la promesse). Court à partir du lendemain de la première présentation de la lettre recommandée notifiant l'acte signé, ou de la remise en main propre. Rétractation par lettre recommandée AR sans motif à fournir, sans pénalité, avec restitution intégrale de l'acompte sous 21 jours. S'applique aussi aux ventes en VEFA. Ne concerne pas le vendeur, qui est engagé dès signature.",
      },
      {
        term: "Mandat de vente (simple, exclusif, semi-exclusif)",
        def: "Contrat par lequel un vendeur confie la commercialisation de son bien à une agence. Mandat simple : plusieurs agences peuvent vendre + le vendeur lui-même (concurrence, délais longs, prix souvent décoté). Mandat exclusif : une seule agence (engagement de moyens renforcé, durée 3 mois irrévocable, prix mieux tenu, 70 % des ventes nettes plus rapides). Mandat semi-exclusif : une agence + le vendeur (compromis). Durée maximale 3 mois renouvelable, dénonciation après le délai irrévocable. Honoraires payés par le vendeur, parfois renégociés en cas de baisse de prix.",
      },
      {
        term: "VEFA (Vente en l'État Futur d'Achèvement)",
        def: "Achat sur plan d'un logement neuf à construire. L'acquéreur devient propriétaire au fur et à mesure des travaux et paie selon un échéancier réglementaire : 35 % à l'achèvement des fondations, 70 % à la mise hors d'eau, 95 % à l'achèvement, 5 % à la livraison (consignables en cas de réserves). Protégée par la garantie financière d'achèvement (GFA) et la garantie de parfait achèvement (1 an), biennale (2 ans), décennale (10 ans). Délai de réserve à signaler à la livraison : 1 mois. À distinguer du contrat de construction de maison individuelle (CCMI).",
      },
    ],
  },
  {
    title: "Rénovation énergétique et aides travaux",
    emoji: "⚡",
    terms: [
      {
        term: "MaPrimeRénov'",
        def: "Aide principale de l'État pour la rénovation énergétique des logements construits depuis plus de 15 ans. Deux parcours depuis 2024 : par geste (chauffage, isolation ponctuelle, ventilation) et parcours accompagné (rénovation d'ampleur, gain d'au moins deux classes DPE, accompagnateur Rénov' agréé obligatoire). Montants modulés selon quatre profils de revenus (Bleu très modestes, Jaune modestes, Violet intermédiaires, Rose supérieurs). Demande en ligne sur maprimerenov.gouv.fr avant tout démarrage de chantier — devis d'entreprise RGE obligatoire. Cumulable avec CEE, éco-PTZ et aides locales.",
      },
      {
        term: "CEE (Certificats d'Économie d'Énergie)",
        def: "Dispositif qui impose aux fournisseurs d'énergie (EDF, TotalEnergies, Engie, enseignes de carburants) de financer des économies d'énergie chez les particuliers, sous peine d'amende. Se traduit par des primes énergie (chèque, virement, remise en caisse) pour l'isolation, le chauffage, la ventilation ou un thermostat programmable. Cumulables avec MaPrimeRénov'. Deux niveaux : Coup de pouce (montants renforcés sur des gestes prioritaires) et CEE classique. Les offres varient d'un obligé à l'autre pour un même geste — comparer trois ou quatre devis avant de s'engager change souvent la prime de plusieurs centaines d'euros.",
      },
      {
        term: "Éco-PTZ (éco-prêt à taux zéro)",
        def: "Prêt sans intérêts jusqu'à 50 000 € pour une rénovation d'ampleur, 30 000 € pour un bouquet de trois travaux, ou 15 000 € pour un geste unique. Remboursable sur 20 ans maximum. Ouvert à tout propriétaire sans condition de ressources, pour une résidence principale de plus de deux ans. Cumulable avec MaPrimeRénov' et les CEE. Distribué par les banques partenaires, sur présentation de devis d'entreprises RGE. Prolongé jusqu'au 31 décembre 2027.",
      },
      {
        term: "RGE (Reconnu Garant de l'Environnement)",
        def: "Label obligatoire pour qu'une entreprise ouvre droit aux aides (MaPrimeRénov', CEE, éco-PTZ). Décliné par métier : Qualibat, Qualifelec, Qualit'EnR, Qualipac, RGE Éco-Artisan. Renouvellement tous les quatre ans, avec audit chantier. Vérifiable gratuitement sur france-renov.gouv.fr — un devis d'entreprise non RGE est disqualifiant, même pour des travaux parfaitement exécutés. Piège fréquent : un artisan qui sous-traite à une entreprise RGE ne suffit pas ; le titulaire du label doit signer le devis et émettre la facture.",
      },
      {
        term: "Audit énergétique réglementaire",
        def: "Étude obligatoire depuis avril 2023 avant la vente d'une maison individuelle ou d'un immeuble en monopropriété classé F ou G, étendue aux E depuis janvier 2025 et aux D à partir de 2034. Réalisée par un professionnel certifié, elle décrit l'état du bien et propose deux scénarios de travaux, dont un permettant d'atteindre au moins la classe B. Coût de 500 à 1 200 € à la charge du vendeur, valable cinq ans. Annexée à la promesse de vente au même titre que le DPE. À ne pas confondre avec l'audit énergétique incitatif du parcours MaPrimeRénov' accompagné, qui conditionne l'accès aux plafonds d'aide les plus élevés.",
      },
      {
        term: "Passoire thermique",
        def: "Logement classé F ou G au DPE — consommation supérieure à 330 kWh/m²/an d'énergie primaire. Interdit à la location neuve depuis 2025 pour les G, en 2028 pour les F et en 2034 pour les E. Loyer déjà non révisable depuis août 2022. En 2026, environ 4,8 millions de résidences principales concernées en France, dont près d'un tiers louées. Décote fréquente à la revente en zone détendue (5 à 15 % vs équivalent D). Sortie du statut : rénovation d'ampleur permettant un gain d'au moins deux classes, souvent 30 000 à 80 000 € de travaux selon la surface et l'état initial.",
      },
      {
        term: "Pompe à chaleur (PAC)",
        def: "Système de chauffage récupérant les calories de l'air (aérothermie), du sol (géothermie) ou de l'eau (aquathermie) pour chauffer un logement, avec un rendement de 3 à 5 kWh restitués par kWh consommé (coefficient de performance ou COP). Trois familles : air/air (climatisation réversible, ~5 000 à 10 000 € posée), air/eau (remplace une chaudière sur radiateurs ou plancher chauffant, 10 000 à 18 000 €), géothermie (18 000 à 30 000 €, très efficace mais chantier lourd avec captage). Aides possibles : MaPrimeRénov' jusqu'à 5 000 €, CEE Coup de pouce 2 500 à 4 000 €, éco-PTZ, TVA à 5,5 %. Rentabilité par rapport à une chaudière gaz : 6 à 10 ans avec les aides.",
      },
      {
        term: "Isolation thermique (ITE vs ITI)",
        def: "Deux techniques d'isolation des murs. Isolation par l'extérieur (ITE) : bardage ou enduit posé sur un isolant fixé au mur extérieur — préserve la surface habitable, supprime les ponts thermiques, mais coûte 130 à 200 €/m² et nécessite une déclaration préalable de travaux (modification d'aspect de façade). Isolation par l'intérieur (ITI) : contre-cloison isolante posée à l'intérieur, 40 à 90 €/m², perd 5 à 10 cm par mur traité, sans démarche administrative. En copropriété, l'ITE est votée collectivement (façade commune) et revient régulièrement à l'ordre du jour des AG. Aides MaPrimeRénov' : 15 à 75 €/m² selon revenus pour l'ITE, 15 à 25 €/m² pour l'ITI.",
      },
      {
        term: "VMC (Ventilation Mécanique Contrôlée)",
        def: "Système d'aération obligatoire dans tout logement neuf depuis l'arrêté du 24 mars 1982. Simple flux : extrait l'air vicié par les pièces humides et fait entrer l'air neuf par des entrées d'air en menuiserie (400 à 1 200 € posé). Double flux : récupère les calories de l'air extrait pour préchauffer l'air neuf entrant, avec un gain de 10 à 15 % sur la facture chauffage (3 000 à 6 000 € posé, éligible MaPrimeRénov' et CEE). Nettoyage obligatoire des bouches et gaines tous les trois à cinq ans — une VMC encrassée dégrade la qualité de l'air intérieur et favorise humidité, condensation et moisissures.",
      },
      {
        term: "RE2020 (Réglementation Environnementale 2020)",
        def: "Norme applicable à toute construction neuve depuis le 1ᵉʳ janvier 2022 pour le logement, et le 1ᵉʳ juillet 2022 pour les bureaux et l'enseignement. Trois exigences : sobriété énergétique renforcée (besoin bioclimatique Bbio abaissé d'environ 30 % par rapport à la RT 2012), réduction de l'empreinte carbone du bâtiment sur son cycle de vie (indicateurs Ic construction et Ic énergie) et confort d'été mesuré en degrés-heures d'inconfort. En pratique, le chauffage au gaz est de fait exclu en maison individuelle neuve (seuil carbone incompatible) — pompe à chaleur, réseau de chaleur ou solaire thermique s'imposent. Successeur de la RT 2012.",
      },
      {
        term: "Coup de pouce chauffage et isolation",
        def: "Renforcement temporaire des CEE sur des gestes prioritaires : remplacement d'une chaudière fioul ou gaz par une pompe à chaleur, une chaudière biomasse ou un raccordement à un réseau de chaleur, ou isolation des combles et planchers bas. Montants majorés (jusqu'à ~5 000 € pour une PAC air/eau chez les ménages modestes, plusieurs milliers d'euros pour l'isolation d'un plancher bas de maison). Cumulable avec MaPrimeRénov'. À manier avec méfiance : les offres à « 1 € » ont largement disparu, mais des variantes de démarchage agressif subsistent — ne jamais signer un devis présenté à domicile ou par téléphone sans le comparer.",
      },
      {
        term: "Chèque énergie",
        def: "Aide annuelle nominative envoyée par l'État aux foyers modestes, sous plafond de revenu fiscal de référence par unité de consommation. Montant compris entre ~48 € et ~277 € selon les revenus et la composition du foyer. Utilisable pour payer une facture d'électricité, de gaz, de fioul ou de bois, ou pour financer des travaux d'économies d'énergie sur facture d'artisan RGE. Validité un an, avec trois mois supplémentaires pour l'utiliser. Depuis 2024, l'attribution automatique aux nouveaux éligibles a été supprimée : demande à faire sur chequeenergie.gouv.fr si le chèque n'arrive pas alors que les revenus sont éligibles.",
      },
    ],
  },
  {
    title: "École, garde d'enfants et scolarité",
    emoji: "🎒",
    terms: [
      {
        term: "Carte scolaire (sectorisation)",
        def: "Découpage administratif qui rattache chaque adresse à un établissement public précis. Trois autorités se partagent le travail : la commune sectorise les écoles maternelles et élémentaires, le conseil départemental les collèges, la région les lycées. Conséquence directe sur un projet d'installation : deux logements de la même rue peuvent dépendre de deux collèges différents, et le secteur ne se déduit ni du quartier ni de la distance à vol d'oiseau. Se vérifie en mairie pour le premier degré, auprès du conseil départemental pour le collège, avant de signer un bail ou un compromis et non après.",
      },
      {
        term: "Dérogation à la carte scolaire",
        def: "Demande d'inscription dans un établissement public hors de son secteur. Les motifs habituellement recevables sont hiérarchisés par l'académie : situation de handicap, prise en charge médicale à proximité de l'établissement, boursier, fratrie déjà scolarisée sur place, rapprochement du domicile du parent qui garde l'enfant, parcours scolaire particulier (section internationale, bilangue, option rare non proposée dans le secteur). Une dérogation ne s'accorde que dans la limite des places restantes une fois les élèves du secteur affectés : un motif recevable ne garantit rien dans un établissement saturé. Dépôt en mairie pour le premier degré, auprès de la DSDEN ou du conseil départemental pour le collège, au printemps précédant la rentrée.",
      },
      {
        term: "Certificat de radiation",
        def: "Document délivré par le directeur de l'école ou le chef d'établissement quitté, attestant que l'élève n'y est plus inscrit. Il conditionne l'inscription dans le nouvel établissement, qui ne peut pas être finalisée sans lui. À demander dès que le déménagement est certain, avec le dossier scolaire (livret scolaire, bulletins, attestations de compétences), plutôt qu'à la fin du mois d'août quand les secrétariats sont fermés. C'est la démarche la plus souvent oubliée dans un déménagement en cours d'année scolaire.",
      },
      {
        term: "Instruction obligatoire de 3 à 16 ans",
        def: "Depuis la rentrée 2019, l'instruction est obligatoire dès l'âge de 3 ans (contre 6 ans auparavant), et s'y ajoute une obligation de formation jusqu'à 18 ans qui peut prendre la forme d'une scolarité, d'un apprentissage, d'un service civique ou d'un parcours d'insertion. L'obligation porte sur l'instruction, pas sur l'école : l'instruction en famille reste possible mais est passée d'un régime de simple déclaration à un régime d'autorisation préalable délivrée par l'académie, sur l'un des quatre motifs prévus (état de santé, pratique sportive ou artistique intensive, itinérance de la famille, situation propre à l'enfant motivant un projet éducatif).",
      },
      {
        term: "REP / REP+ (éducation prioritaire)",
        def: "Classement des établissements dont le public est socialement le plus défavorisé, assorti de moyens renforcés : classes de grande section, CP et CE1 dédoublées en éducation prioritaire (plafonnées à 24 élèves ailleurs), indemnités et formation spécifiques pour les personnels, dispositifs d'accompagnement et de suivi. REP+ correspond au niveau de difficulté le plus marqué. Le label décrit la composition sociale du secteur, pas la qualité des enseignants ni le destin des élèves : il se lit comme un signal de moyens supplémentaires, jamais comme un verdict sur un établissement ou sur les familles qui y scolarisent leurs enfants.",
      },
      {
        term: "IPS (indice de position sociale)",
        def: "Indicateur construit par la DEPP à partir de la profession des parents, qui résume l'origine sociale moyenne des élèves d'un établissement. Publié en données ouvertes établissement par établissement depuis 2022. C'est le meilleur prédicteur connu des résultats moyens au brevet et au bac, ce qui en fait l'outil de lecture indispensable des palmarès : comparer deux lycées sans regarder leur IPS revient à comparer des recrutements, pas des enseignements. Un établissement à IPS bas dont les résultats dépassent ceux attendus fait mieux son travail qu'un établissement à IPS élevé aux résultats bruts supérieurs.",
      },
      {
        term: "Affelnet",
        def: "Application nationale d'affectation, utilisée pour l'entrée en seconde générale, technologique ou professionnelle, et pour l'entrée en sixième dans certaines académies. L'affectation ne résulte pas du seul ordre des vœux : elle est calculée sur un barème de points combinant secteur géographique, résultats scolaires, situation sociale et priorités académiques. À Paris, le barème intègre depuis 2021 l'IPS du collège d'origine, dans un objectif de mixité. Saisie des vœux au printemps, résultats fin juin ; en cas de déménagement tardif, c'est le service d'affectation de la nouvelle académie qu'il faut saisir directement.",
      },
      {
        term: "Parcoursup",
        def: "Plateforme nationale d'accès à la première année d'enseignement supérieur : formulation des vœux de janvier à mars, confirmation début avril, réponses des formations à partir de fin mai, puis phase complémentaire jusqu'en septembre pour les candidats sans proposition. Compte dans un choix de ville : une commune dotée d'un lycée à CPGE ou d'un pôle BTS et IUT permet de poursuivre sur place, une commune qui n'en a pas impose une décohabitation dès 18 ans, avec le double logement que cela suppose.",
      },
      {
        term: "Établissement privé sous contrat / hors contrat",
        def: "Sous contrat, l'établissement applique les programmes nationaux et prépare les diplômes nationaux, ses enseignants sont rémunérés par l'État, et il n'est pas soumis à la carte scolaire : le recrutement est libre, ce qui en fait la porte de sortie classique quand le collège de secteur ne convient pas. En contrepartie, une contribution familiale est demandée, très variable d'un établissement à l'autre. Environ un élève sur six est scolarisé dans le privé en France. Hors contrat, l'établissement choisit ses programmes et ses méthodes, se finance intégralement sur les frais de scolarité, et reste contrôlé par l'État sur le socle commun de connaissances.",
      },
      {
        term: "Périscolaire et extrascolaire",
        def: "Accueils organisés autour du temps de classe : garderie du matin et du soir, pause méridienne, mercredis, et vacances scolaires pour l'extrascolaire. La compétence est communale ou intercommunale, pas celle de l'Éducation nationale : à programme scolaire identique, l'amplitude horaire, le taux d'encadrement et le tarif changent d'une commune à l'autre. Poste de contrainte majeur pour deux parents qui travaillent, et souvent décisif entre deux communes voisines. À vérifier avec le règlement du service, dont dépendent aussi l'inscription à l'année ou à la carte et les délais de réservation.",
      },
      {
        term: "Quotient familial CAF (à ne pas confondre avec le quotient familial fiscal)",
        def: "Indicateur calculé par la CAF à partir des ressources mensuelles du foyer, des prestations perçues et du nombre de parts. Il sert à tarifer les services locaux : cantine, périscolaire, crèche, centre de loisirs, conservatoire, parfois piscine et transports. Chaque commune fixe librement ses tranches et ses tarifs, si bien qu'un même quotient donne un prix de repas différent d'une commune à l'autre. Rien à voir avec le quotient familial fiscal défini plus haut, qui sert au calcul de l'impôt sur le revenu : les deux portent le même nom et ne se calculent pas de la même façon.",
      },
      {
        term: "Modes de garde : crèche, assistante maternelle, MAM",
        def: "La crèche collective attribue ses places en commission, sur des critères communaux publiés (activité des parents, fratrie, domiciliation, situation sociale) ; dans les communes tendues, l'inscription se dépose pendant la grossesse et une place n'est jamais acquise. L'assistante maternelle est agréée par la PMI du département et accueille les enfants à son domicile : les parents deviennent employeurs, avec contrat de travail, salaire, congés payés et déclaration Pajemploi. La MAM (maison d'assistantes maternelles) regroupe deux à quatre assistantes maternelles dans un local commun, avec le même statut d'emploi direct mais des horaires souvent plus larges.",
      },
      {
        term: "CMG (complément de libre choix du mode de garde)",
        def: "Aide de la CAF qui prend en charge une partie du coût d'une assistante maternelle agréée, d'une garde à domicile ou d'une place en micro-crèche, pour un enfant de moins de 6 ans. Son barème a été refondu en septembre 2025 : la prise en charge suit désormais un taux d'effort progressif selon les revenus, pour rapprocher le reste à charge de celui d'une place en crèche collective, et le droit est étendu au-delà des 6 ans de l'enfant pour les familles monoparentales. Le CMG ne s'applique pas à une place en crèche collective, dont le tarif est déjà calculé sur les ressources.",
      },
      {
        term: "PAI, PAP et PPS",
        def: "Trois dispositifs souvent confondus. Le PAI (projet d'accueil individualisé) organise la scolarité d'un enfant atteint d'une pathologie chronique (allergie alimentaire, asthme, diabète, épilepsie) : traitement, régime, protocole d'urgence. Le PAP (plan d'accompagnement personnalisé) aménage la scolarité en cas de trouble des apprentissages durable, sur constat du médecin scolaire, sans passer par la MDPH. Le PPS (projet personnalisé de scolarisation) relève d'une décision de la CDAPH au sein de la MDPH et peut ouvrir droit à un accompagnement humain (AESH), à du matériel adapté ou à une orientation en ULIS. Aucun des trois ne suit automatiquement l'enfant : un changement d'établissement suppose de le transmettre et de le faire réactiver.",
      },
      {
        term: "Transport scolaire",
        def: "Compétence transférée aux régions par la loi NOTRe, qui peuvent la déléguer aux intercommunalités et aux syndicats de transport. Conséquence : ni le tarif ni les règles d'éligibilité ne sont nationaux. Selon la région, le service est gratuit, forfaitaire ou facturé par trimestre, et il est fréquemment réservé aux élèves habitant au-delà d'une distance minimale de leur établissement de secteur. Une dérogation obtenue hors secteur fait souvent perdre le droit au transport pris en charge. À vérifier auprès de l'autorité organisatrice avant d'arbitrer entre deux communes en périurbain, où le budget transport peut peser autant que l'écart de loyer.",
      },
    ],
  },
  {
    title: "Assurance habitation et catastrophes naturelles",
    emoji: "🌊",
    terms: [
      {
        term: "Multirisque habitation (MRH) : qui doit s'assurer",
        def: "Le locataire est tenu de s'assurer contre les risques locatifs et de remettre une attestation chaque année : à défaut, le bailleur peut souscrire un contrat pour son compte et lui en refacturer le coût, ou engager la résiliation du bail. Le copropriétaire, occupant ou bailleur, doit au minimum une responsabilité civile depuis la loi ALUR. Le propriétaire qui occupe sa maison individuelle n'a, lui, aucune obligation légale — mais sa banque l'exigera tant que le prêt court, et un sinistre non assuré reste intégralement à sa charge. Un contrat qui couvre les dommages aux biens embarque obligatoirement la garantie catastrophes naturelles décrite ci-dessous.",
      },
      {
        term: "Garantie catastrophes naturelles (cat-nat)",
        def: "Régime créé par la loi du 13 juillet 1982 : tout contrat couvrant les dommages aux biens comporte d'office cette garantie, aucun assureur ne peut l'exclure et aucune franchise contractuelle ne s'y substitue. Elle indemnise les dommages matériels directs causés par l'intensité anormale d'un agent naturel — inondation, coulée de boue, submersion marine, sécheresse et réhydratation des sols, séisme, mouvement de terrain, avalanche, cyclone. Attention au périmètre : la tempête, la grêle et le poids de la neige n'en relèvent pas, ils dépendent d'une garantie distincte du contrat, généralement acquise mais avec ses propres plafonds et franchises. Vérifier laquelle joue évite de croire à tort qu'un arrêté est nécessaire.",
      },
      {
        term: "Arrêté de catastrophe naturelle",
        def: "La garantie cat-nat ne se déclenche pas parce que le sinistre est spectaculaire : il faut un arrêté interministériel publié au Journal officiel, qui nomme la commune, le phénomène et la période concernée. C'est le maire qui dépose la demande auprès de la préfecture, à partir des déclarations des habitants — d'où l'intérêt de se signaler en mairie même quand on ne sait pas encore si le dossier aboutira. Depuis la réforme de 2021, l'assuré dispose de 30 jours après publication de l'arrêté pour déclarer son sinistre, l'assureur doit verser une provision dans les deux mois et solder l'indemnité dans le mois suivant l'accord, et les frais de relogement d'urgence d'une résidence principale devenue inhabitable sont pris en charge. Un refus de reconnaissance est motivé et peut être contesté.",
      },
      {
        term: "Franchise légale cat-nat",
        def: "Elle est fixée par l'État, pas par le contrat : 380 € pour les biens à usage d'habitation, et 1 520 € lorsque les dommages sont dus à la sécheresse et à la réhydratation des sols. Elle n'est pas rachetable — aucune formule, si complète soit-elle, ne la fait disparaître, et une publicité qui promet le contraire parle d'autre chose. Conséquence pratique sur des fissures de sécheresse : les premiers 1 520 € de reprise restent à votre charge à chaque sinistre reconnu, ce qui rend le petit désordre récurrent bien moins couvert qu'on ne le croit.",
      },
      {
        term: "Surprime cat-nat",
        def: "Le régime est financé par une majoration uniforme ajoutée à la prime de tous les contrats dommages aux biens, quel que soit le niveau d'exposition du logement — c'est le mécanisme de solidarité qui permet d'assurer une maison en zone inondable au même taux qu'un appartement à l'abri. Son taux est fixé par l'État et non par l'assureur : porté au 1ᵉʳ janvier 2025 à 20 % de la prime pour les biens et 9 % pour les véhicules, contre 12 % et 6 % auparavant. Cette hausse explique une part de l'augmentation des cotisations constatée cette année-là, indépendamment de tout changement de garanties. Elle figure sur l'avis d'échéance sous une ligne dédiée.",
      },
      {
        term: "CCR (Caisse centrale de réassurance)",
        def: "Réassureur public qui bénéficie de la garantie de l'État et auprès duquel la plupart des assureurs se réassurent pour la part cat-nat de leur portefeuille. C'est ce qui permet au régime d'absorber un événement majeur sans que l'assureur d'une région sinistrée fasse défaut, et ce qui justifie que le tarif et la franchise soient fixés par la puissance publique plutôt que par le marché. La CCR publie chaque année des projections de coût du régime : c'est la source qui documente la montée en charge de la sécheresse et de l'inondation à l'horizon 2050.",
      },
      {
        term: "RGA (retrait-gonflement des argiles)",
        def: "Les sols argileux se rétractent en période sèche et gonflent en se réhydratant ; ce mouvement différentiel sous les fondations fissure les maisons individuelles, presque jamais les immeubles collectifs correctement fondés. C'est devenu, avec l'inondation, l'un des deux grands postes de coût du régime cat-nat. L'exposition se lit commune par commune sur Géorisques : en aléa moyen ou fort, la loi ÉLAN impose une étude géotechnique préalable à la vente d'un terrain constructible non bâti, puis une étude de conception ou le respect de techniques constructives définies pour la maison qui y sera bâtie. Un régime propre aux désordres de sécheresse s'applique aux sinistres les plus récents : il vise à financer la réparation durable de la cause, pas seulement les reprises esthétiques de la fissure.",
      },
      {
        term: "Fonds Barnier (FPRNM)",
        def: "Fonds de prévention des risques naturels majeurs, alimenté par un prélèvement sur la surprime cat-nat et inscrit au budget de l'État depuis 2021. Il finance deux choses très différentes : l'acquisition amiable ou l'expropriation des biens les plus gravement menacés, indemnisés sans tenir compte de la décote due au risque, et la subvention des travaux de réduction de vulnérabilité — jusqu'à 80 % du coût pour un particulier lorsque les travaux sont prescrits par un plan de prévention des risques approuvé. C'est le seul dispositif qui rend finançable la mise en sécurité d'un logement déjà exposé : à vérifier auprès de la mairie ou de la DDT avant d'écarter un bien pour son coût de mise à niveau.",
      },
      {
        term: "Taxe GEMAPI",
        def: "La gestion des milieux aquatiques et la prévention des inondations est une compétence obligatoire des intercommunalités depuis 2018 : digues, berges, ouvrages de ralentissement. Pour la financer, l'intercommunalité peut lever une taxe facultative plafonnée à 40 € par habitant et par an, répartie sur les taxes foncières et la cotisation foncière des entreprises. Elle n'apparaît pas comme une ligne « inondation » sur l'avis d'imposition mais gonfle la taxe foncière, ce qui explique une partie des écarts entre deux communes voisines. Son existence signale un territoire qui investit dans la protection : à lire comme une information sur le risque local autant que comme un coût.",
      },
      {
        term: "Recul du trait de côte",
        def: "L'érosion littorale est un phénomène lent et prévisible, donc explicitement hors du champ de la garantie cat-nat, qui ne couvre que l'intensité anormale d'un événement : une maison qui perd la falaise sous elle n'est pas indemnisée à ce titre, contrairement à la submersion marine lors d'une tempête. La loi Climat et Résilience de 2021 a créé une liste de communes exposées, fixée par décret et élargie depuis, tenues de cartographier l'horizon 0-30 ans et 30-100 ans dans leur document d'urbanisme et d'en informer acquéreurs et locataires. Dans ces zones, la constructibilité et la valeur de revente sont conditionnées par un horizon daté, et un bail réel d'adaptation à l'érosion côtière permet une occupation à durée limitée. Le vérifier avant tout achat en front de mer.",
      },
      {
        term: "BCT (Bureau central de tarification)",
        def: "Instance à saisir quand un assureur refuse de couvrir un logement jugé trop exposé — zone rouge d'un plan de prévention, sinistres cat-nat répétés, désordres de sécheresse en cours. Le BCT ne cherche pas un assureur à votre place : il fixe la prime à laquelle l'assureur que vous avez désigné est tenu de vous couvrir. La saisine est gratuite et se fait par lettre recommandée avec le refus écrit à l'appui. C'est le recours qui manque le plus souvent au dossier d'un acheteur qui s'entend dire qu'un bien est « inassurable » : l'assurabilité se négocie, elle ne s'obtient pas seulement au guichet.",
      },
      {
        term: "Valeur à neuf et vétusté déduite",
        def: "L'indemnisation de base d'un sinistre se calcule en valeur d'usage : coût de reconstruction ou de remplacement, moins un abattement de vétusté qui peut atteindre plusieurs dizaines de pourcents sur une toiture ou une installation ancienne. La garantie « valeur à neuf » rembourse tout ou partie de cette vétusté, le plus souvent dans une limite exprimée en pourcentage de la valeur du bien et à condition de reconstruire ou de remplacer dans un délai contractuel. C'est la clause qui décide de ce que vous touchez réellement après un dégât des eaux ou un incendie, bien plus que le montant du capital mobilier affiché en tête de contrat.",
      },
    ],
  },
  {
    title: "Santé, médecin traitant et accès aux soins",
    emoji: "🩺",
    terms: [
      {
        term: "Médecin traitant",
        def: "Le médecin que vous désignez comme porte d'entrée de vos soins. La déclaration est conjointe — elle se fait en consultation, par télétransmission depuis la carte Vitale ou sur le formulaire S3704 — gratuite, et modifiable à tout moment sans avoir à vous justifier. Ce n'est pas une obligation légale, mais son absence coûte cher au remboursement (voir ci-dessous). Deux points que personne ne dit à un nouvel arrivant : un médecin n'est pas tenu d'accepter, et il peut refuser au seul motif que sa patientèle est complète ; et pour un enfant de moins de 16 ans, c'est un parent qui déclare, en général le pédiatre ou le généraliste de famille. Changer de région n'annule pas la déclaration précédente : tant que vous n'en faites pas une nouvelle, votre médecin traitant reste celui d'avant, à 500 km.",
      },
      {
        term: "Parcours de soins coordonnés",
        def: "Règle qui veut que le médecin traitant oriente vers le spécialiste. Hors de ce circuit — pas de médecin traitant déclaré, ou spécialiste consulté de sa propre initiative — le taux de remboursement de l'Assurance maladie tombe de 70 % à 30 % du tarif de base, et s'y ajoute une majoration du ticket modérateur qu'un contrat responsable n'a pas le droit de couvrir. L'accès reste direct, sans pénalité, pour le gynécologue, l'ophtalmologiste, le stomatologue, la sage-femme et le psychiatre entre 16 et 25 ans, ainsi qu'en urgence ou loin de chez soi. C'est le premier poste de reste à charge évitable après un déménagement, et il court tant que la nouvelle déclaration n'est pas faite.",
      },
      {
        term: "Ticket modérateur",
        def: "La part du tarif de base laissée à votre charge après le remboursement de l'Assurance maladie : 30 % sur une consultation remboursée à 70 %, davantage sur certains actes. C'est ce que couvre en priorité une complémentaire santé. À ne pas confondre avec le dépassement d'honoraires, qui se situe au-delà du tarif de base, ni avec les franchises ci-dessous, qu'aucune complémentaire n'a le droit de rembourser. Trois lignes différentes sur un même relevé, trois logiques différentes.",
      },
      {
        term: "Participation forfaitaire et franchise médicale",
        def: "Sommes retenues d'office sur vos remboursements, indépendantes du taux de prise en charge. La participation forfaitaire est de 2 € par consultation et par acte de biologie ou de radiologie depuis le 15 mai 2024. La franchise médicale est de 1 € par boîte de médicament, 1 € par acte paramédical et 4 € par transport sanitaire, avec des butoirs journaliers de 4 € et 8 €. Chacun des deux dispositifs est plafonné à 50 € par an et par personne. Aucun contrat responsable ne peut les rembourser — c'est le sens même du mécanisme. Sont exonérés les moins de 18 ans, les femmes enceintes à partir du 6ᵉ mois et les bénéficiaires de la CSS ou de l'AME ; les personnes en ALD, contrairement à une idée très répandue, les paient comme tout le monde. ⚠️ Le 23 juillet 2026, le gouvernement a annoncé le doublement des deux plafonds, à 100 € chacun. Le décret n'était pas publié au Journal officiel à la rédaction de cette fiche et le texte s'applique environ deux mois après sa parution : vérifiez ce qui est en vigueur avant de bâtir un budget dessus.",
      },
      {
        term: "Secteur 1, secteur 2 et OPTAM",
        def: "Un médecin de secteur 1 applique le tarif conventionné : 30 € pour une consultation de généraliste depuis le 22 décembre 2024, contre 26,50 € auparavant. Un médecin de secteur 2 fixe librement ses honoraires. La nuance qui coûte, et qui n'apparaît sur aucune plaque : s'il n'a pas adhéré à l'OPTAM (option de pratique tarifaire maîtrisée, par laquelle il s'engage à contenir ses dépassements), la base même du remboursement retombe à 23 € pour une consultation de généraliste — vous perdez donc sur le tarif de référence en plus de payer le dépassement. Adhérent OPTAM, il rembourse sur la base du secteur 1. Le secteur et l'adhésion figurent dans l'annuaire santé de l'Assurance maladie : à regarder avant de prendre rendez-vous, pas après.",
      },
      {
        term: "ALD (affection de longue durée)",
        def: "Statut ouvert par un protocole de soins rédigé par le médecin traitant et validé par le service médical de la caisse, pour une trentaine d'affections listées et quelques situations hors liste. Il exonère du ticket modérateur, à 100 %, mais uniquement sur les soins en rapport avec l'affection : le reste de la médecine courante est remboursé normalement. Restent dus dans tous les cas les dépassements d'honoraires, le forfait journalier hospitalier, les participations forfaitaires et les franchises. Un déménagement ne remet pas l'exonération en cause — le dossier suit le transfert de caisse — mais le protocole est lié au médecin traitant : le redéclarer fait partie des démarches à ne pas repousser.",
      },
      {
        term: "Complémentaire santé, contrat responsable et 100 % Santé",
        def: "La complémentaire (« mutuelle » dans le langage courant, quel que soit le statut de l'organisme) rembourse principalement le ticket modérateur et une part des dépassements. La quasi-totalité des contrats sont dits responsables, ce qui n'est pas un label commercial mais un cahier des charges fiscal : le contrat doit prendre en charge intégralement les paniers 100 % Santé en optique, en audiologie et en dentaire prothétique — lunettes, appareils auditifs et prothèses sans reste à charge — et il lui est interdit de rembourser les franchises, les participations forfaitaires et la majoration hors parcours de soins. Un salarié du secteur privé bénéficie du contrat collectif de son employeur, financé au moins pour moitié par lui : à intégrer dans la comparaison quand un déménagement s'accompagne d'un changement de statut.",
      },
      {
        term: "CSS (Complémentaire santé solidaire)",
        def: "Remplace depuis 2019 la CMU-C et l'ACS. Sous plafond de ressources elle est gratuite ; au-dessus d'un second plafond elle est payante, avec une participation plafonnée à 1 € par jour et par personne, barème par âge allant de 8 €/mois avant 30 ans à 30 €/mois à partir de 70 ans. Du 1ᵉʳ avril 2026 au 31 mars 2027, le plafond de la version gratuite est de 868 €/mois pour une personne seule et 1 303 € pour un couple ; celui de la version payante, de 1 172 € et 1 759 €. Elle couvre le ticket modérateur, le forfait journalier hospitalier et les paniers 100 % Santé, et les professionnels ne peuvent pas facturer de dépassement à ses bénéficiaires.",
      },
      {
        term: "Carte Vitale et Mon espace santé",
        def: "Deux choses distinctes qu'on confond souvent. La carte Vitale porte vos droits, pas votre dossier médical : elle est nationale, un déménagement ne la remplace pas, et sa mise à jour en pharmacie ou en borne ne sert qu'à y réinscrire des droits qui ont changé. Mon espace santé est le carnet de santé numérique, ouvert automatiquement à chaque assuré sauf refus explicite, qui héberge le dossier médical partagé : comptes rendus, résultats, vaccinations. C'est lui qui rend un changement de médecin traitant moins coûteux en informations perdues, à condition que les documents y aient été déposés — beaucoup de praticiens ne le font pas encore systématiquement, et rien ne vous empêche d'y verser vous-même ce que vous détenez avant de partir.",
      },
      {
        term: "Changer de caisse en déménageant",
        def: "Le changement d'adresse se déclare depuis le compte ameli, rubrique « Mes démarches », ou au 36 46. Si vous changez de département, votre dossier est transféré à la caisse primaire correspondante — droits, historique de remboursements, ALD — et la nouvelle caisse vous écrit une fois l'opération faite ; c'est la seule confirmation fiable que le transfert a abouti. Prévenir une quinzaine de jours avant le déménagement évite les remboursements envoyés à l'ancienne adresse. Ce qui ne se fait pas tout seul, en revanche : redéclarer un médecin traitant, et prévenir votre complémentaire, dont les tarifs sont souvent zonés.",
      },
      {
        term: "APL (accessibilité potentielle localisée)",
        def: "⚠️ Rien à voir avec l'Aide personnalisée au logement, qui porte le même sigle dans ce glossaire : c'est l'indicateur d'accès aux soins construit par la DREES et l'IRDES depuis 2012, calculé commune par commune. Il s'interprète comme le nombre de consultations accessibles par an et par habitant, en tenant compte de l'activité réelle des médecins environnants et d'une demande pondérée par l'âge de la population — donc bien plus fin qu'une densité de médecins au kilomètre carré, qui ignore aussi bien les cabinets saturés que les communes voisines. Le seuil de sous-densité usuel est de 2,5 consultations par an et par habitant chez les généralistes ; en 2024, 6,3 millions de personnes vivaient sous ce seuil, soit environ 9 % de la population. C'est la mesure à demander quand une annonce immobilière parle de « proximité des services ».",
      },
      {
        term: "Désert médical, ZIP et ZAC",
        def: "« Désert médical » est une expression de presse, pas une catégorie administrative — aucune aide, aucun droit n'y est attaché. Ce qui existe juridiquement, c'est le zonage arrêté par chaque agence régionale de santé selon une méthodologie nationale fixée en 2017 en application de la loi de modernisation du système de santé de 2016. Il distingue les zones d'intervention prioritaire (ZIP), les plus dépourvues, qui ouvrent droit aux aides conventionnelles de l'Assurance maladie à l'installation et au maintien, et les zones d'action complémentaire (ZAC), moins touchées, soutenues pour éviter que la situation ne se dégrade. Le zonage se consulte sur le site de l'ARS de la région et se révise périodiquement : regarder le millésime avant de conclure quoi que ce soit d'une carte trouvée en ligne.",
      },
      {
        term: "MSP, centre de santé et CPTS",
        def: "Trois structures qu'on croise partout dans les communes qui recrutent des médecins, et qui ne sont pas interchangeables. La maison de santé pluriprofessionnelle (MSP) réunit des professionnels libéraux, payés à l'acte, autour d'un projet de santé commun : 2 644 recensées en 2024, pour un objectif national de 4 000 en 2027. Le centre de santé emploie des soignants salariés — par une commune, une mutuelle, une association — pratique le tiers payant et les tarifs de secteur 1. La communauté professionnelle territoriale de santé (CPTS) n'est pas un lieu mais une coordination à l'échelle d'un bassin de vie, qui peut fédérer plusieurs MSP, des cabinets isolés et des centres. En pratique, quand vous cherchez un médecin traitant dans une zone tendue, ce sont souvent la MSP et le centre de santé qui prennent encore de nouveaux patients.",
      },
      {
        term: "Forfait journalier hospitalier et forfait patient urgences",
        def: "Le forfait journalier est la participation aux frais d'hébergement à l'hôpital, due par jour de séjour y compris le jour de sortie, quel que soit votre taux de remboursement et même en ALD : 23 € par jour depuis le 1ᵉʳ mars 2026, 17 € en service psychiatrique, contre 20 € et 15 € auparavant. Le forfait patient urgences (FPU) est dû pour un passage aux urgences non suivi d'une hospitalisation : 23 € depuis la même date, contre 19,61 €, avec un montant minoré pour les personnes en ALD ou en accident du travail. Ces deux forfaits-là, à la différence des franchises, sont couverts par la quasi-totalité des complémentaires — vérifiable en une ligne sur le tableau de garanties.",
      },
      {
        term: "SAS (service d'accès aux soins) et 116 117",
        def: "Cabinet fermé, aucun rendez-vous avant trois semaines : le réflexe des urgences est souvent le mauvais. Le 116 117, numéro de la permanence des soins ambulatoires, et le 15 mènent tous deux à une régulation médicale qui trie l'urgence vitale et le soin non programmé, et qui peut orienter vers un praticien de garde ou un créneau libéré, avec pour objectif affiché une prise en charge sous 48 heures. Le décret qui en fixe l'organisation date de juin 2024, mais le déploiement est inégal d'un département à l'autre et l'offre de garde varie selon les territoires. C'est une chose à vérifier à l'arrivée dans une nouvelle commune — pas le soir où l'on en a besoin.",
      },
    ],
  },
  {
    title: "Transports, voiture et stationnement",
    emoji: "🚉",
    terms: [
      {
        term: "AOM (autorité organisatrice de la mobilité)",
        def: "La collectivité qui décide du réseau : tracés, fréquences, tarifs, et s'il y aura un tramway ou seulement des bus. C'est presque toujours l'intercommunalité, pas la commune — d'où le fait qu'un réseau s'arrête à la limite de l'agglomération et non à celle de la ville. La loi d'orientation des mobilités (LOM) laissait aux communautés de communes jusqu'au 31 décembre 2020 pour prendre la compétence ; à défaut, la région est devenue AOM à leur place le 1ᵉʳ juillet 2021, l'objectif étant qu'aucun territoire ne reste sans autorité responsable. Avant de signer un bail en périphérie, la question utile n'est donc pas « y a-t-il un bus » mais « quelle AOM couvre cette commune » : c'est elle qui répond de la desserte, et elle seule qui peut la faire évoluer.",
      },
      {
        term: "Versement mobilité",
        def: "Contribution due par les employeurs d'au moins 11 salariés implantés sur le territoire d'une AOM qui l'a instituée. Collectée par l'Urssaf puis reversée à l'autorité, elle finance l'essentiel de l'exploitation des réseaux urbains ; le taux est fixé librement par l'AOM dans la limite d'un plafond légal qui dépend du type de territoire (le plus élevé, en Île-de-France, dépasse 3 % de la masse salariale), et il est révisé deux fois par an, au 1ᵉʳ janvier et au 1ᵉʳ juillet. C'est la mécanique qui explique une bonne part de la carte des transports français : un réseau se paie d'abord avec les salaires versés sur place. À population égale, une ville qui concentre des emplois peut financer un tramway là où une ville résidentielle tient difficilement un réseau de bus — la qualité de desserte suit l'emploi avant de suivre le nombre d'habitants.",
      },
      {
        term: "Prise en charge à 50 % de l'abonnement de transport",
        def: "Une obligation de l'employeur, pas un avantage à négocier : l'article L3261-2 du code du travail lui impose de rembourser au moins la moitié du coût de l'abonnement de transport en commun ou de vélo en libre-service utilisé pour le trajet domicile-travail, sur présentation du titre. Elle vaut pour tout le monde — CDI, CDD, apprentis, intérimaires, temps partiel. L'employeur peut aller au-delà : la part facultative reste exonérée de cotisations sociales et d'impôt jusqu'à 75 % du prix de l'abonnement, régime prolongé jusqu'au 31 décembre 2026. À intégrer dans la comparaison de deux villes : un abonnement urbain affiché 600 €/an coûte au maximum 300 € au salarié.",
      },
      {
        term: "Forfait mobilités durables (FMD)",
        def: "Somme que l'employeur peut verser — facultative, à la différence des 50 % ci-dessus — au salarié qui vient travailler à vélo, en covoiturage, en trottinette électrique ou en autopartage peu émetteur. Exonérée de cotisations et d'impôt jusqu'à 600 €/an dans le secteur privé et 300 €/an dans la fonction publique d'État ; cumulable avec la prise en charge de l'abonnement de transport dans une limite globale de 900 €/an. Beaucoup d'accords d'entreprise l'ont ouvert sans que personne ne le demande : le réclamer suppose d'abord de savoir qu'il existe.",
      },
      {
        term: "Vignette Crit'Air (certificat qualité de l'air)",
        def: "Pastille qui classe un véhicule d'après sa motorisation et sa norme Euro, obligatoire pour circuler dans une ZFE (définie plus haut, section urbanisme) et lors des épisodes de pollution. Le classement dépend de la date de première immatriculation et de la motorisation, pas de l'état apparent du véhicule, et la vignette se commande sur le site officiel de l'État. Les dérogations existent mais sont locales et datées : la métropole de Lyon a par exemple ouvert aux véhicules Crit'Air 3 une dérogation pour les personnes travaillant entre 21 h et 6 h plus de 52 jours par an, valable du 1ᵉʳ janvier 2025 au 31 décembre 2026. Avant d'acheter un diesel ancien ou de déménager dans une métropole, le calendrier à lire est celui de cette métropole, pas la règle nationale.",
      },
      {
        term: "FPS (forfait post-stationnement)",
        def: "Depuis le 1ᵉʳ janvier 2018, ne pas payer son stationnement en voirie n'est plus une amende pénale mais un forfait dont chaque commune fixe le montant, rue par rue si elle le souhaite : l'ancien tarif national de 17 € a disparu, et deux villes voisines peuvent afficher des barèmes sans rapport l'un avec l'autre. La contestation passe obligatoirement par un RAPO (recours administratif préalable obligatoire) déposé dans le mois suivant la notification, puis, en cas de rejet ou de silence d'un mois, par la Commission du contentieux du stationnement payant, juridiction spécialisée qui siège à Limoges. Le piège est là : le RAPO n'interrompt pas le délai de paiement de trois mois, et le forfait impayé est majoré de 50 € au-delà.",
      },
      {
        term: "Gratuité des transports et tarification solidaire",
        def: "Une quarantaine de réseaux français sont aujourd'hui entièrement gratuits, presque tous portés par des agglomérations moyennes : le Niortais en 2017, Dunkerque en 2018, Grand Calais en 2020. Montpellier a franchi le pas le 21 décembre 2023 pour les habitants des 31 communes de la métropole, ce qui en fait la plus grande métropole européenne à l'avoir fait. Deux précisions avant d'en faire un critère de choix : la gratuité est réservée aux résidents et suppose de demander un pass, elle ne couvre donc ni les visiteurs ni les salariés qui habitent hors du périmètre ; et elle est financée par le versement mobilité, pas par la billetterie. Gratuit ne veut pas dire bon : la question qui décide d'un quotidien reste la fréquence.",
      },
      {
        term: "Carte grise : changement d'adresse",
        def: "Un déménagement oblige à déclarer sa nouvelle adresse sur le certificat d'immatriculation dans le mois qui suit l'installation, en ligne sur l'ANTS ; au-delà, c'est 135 € en cas de contrôle. Pour un véhicule déjà immatriculé au format SIV, les trois premiers changements d'adresse sont gratuits : l'ANTS envoie une étiquette autocollante à apposer sur la carte grise existante. Au quatrième, un titre neuf est édité et facturé au tarif de la redevance d'acheminement, 2,76 € en 2026. La démarche se fait seul sur le site officiel — les intermédiaires payants n'accélèrent rien.",
      },
      {
        term: "CMI stationnement (carte mobilité inclusion)",
        def: "Donne le droit de stationner gratuitement et sans limitation de durée sur toutes les places ouvertes au public, y compris celles qui ne sont pas réservées aux personnes handicapées. Une commune peut plafonner cette durée, mais jamais en dessous de douze heures. Les places réservées, matérialisées par arrêté du maire, sont destinées aux seuls titulaires de cette carte ou de la carte européenne de stationnement. À regarder avant un déménagement concernant une personne à mobilité réduite : le droit est national et identique partout, mais la densité de places réservées est une décision communale, donc très variable d'une ville à l'autre.",
      },
      {
        term: "Barème kilométrique",
        def: "Barème publié par l'administration fiscale, croisant la puissance fiscale du véhicule et les kilomètres parcourus, qui sert à déduire ses trajets domicile-travail en frais réels plutôt que par l'abattement forfaitaire de 10 %. Il n'a pas été revalorisé en 2026, pour la quatrième année consécutive — la dernière hausse remonte à 2023 — alors que le prix d'achat et l'entretien d'un véhicule, eux, ont bougé. Les véhicules électriques bénéficient d'une majoration de 20 % du barème. C'est l'outil qui rend chiffrable l'arbitrage central d'un déménagement en périphérie : un loyer plus bas contre trente kilomètres de plus, deux fois par jour.",
      },
      {
        term: "Stationnement vélo sécurisé en gare",
        def: "Le décret n° 2021-741 du 8 juin 2021, pris pour l'application de la LOM, impose des stationnements vélo sécurisés à 1 133 gares — celles dont la fréquentation dépasse 100 000 voyageurs par an, soit environ 37 % des gares françaises — avec un nombre minimal de places calculé sur la fréquentation quotidienne entrante (4 %, 2 % en Île-de-France) et une échéance fixée au 1ᵉʳ janvier 2024. L'échéance n'a pas été tenue : 46 % des gares concernées atteignaient l'objectif à la date limite, 54 % six mois plus tard. Pour qui envisage un quotidien vélo + train, l'équipement de sa gare se vérifie donc sur place et ne se déduit pas du texte.",
      },
      {
        term: "Aides à l'achat d'un vélo",
        def: "Le bonus vélo national et la prime à la conversion ont pris fin le 14 février 2025 : il n'existe plus d'aide de l'État à l'achat d'un vélo, électrique ou non. Ce qui subsiste est local — région, département, métropole, parfois commune — donc très inégal d'un territoire à l'autre, avec des montants, des plafonds de ressources et des conditions de résidence qui changent d'une année sur l'autre. C'est un critère rarement regardé au moment de choisir une ville alors qu'il peut valoir plusieurs centaines d'euros, et il se vérifie auprès de la collectivité, pas auprès du vendeur.",
      },
      {
        term: "TER : c'est la région qui fixe les prix",
        def: "La région est l'autorité organisatrice du transport express régional : elle décide de l'offre, et depuis la réforme ferroviaire de 2014 elle fixe librement les tarifs des lignes qu'elle organise, avec ses propres abonnements et cartes de réduction. Conséquence pratique pour un navetteur : deux trajets de longueur comparable peuvent coûter des sommes très différentes de part et d'autre d'une limite régionale, et un déménagement qui traverse cette limite change la grille tarifaire et pas seulement la distance. Le prix réel se lit sur le site TER de la région d'arrivée, jamais sur une moyenne nationale.",
      },
    ],
  },
  {
    title: "Emploi, chômage et mobilité professionnelle",
    emoji: "📈",
    terms: [
      {
        term: "Zone d'emploi (Insee)",
        def: "Espace à l'intérieur duquel la plupart des actifs résident et travaillent, découpé indépendamment des limites administratives : le zonage en vigueur, établi en 2020, compte 306 zones contre 321 auparavant. C'est le plus petit découpage sur lequel l'Insee diffuse un taux de chômage localisé, publié chaque trimestre par région, par département et par zone d'emploi ; ce niveau fin n'est pas produit pour Mayotte ni pour la Guyane. Autrement dit, il n'existe pas de taux de chômage trimestriel à la commune, et c'est la raison pour laquelle la sous-page emploi de ce site raisonne au département et publie un niveau plutôt qu'un pourcentage qu'elle ne pourrait pas sourcer.",
      },
      {
        term: "Taux de chômage localisé et taux de chômage au sens du recensement",
        def: "Deux nombres différents portent le même nom, et on les compare sans arrêt à tort. Le taux de chômage localisé est cohérent avec la définition du Bureau international du travail, calculé au niveau national puis décliné jusqu'à la zone d'emploi. Le recensement, lui, publie bien un taux à l'échelle communale, mais sa notion de chômage est déclarative et moins restrictive : les taux qui en sortent sont mécaniquement plus élevés. Un chiffre de chômage cité pour une commune est donc presque toujours celui du recensement, et le poser à côté du taux départemental publié chaque trimestre revient à comparer deux mesures qui ne mesurent pas la même chose.",
      },
      {
        term: "Demandeurs d'emploi en catégories A, B et C",
        def: "Nomenclature administrative issue des recommandations du Cnis de septembre 2008, publiée chaque trimestre par la Dares et France Travail pour la France, les régions et les départements. La catégorie A regroupe les personnes tenues de rechercher un emploi et sans emploi du tout ; la catégorie B celles qui ont travaillé en activité réduite courte, 78 heures ou moins dans le mois ; la catégorie C celles qui ont travaillé au-delà. C'est un stock d'inscriptions, pas un taux : l'additionner et le rapporter à la population d'une ville produit un nombre qui ne correspond à aucun indicateur publié, et le concept diffère de celui du chômage au sens du BIT.",
      },
      {
        term: "France Travail (ex-Pôle emploi)",
        def: "L'opérateur a changé de nom le 1ᵉʳ janvier 2024, en application de la loi du 18 décembre 2023 pour le plein emploi, qui l'a placé au centre d'un « réseau pour l'emploi » associant l'État, les départements et les régions. Pour qui déménage, trois choses en découlent : l'inscription est nationale, donc changer de ville ne remet pas les droits à zéro et ne suppose pas de se réinscrire ; l'agence référente change, elle ; et l'offre de formation dépend de la région, dont c'est la compétence, de sorte qu'une formation accessible d'un côté d'une limite régionale peut ne pas l'être de l'autre.",
      },
      {
        term: "Contrat d'engagement",
        def: "Depuis le 1ᵉʳ janvier 2025, un document unique signé avec le conseiller remplace le projet personnalisé d'accès à l'emploi, le contrat d'engagement réciproque, le contrat d'engagement jeune et le Pacea. Il fixe des objectifs, un plan d'action et des engagements réciproques ; pour les allocataires du RSA il prévoit en principe quinze à vingt heures d'activité hebdomadaires, modulables selon la situation. Son non-respect déclenche des sanctions graduées pouvant aller jusqu'à la radiation ou la suppression de l'allocation. Ce qu'on est tenu d'accepter n'est donc plus un standard national mais ce qui a été écrit dans ce document : le relire avant un projet de déménagement coûte moins cher que de le découvrir après.",
      },
      {
        term: "ARE (allocation d'aide au retour à l'emploi)",
        def: "Elle se calcule sur les salaires antérieurs, jamais sur le coût de la vie du lieu où l'on s'installe. Déménager dans une ville chère ne la fait pas monter, s'installer dans une ville bon marché ne la fait pas baisser : l'écart de loyer entre deux villes reste intégralement à la charge, ou au bénéfice, de l'allocataire, ce qui rend un changement de ville pendant une période de chômage arithmétiquement très rentable ou très coûteux. Le montant minimal est de 32,13 € par jour, inchangé au 1ᵉʳ juillet 2026 faute de majorité au conseil d'administration de l'Unédic du 30 juin. Une exception géographique existe : Mayotte relève d'un règlement d'assurance chômage distinct, dont l'allocation minimale journalière est de 16,05 €, soit la moitié.",
      },
      {
        term: "Démission légitime pour suivi de conjoint",
        def: "C'est la disposition qui rend un déménagement à deux finançable, et celle qu'on découvre le plus souvent trop tard. Démissionner pour suivre son conjoint qui change de résidence est un cas de démission dite légitime, qui ouvre droit à l'allocation chômage. La condition tient au motif du départ : il doit être professionnel — mutation, changement d'employeur, reprise d'un emploi après une période de chômage, création ou reprise d'entreprise, début d'une activité indépendante. Un départ à la retraite ou une formation du conjoint n'entrent pas dans le champ. Aucun délai réglementaire n'est fixé entre le déménagement et la démission ; ce qui compte est le lien entre les deux, et la demande d'allocation se dépose dans les quatre ans qui suivent.",
      },
      {
        term: "Rupture conventionnelle",
        def: "La porte de sortie quand c'est vous qui déménagez et non votre conjoint, cas où la démission légitime ci-dessus ne s'applique pas. Après signature, chaque partie dispose de quinze jours calendaires pour se rétracter, puis l'administration du travail dispose de quinze jours ouvrables pour instruire la demande, son silence valant homologation. La rupture ouvre droit à l'ARE dès lors que les conditions habituelles sont remplies. À caler dans un calendrier de déménagement : entre la signature et la fin effective du contrat il s'écoule un peu plus d'un mois, ce qui pèse quand un bail a déjà été signé dans l'autre ville.",
      },
      {
        term: "Clause de mobilité",
        def: "Clause qui autorise l'employeur à muter le salarié sans son accord. Elle n'est valable qu'à une double condition : définir de façon précise sa zone géographique d'application, et ne pas donner à l'employeur le pouvoir d'en étendre unilatéralement la portée. Une zone seulement définissable ne suffit pas, la Cour de cassation exige une zone définie ; elle a jugé le 18 décembre 2024 illicite la mise en œuvre d'une clause dont la zone n'était pas précisée, et donc injustifié le licenciement de la salariée qui avait refusé la mutation. Symétriquement, refuser une mutation prévue par une clause valable est un motif réel et sérieux de licenciement, qui peut être qualifié de faute grave. C'est la clause à relire avant de signer un compromis de vente.",
      },
      {
        term: "Aide à la mobilité (France Travail)",
        def: "Prise en charge des déplacements liés à un entretien d'embauche, une reprise d'emploi, une formation, une immersion professionnelle, un concours public ou un examen certifiant, lorsque le lieu se situe à plus de 60 kilomètres ou à plus de deux heures de trajet aller-retour du domicile — 20 kilomètres pour les résidents hors métropole. Elle vise les demandeurs d'emploi non indemnisés ou dont l'allocation est inférieure au minimum de l'ARE, soit 32,13 € par jour. Les frais kilométriques sont couverts à hauteur de 0,23 € du kilomètre, dans un plafond global de 5 200 € sur douze mois glissants. Le seuil qui décide est la distance, pas la frontière administrative : deux villes du même département peuvent tomber de part et d'autre.",
      },
      {
        term: "Télétravail : accord collectif ou charte",
        def: "Il n'existe pas de droit opposable au télétravail. Il se met en place par accord collectif ou, à défaut, par une charte élaborée par l'employeur après avis du comité social et économique ; sans l'un ni l'autre, salarié et employeur formalisent leur accord par tout moyen. Ce que l'article L1222-9 du code du travail impose est plus étroit qu'on ne le croit : lorsqu'un poste est éligible au télétravail selon l'accord ou la charte, l'employeur qui refuse doit motiver sa réponse. En sens inverse, le refus d'un salarié de devenir télétravailleur n'est pas un motif de rupture. Un projet d'installation à quatre cents kilomètres qui repose sur trois jours de télétravail par semaine repose donc sur un document qui peut être renégocié.",
      },
      {
        term: "Conseil de prud'hommes compétent",
        def: "L'article R1412-1 du code du travail désigne le conseil dans le ressort duquel se trouve l'établissement où le travail est accompli ; lorsque le travail est accompli à domicile ou en dehors de tout établissement, c'est celui du domicile du salarié. Le salarié qui saisit la juridiction peut en outre préférer le conseil du lieu où l'engagement a été contracté, ou celui du lieu où l'employeur est établi. Pour un télétravailleur à temps plein, le conseil compétent est donc celui de son domicile au jour de la saisine, et non celui du siège de l'entreprise ni celui où il habitait lorsque le litige est né. Déménager déplace la juridiction.",
      },
      {
        term: "Zone France Ruralités Revitalisation (FRR)",
        def: "Depuis le 1ᵉʳ juillet 2024, ce zonage remplace les zones de revitalisation rurale : 17 800 communes sont classées, dont treize départements en totalité, sur deux niveaux — un socle, et un niveau renforcé dit « FRR plus » pour le quart des communes qui en ont le plus besoin. Les entreprises qui s'y implantent peuvent bénéficier d'exonérations d'impôt sur les bénéfices, de cotisation foncière des entreprises (définie plus haut, section fiscalité locale) et de taxe foncière sur les propriétés bâties. Près de 2 200 communes sorties du zonage précédent gardent le bénéfice du dispositif, jusqu'au 31 décembre 2029 depuis la loi de finances pour 2026. Le classement se lit commune par commune : deux communes limitrophes peuvent ne pas relever du même régime, ce qui se vérifie avant de fixer l'adresse d'un siège social, pas après.",
      },
      {
        term: "Portabilité de la mutuelle et de la prévoyance",
        def: "Maintien gratuit des garanties santé et prévoyance de l'ancien employeur après la fin du contrat de travail, pour une durée égale à la période d'indemnisation chômage et dans la limite de douze mois. Deux conditions : avoir été couvert par le contrat collectif au moment de la rupture, et que cette rupture ouvre droit à l'assurance chômage, ce qui exclut la démission non légitime. Le coût est mutualisé, supporté par l'employeur et les salariés encore en poste, et le bénéficiaire doit justifier chaque mois de sa situation auprès de l'organisme assureur. C'est ce qui permet de traverser un déménagement sans trou de couverture, le temps de retrouver un emploi ou de basculer sur un contrat individuel.",
      },
    ],
  },
  {
    title: "Eau, assainissement, déchets et réseaux",
    emoji: "💧",
    terms: [
      {
        term: "Prix de l'eau : il n'existe pas de tarif national",
        def: "Le mètre cube facturé réunit deux services distincts, l'eau potable et l'assainissement collectif, et son prix est fixé par la collectivité compétente, jamais par l'État. Le rapport de l'observatoire Sispea publié en juin 2026 sur l'activité 2024 donne une moyenne nationale de 4,89 € TTC le mètre cube au 1ᵉʳ janvier 2025, dont 2,50 € pour l'eau potable et 2,39 € pour l'assainissement collectif, soit 586,80 € par an pour la facture de référence de 120 m³. Cette moyenne ne se paie nulle part : elle agrège des milliers de tarifs délibérés localement, selon la ressource disponible, l'état du réseau et le nombre d'abonnés qui se partagent la facture d'entretien. C'est l'un des rares postes du budget d'un ménage dont le montant change le jour où l'on franchit une limite communale, à consommation strictement identique.",
      },
      {
        term: "Qui vote ce prix : régie, délégation, syndicat",
        def: "La compétence appartient à la commune, qui peut l'exercer elle-même en régie, la confier à une entreprise par délégation de service public, et surtout la transférer à une intercommunalité ou à un syndicat des eaux. C'est le piège de lecture de tout ce chapitre : le nom imprimé sur la facture est souvent celui d'un grand opérateur présent dans toute la France, ce qui laisse croire à une grille nationale, alors qu'il désigne seulement le délégataire retenu ici et que le tarif a été voté par une assemblée locale. Corollaire pratique : l'échelle du prix n'est pas forcément la commune. Deux communes voisines adhérentes du même syndicat paieront le même mètre cube, deux quartiers d'une même agglomération répartis entre deux syndicats ne le paieront pas.",
      },
      {
        term: "Part fixe (abonnement) et son plafond",
        def: "La facture d'eau se décompose en une part proportionnelle au volume consommé et une part fixe, qui couvre l'accès au service, la location ou l'entretien du compteur et la gestion du branchement. L'arrêté du 6 août 2007 plafonne cette part fixe à 40 % du coût du service pour une consommation de 120 m³ par logement sur douze mois, pour l'eau comme pour l'assainissement. Le plafond est relevé à 50 % pour les communes rurales, ainsi que pour les groupements où les communes rurales représentent plus de la moitié de la population ou les communes touristiques plus du quart. Une exception géographique mérite d'être publiée plutôt que lissée : le plafond ne s'applique pas aux communes touristiques au sens de l'article L. 133-11 du code du tourisme, et une commune classée sur une partie seulement de son territoire y échappe également. Dans une station, un logement peu occupé peut donc payer une facture d'eau très majoritairement fixe, c'est-à-dire presque indépendante de sa consommation.",
      },
      {
        term: "Raccordement obligatoire au réseau d'eaux usées",
        def: "L'article L. 1331-1 du code de la santé publique rend le raccordement obligatoire dans un délai de deux ans à compter de la mise en service du réseau public de collecte, pour tout immeuble qui y a accès. Des prolongations, plafonnées à dix ans, ou des exonérations peuvent être accordées par arrêté du maire approuvé par le préfet. Le propriétaire qui ne s'exécute pas est astreint au paiement d'une somme au moins équivalente à la redevance qu'il aurait acquittée s'il était raccordé, et le conseil municipal peut la majorer dans la limite de 100 %. Ce taux de majoration est donc une décision de la commune : le coût de l'inaction n'est pas le même d'une rive à l'autre d'une limite communale.",
      },
      {
        term: "PFAC (participation pour le financement de l'assainissement collectif)",
        def: "Facture ponctuelle exigible au moment du raccordement au réseau de collecte, instituée et chiffrée par délibération de la collectivité compétente. L'article L. 1331-7 du code de la santé publique la plafonne à 80 % du coût de fourniture et de pose d'une installation d'assainissement non collectif, c'est-à-dire de la fosse qu'on n'aura pas à construire ; elle est diminuée de ce qui a déjà été versé au service pour la partie publique du branchement, afin que le cumul ne dépasse pas ce plafond. Elle vise les constructions neuves, les extensions qui produisent des eaux usées supplémentaires et les immeubles existants nouvellement desservis. Son montant n'apparaît dans aucun calcul standard de frais d'acquisition, et il se demande à la collectivité avant de signer, pas après.",
      },
      {
        term: "SPANC et contrôle périodique",
        def: "Le service public d'assainissement non collectif contrôle les installations qui ne sont pas raccordées au réseau. Il faut distinguer deux contrôles qu'on confond souvent : le diagnostic exigé lors d'une vente, défini plus haut en section diagnostics, et le contrôle périodique de bon fonctionnement, qui concerne tout propriétaire concerné qu'il vende ou non. La fréquence de ce dernier est fixée par la collectivité et ne peut pas excéder dix ans en application de l'article L. 2224-8 du code général des collectivités territoriales ; en pratique les règlements de service retiennent quatre à dix ans, et rapprochent les visites en cas de nuisances constatées. Il donne lieu à une redevance pour service rendu, dont le montant relève lui aussi d'une délibération locale.",
      },
      {
        term: "TEOM ou REOM : deux financements, pas deux noms",
        def: "La collecte des déchets se finance par la taxe d'enlèvement des ordures ménagères ou par la redevance, et le choix résulte d'une délibération : deux communes voisines peuvent relever de régimes différents. La TEOM est adossée à la taxe foncière, assise sur la valeur locative cadastrale du bien, due même par qui n'utilise pas le service, payée par le propriétaire et récupérable sur le locataire au titre des charges. La REOM est le prix d'un service rendu, facturée directement à l'usager selon l'usage qu'il en fait. La conséquence de lecture est contre-intuitive : sous le régime de la taxe, ce qu'on paie ne dépend pas de ce qu'on jette mais de ce que vaut le logement au cadastre, si bien qu'un grand logement peu occupé paie davantage qu'un petit logement plein.",
      },
      {
        term: "Zonage de TEOM et taux manifestement disproportionné",
        def: "Une commune, une intercommunalité ou un syndicat mixte peut voter des taux différents par zone, en fonction de l'importance du service rendu : fréquence de collecte, porte-à-porte ou apport volontaire. Deux rues d'un même territoire peuvent donc porter légalement des taux différents. La limite est jurisprudentielle : le produit attendu ne doit pas être manifestement disproportionné au coût du service, faute de quoi la délibération fixant le taux est illégale et la taxe contestable. Le Conseil d'État a resserré ce contrôle, en l'appliquant zone par zone lorsque la taxe est votée par zones, et en appréciant les dépenses réelles engagées sur le territoire concerné plutôt que la seule contribution versée à un syndicat. Le taux se vérifie sur l'avis de taxe foncière du bien visé, pas sur une moyenne locale.",
      },
      {
        term: "Tarification incitative",
        def: "Variante des deux régimes précédents dans laquelle une part de la facture dépend du volume de déchets, de leur poids ou du nombre de levées du bac. La loi de transition énergétique pour la croissance verte en programmait la généralisation, avec quinze millions d'habitants couverts en 2020 et vingt-cinq millions en 2025 ; ces cibles n'ont pas été atteintes et les bilans publiés situent la couverture réelle sous les 10 % de la population, avec de fortes disparités régionales. L'Ademe mesure une baisse d'environ 30 % des ordures ménagères résiduelles collectées après sa mise en place. Attention à une comparaison qui circule beaucoup : rapporter le tonnage des collectivités en tarification incitative à la moyenne nationale mélange l'effet du tarif et celui du territoire, ces collectivités étant majoritairement rurales, là où l'habitat individuel facilite le tri et le compostage.",
      },
      {
        term: "Déchèterie : un service intercommunal, pas un droit",
        def: "L'accès est presque partout réservé aux habitants des communes du territoire compétent, sur justificatif de domicile puis carte ou badge, souvent un seul par foyer, avec des plafonds de dépôt et des restrictions par type de déchet et de véhicule. La logique assumée est fiscale : l'équipement est financé par la taxe ou la redevance payée par les habitants du territoire. Il n'existe pas de droit d'accès à la déchèterie la plus proche de chez soi : si elle relève d'une autre intercommunalité, l'entrée suppose une convention entre collectivités, qui peut ne pas exister. Un déménagement change donc à la fois l'adresse de la déchèterie, la carte à demander et la liste de ce qu'on peut y déposer, y compris sans changer de département.",
      },
      {
        term: "Taxe d'aménagement",
        def: "Due pour la plupart des constructions, reconstructions et agrandissements soumis à autorisation d'urbanisme, elle se calcule en multipliant la surface taxable par une valeur forfaitaire au mètre carré, puis par la somme des taux votés. L'arrêté du 22 décembre 2025, indexé sur l'indice du coût de la construction du 3ᵉ trimestre 2025, fixe cette valeur pour 2026 à 892 € le mètre carré hors Île-de-France et 1 011 € en Île-de-France, en baisse par rapport aux 930 € et 1 054 € de 2025. Les taux, eux, sont locaux : part communale ou intercommunale le plus souvent comprise entre 1 et 5 %, pouvant atteindre 20 % dans certains secteurs justifiés par des travaux d'équipement, part départementale plafonnée à 2,5 %, part régionale d'Île-de-France à 1 %. Deux terrains séparés par une limite de commune ne portent donc pas la même taxe pour la même extension.",
      },
      {
        term: "Réseau de chaleur et périmètre de développement prioritaire",
        def: "Un réseau de chaleur de service public est classé automatiquement lorsqu'il réunit trois critères : plus de 50 % d'énergies renouvelables et de récupération, un comptage de la chaleur livrée par point de livraison, et un équilibre financier. La collectivité peut s'y opposer par délibération motivée. Le classement ouvre un périmètre de développement prioritaire à l'intérieur duquel le raccordement devient obligatoire pour tout bâtiment neuf ou faisant l'objet de travaux de rénovation importants, dès lors que la puissance de chauffage, de climatisation ou d'eau chaude dépasse 30 kilowatts ; à défaut de délibération, ce périmètre est par défaut celui d'exploitation du réseau. Côté facture, la part fixe est soumise à une TVA de 5,5 %, et la part variable en bénéficie lorsque le réseau dépasse ce même seuil de 50 % d'énergies renouvelables. Se raccorder ou installer sa propre chaudière n'est donc pas toujours un choix, et ce qui décide est l'adresse.",
      },
      {
        term: "Arrêté sécheresse : vigilance, alerte, alerte renforcée, crise",
        def: "Les restrictions d'usage de l'eau sont prises par arrêté préfectoral, à l'échelle d'une zone d'alerte définie sur des bassins versants et non sur les limites départementales ou communales : une intercommunalité peut être coupée en deux, et deux communes limitrophes relever de niveaux différents. La vigilance appelle à réduire volontairement sa consommation ; l'alerte puis l'alerte renforcée restreignent des usages de façon graduée ; la crise ne maintient que les usages prioritaires, sanitaires et de sécurité. Le portail VigiEau publie le niveau en vigueur commune par commune, et c'est lui qui fait foi, pas la carte du département. La restriction n'est pas partout un régime d'exception saisonnier : à Mayotte, la distribution elle-même est rationnée depuis plusieurs années par des tours d'eau, la production installée restant durablement inférieure aux besoins quotidiens du territoire.",
      },
      {
        term: "Contrôle sanitaire de l'eau du robinet",
        def: "Il est assuré par les agences régionales de santé, avec des prélèvements analysés par des laboratoires agréés par le ministère chargé de la santé, et centralisés depuis 1994 dans la base nationale SISE-Eaux. Les résultats sont publics : ils se consultent commune par commune et par date de prélèvement, et chaque réseau fait l'objet d'une fiche de synthèse annuelle décrivant l'origine de l'eau, sa qualité et sa conformité réglementaire. Un point de méthode vaut d'être retenu avant de conclure quoi que ce soit sur une ville : la bonne maille n'est pas la commune mais le réseau de distribution, et une même commune peut être alimentée par plusieurs réseaux dont les résultats diffèrent. Chercher « la qualité de l'eau à X » sans descendre au réseau revient à moyenner des situations qui ne se ressemblent pas.",
      },
    ],
  },
  {
    title: "Grand âge, dépendance et aide à domicile",
    emoji: "👵",
    terms: [
      {
        term: "Grille AGGIR et GIR 1 à 6",
        def: "L'entrée dans presque tous les dispositifs du grand âge passe par un classement, et il ne se déclare pas : une équipe médico-sociale du département se déplace au domicile, observe dix-sept variables d'activité (se lever, se laver, s'habiller, s'alimenter, se déplacer, cohérence, orientation) et en déduit un groupe iso-ressources, de GIR 1, la perte d'autonomie la plus lourde, à GIR 6, l'autonomie conservée pour les actes essentiels. Le seuil qui commande tout le reste se situe entre 4 et 5 : les GIR 1 à 4 ouvrent droit à l'allocation personnalisée d'autonomie, les GIR 5 et 6 non. Une personne classée GIR 5 n'est pas sans recours pour autant, mais elle change de guichet : l'aide ménagère relève alors de la caisse de retraite (Carsat, MSA, régimes complémentaires) ou du centre communal d'action sociale, avec des plans d'aide et des conditions propres à chaque caisse et à chaque commune. Le même besoin n'est donc pas financé par le même acteur, et le point de bascule est une évaluation faite chez vous.",
      },
      {
        term: "APA à domicile : un plafond national, un plan d'aide local",
        def: "L'allocation personnalisée d'autonomie s'adresse aux personnes de 60 ans et plus classées en GIR 1 à 4. Elle ne finance pas un forfait mais un plan d'aide : des heures d'intervention, du portage de repas, de la téléassistance, des aides techniques, dont le contenu est arrêté par l'équipe médico-sociale du département. Les plafonds mensuels sont nationaux et indexés sur la majoration pour tierce personne ; au 1ᵉʳ janvier 2026 ils atteignent 2 080,33 € en GIR 1, 1 682,30 € en GIR 2, 1 215,99 € en GIR 3 et 811,52 € en GIR 4, une majoration de répit pouvant ajouter jusqu'à 583,52 € par an quand l'aidant a besoin de souffler. Au-delà de 933,89 € de ressources mensuelles, une participation reste à la charge du bénéficiaire, croissante avec le revenu. Le piège de lecture est là : le plafond est le même partout, ce qui se passe en dessous ne l'est pas. Le département décide quelles heures il retient, à quel tarif horaire il les rembourse et quels prestataires il conventionne, si bien que deux plans d'aide au même plafond ne couvrent pas le même nombre d'heures réelles d'un département à l'autre.",
      },
      {
        term: "APA en établissement et talon GIR 5-6",
        def: "En EHPAD, l'APA ne prend pas la forme d'un plan d'aide : elle couvre le tarif dépendance de l'établissement, diminué d'une participation qui reste due quel que soit le degré de perte d'autonomie, à savoir le tarif applicable aux résidents classés GIR 5 et 6, souvent appelé talon ou ticket modérateur. Ce montant est de l'ordre de 5 à 7 € par jour selon l'établissement, soit à peu près 150 à 210 € par mois, et il est voté localement comme les autres tarifs dépendance. Beaucoup de départements versent l'APA directement à l'établissement sous forme de dotation globale, si bien que le résident ne la voit jamais passer : sa facture porte simplement le tarif dépendance de son GIR moins celui des GIR 5-6. Confondre les deux régimes conduit à surestimer largement l'aide attendue une fois l'entrée décidée, parce que les plafonds spectaculaires de l'APA à domicile ne s'appliquent pas en établissement.",
      },
      {
        term: "Les trois tarifs d'un EHPAD",
        def: "Une facture d'EHPAD additionne trois sections qui n'ont ni le même payeur ni le même décideur. Le tarif soins est financé par l'assurance maladie et n'apparaît pas sur la facture du résident. Le tarif dépendance couvre l'aide aux actes de la vie quotidienne : il est arrêté par le président du conseil départemental et partiellement pris en charge par l'APA. Le tarif hébergement paie le logement, les repas, l'entretien et l'animation : c'est lui qui fait l'essentiel du reste à charge, et il incombe au résident puis, le cas échéant, à sa famille ou à l'aide sociale. Retenir cette découpe est la condition pour lire un devis. Une brochure qui annonce un prix « tout compris » ne dit pas lequel de ces tarifs elle a inclus, et un établissement peut paraître moins cher simplement parce qu'il n'a chiffré que l'hébergement.",
      },
      {
        term: "Prix d'un EHPAD : il n'existe pas de tarif national",
        def: "C'est le piège central de ce chapitre, et il est du même ordre que celui du prix de l'eau. Aucun texte ne fixe le prix d'une place, et les moyennes publiées par la presse et les comparateurs ne sont pas comparables entre elles : certaines donnent une médiane, d'autres une moyenne ; certaines le seul tarif hébergement, d'autres l'hébergement plus le tarif dépendance des GIR 5-6 ; certaines les places habilitées à l'aide sociale, d'autres le secteur privé commercial, dont les prix d'entrée sont libres. Selon ce qu'on mesure, le même pays produit des chiffres qui vont d'environ 1 900 € à près de 2 700 € par mois, et l'écart entre un département rural et Paris se compte en milliers d'euros. Nous ne publions donc pas de prix national, parce qu'il ne se paie nulle part. Le seul chiffre utile est celui d'un établissement donné : les tarifs sont déclarés et consultables sur le comparateur public des prix des EHPAD, établissement par établissement, et c'est là qu'il faut aller avant de comparer deux villes.",
      },
      {
        term: "Habilitation à l'aide sociale",
        def: "C'est la caractéristique la plus lourde de conséquences au moment de choisir un établissement, et elle ne se lit pas sur la façade. Un EHPAD habilité à l'aide sociale voit son tarif hébergement fixé par le conseil départemental et peut accueillir des résidents dont le séjour est pris en charge par l'aide sociale à l'hébergement. Un établissement non habilité fixe librement son prix d'entrée et n'ouvre en principe aucun droit à cette prise en charge : si les ressources ne suffisent plus dix ans plus tard, il faudra déménager, à un âge et dans un état où un déménagement n'est plus anodin. L'habilitation peut aussi être partielle, sur un nombre de places déterminé, ce qui revient à dire qu'un établissement habilité n'a pas forcément une place habilitée libre. La proportion de places habilitées varie fortement d'un département à l'autre, et c'est une donnée de géographie autant que de budget : elle décide de l'existence d'un filet, pas seulement de son montant.",
      },
      {
        term: "Encadrement de la hausse annuelle du tarif hébergement",
        def: "Dans un établissement non habilité à l'aide sociale, le prix d'entrée est libre, mais son augmentation ne l'est pas pour les résidents déjà présents : un arrêté ministériel fixe chaque année le pourcentage maximal d'évolution applicable aux contrats en cours. Pour 2026, l'arrêté du 24 décembre 2025 l'a plafonné à 0,86 %. Ce plafond ne concerne ni les nouveaux entrants, dont le tarif est celui négocié à l'arrivée, ni les établissements habilités, dont les tarifs sont arrêtés par le département. Conséquence pratique au moment de comparer : deux résidents du même couloir peuvent payer des prix sensiblement différents pour la même chambre selon leur année d'entrée, et la question à poser à un établissement n'est pas seulement son prix affiché, c'est aussi celui qu'il pratique pour ses résidents les plus anciens.",
      },
      {
        term: "ASH (aide sociale à l'hébergement)",
        def: "Quand les ressources ne couvrent pas le tarif hébergement, le département peut en prendre la charge. L'ASH est une aide départementale et subsidiaire, pas un droit automatique : elle suppose un établissement habilité, une résidence stable en France, un âge de 65 ans (60 ans en cas d'inaptitude au travail) et des ressources insuffisantes. Le bénéficiaire reverse l'essentiel de ses revenus à l'établissement, à hauteur de 90 %, en conservant un minimum mensuel destiné aux dépenses personnelles, de l'ordre de 125 € en 2026 ; le département complète le reste. Trois conséquences sont à connaître avant de déposer un dossier, et elles font les trois entrées suivantes : l'aide se récupère, la famille peut être appelée à contribuer, et le département qui paie n'est pas forcément celui où se trouve l'établissement.",
      },
      {
        term: "Récupération sur succession de l'ASH",
        def: "L'ASH n'est pas un don. Le département la récupère sur la succession du bénéficiaire, et la comparaison avec le minimum vieillesse éclaire la différence de régime : la récupération de l'allocation de solidarité aux personnes âgées ne s'exerce qu'au-delà d'un actif net successoral de l'ordre de 39 000 € en métropole, alors que celle de l'ASH s'exerce en principe dès le premier euro, sans franchise. La créance peut aussi être recherchée sur une donation consentie dans les dix ans qui précèdent la demande, sur un contrat d'assurance vie, et en cas de retour à meilleure fortune. Une divergence mérite ici d'être publiée plutôt que tranchée : beaucoup de sources annoncent un seuil de 46 000 €, d'autres une récupération au premier euro, et les deux se rencontrent sur le terrain parce que les départements n'appliquent pas la même politique de recouvrement. Ce n'est donc pas une règle nationale mal expliquée, c'est une pratique locale, et elle se demande par écrit au conseil départemental concerné.",
      },
      {
        term: "Obligation alimentaire",
        def: "Les articles 205 à 207 du code civil obligent les enfants à subvenir aux besoins de leurs parents dans le besoin, et l'instruction d'une demande d'ASH conduit le département à identifier ces obligés alimentaires et à leur demander une participation, le juge aux affaires familiales tranchant le montant à défaut d'accord. Deux points sont mal connus. Le premier est récent et vaut contre ce qu'on lit encore couramment : la loi du 8 avril 2024 a exclu les petits-enfants de l'obligation alimentaire lorsqu'elle est mise en œuvre dans le cadre d'une demande d'ASH pour un grand-parent, et de nombreuses pages en ligne, y compris des guides spécialisés, continuent d'écrire l'inverse. Le second est géographique : la loi laisse aux départements une marge d'appréciation considérable, dans le barème comme dans le fait de solliciter ou non tous les obligés, si bien que la même configuration familiale n'appelle pas la même contribution de part et d'autre d'une limite départementale.",
      },
      {
        term: "Domicile de secours",
        def: "C'est la notion qui désigne le département payeur d'une aide sociale, et elle réserve la surprise la plus coûteuse du dossier. Le domicile de secours s'acquiert par une résidence habituelle de trois mois dans un département et se perd par une absence ininterrompue de trois mois. Mais l'article L. 122-2 du code de l'action sociale et des familles ajoute deux exceptions symétriques : le séjour dans un établissement sanitaire ou social n'est pas acquisitif de domicile de secours, et une absence motivée par un tel séjour ne le fait pas perdre. Installer un parent dans un EHPAD d'un autre département pour le rapprocher de ses enfants ne transfère donc pas la charge à ce département : celui où il résidait avant l'entrée reste compétent, aussi longtemps que durera le séjour. La conséquence est très concrète, puisque le barème d'ASH, la politique de récupération et le traitement des obligés alimentaires resteront ceux du département d'origine, et non ceux du département où la famille vient d'emménager.",
      },
      {
        term: "Réforme expérimentale de la tarification (23 départements)",
        def: "Un fait daté, à revérifier avant de s'y fier, parce que la structure de facture décrite plus haut ne vaut pas partout en ce moment. La loi de financement de la sécurité sociale pour 2024, modifiée par celle pour 2025, a ouvert une expérimentation qui fusionne les sections soins et dépendance en un forfait unique financé par l'assurance maladie via les agences régionales de santé, ce qui déplace vers l'État une part de ce que finançaient les départements. Elle court du 1ᵉʳ juillet 2025 au 31 décembre 2026 dans 23 départements volontaires, avec un rapport au Parlement attendu avant juin 2026 et une généralisation envisagée à partir de 2027 sans calendrier arrêté. Pendant cette période, deux départements voisins ne financent donc pas la dépendance de la même façon. C'est une réserve sur la comparaison plus que sur le reste à charge : l'expérimentation porte sur le circuit de financement, et le tarif hébergement, qui fait l'essentiel de la facture, n'entre pas dans le forfait fusionné.",
      },
      {
        term: "Résidence autonomie et résidence services seniors",
        def: "Deux objets qu'un même dépliant appelle volontiers « résidence seniors » et que le droit distingue. La résidence autonomie, anciennement foyer-logement, est un établissement social et médico-social, souvent géré par un centre communal d'action sociale ou une association, destiné à des personnes âgées encore autonomes : logements privatifs, espaces communs, socle de prestations, redevances modérées, et possibilité pour l'établissement d'être habilité à l'aide sociale. La résidence services seniors relève du logement et du commerce : on y est locataire ou propriétaire, les services sont facturés en sus et le prix est libre. L'écart de tarif entre les deux formules n'est donc pas qu'une affaire de standing, c'est une différence de régime juridique. Corollaire pour qui compare deux villes : l'offre de la première dépend directement de la politique de la commune et du département, et elle peut être inexistante dans une commune voisine de taille comparable.",
      },
      {
        term: "SAAD, SSIAD, accueil familial, et le guichet où commence le dossier",
        def: "À domicile, l'aide prend trois formes distinctes qu'il vaut mieux ne pas confondre. Un service d'aide et d'accompagnement à domicile (SAAD) intervient sur les actes de la vie quotidienne, ménage, repas, aide à la toilette non médicalisée, et c'est lui qu'un plan d'APA finance le plus souvent. Un service de soins infirmiers à domicile (SSIAD) intervient sur prescription médicale et relève de l'assurance maladie. L'accueil familial est la moins connue des trois solutions : un particulier agréé par le département héberge chez lui jusqu'à trois personnes âgées ou handicapées, sous son contrôle et son suivi, pour un coût généralement très inférieur à celui d'un établissement. Dans tous les cas le dossier commence au même endroit, et c'est une adresse locale : le centre communal d'action sociale de la mairie, un centre local d'information et de coordination gérontologique, ou le service autonomie du département. Le CCAS est aussi le lieu où vivent les aides qu'aucun barème national ne recense, portage de repas, téléassistance, transport accompagné, décidées commune par commune.",
      },
      {
        term: "Réduction d'impôt pour frais de séjour en établissement",
        def: "Un résident en EHPAD bénéficie d'une réduction d'impôt de 25 % des sommes versées au titre de l'hébergement et de la dépendance, hors soins, retenues dans la limite de 10 000 € par personne hébergée et par an, soit au maximum 2 500 €. Le plafond se calcule après déduction de l'APA, de l'aide sociale et des aides au logement perçues, et les seuls frais d'hébergement ne suffisent pas : il faut des frais de dépendance pour y avoir droit. Le mot « réduction » est à prendre au sérieux, parce qu'il décide de qui touche quoi : une réduction s'impute sur un impôt dû, donc elle ne rapporte rien à un foyer non imposable, c'est-à-dire précisément celui qui aura besoin de l'ASH. Sa transformation en crédit d'impôt, votée par les députés le 25 octobre 2025, n'a pas été retenue dans la loi de finances pour 2026 : le dispositif reste une réduction, et ce point est à revérifier à chaque loi de finances.",
      },
      {
        term: "Crédit d'impôt services à la personne et avance immédiate",
        def: "Pour l'aide à domicile, le régime est plus favorable que celui de l'établissement, parce qu'il s'agit cette fois d'un crédit d'impôt : 50 % des dépenses engagées, dans la limite de 12 000 € par an, majorée de 1 500 € par enfant à charge, par membre du foyer de plus de 65 ans ou par ascendant bénéficiaire de l'APA, sans dépasser 15 000 €, et jusqu'à 18 000 € la première année d'emploi d'un salarié à domicile. Étant un crédit, il est versé même en l'absence d'impôt dû, ce qui est l'exacte différence avec l'entrée précédente. L'avance immédiate, via le dispositif Cesu +, évite d'attendre l'année suivante : on ne règle que la moitié du coût, l'autre moitié étant avancée. Les mêmes dépenses ne peuvent pas ouvrir droit deux fois, ce crédit ne se cumule donc pas avec la réduction d'impôt de séjour sur un même euro dépensé. L'aide travaux qui complète ces deux dispositifs pour adapter le logement, MaPrimeAdapt', est définie au chapitre rénovation énergétique.",
      },
      {
        term: "Congé de proche aidant et AJPA",
        def: "Le congé de proche aidant permet à un salarié de suspendre ou de réduire son activité pour accompagner un proche âgé en perte d'autonomie, sans rupture du contrat de travail. Il est indemnisé par l'allocation journalière du proche aidant, versée par la caisse d'allocations familiales ou la MSA : 66,64 € par jour et 33,32 € par demi-journée au 1ᵉʳ janvier 2026, dans la limite de 66 jours par personne accompagnée et de 264 jours sur l'ensemble d'une carrière depuis le 1ᵉʳ janvier 2025, soit quatre proches au plus. L'ordre de grandeur est à retenir tel quel : 66 jours indemnisés couvrent une hospitalisation, une sortie de crise ou une entrée en établissement, pas une aide durable. Le congé lui-même peut se prolonger au-delà de ce que l'allocation couvre, dans les limites fixées par l'accord de branche ou, à défaut, par la loi, et cette partie n'est pas payée.",
      },
    ],
  },
  {
    title: "Études supérieures, bourses et logement étudiant",
    emoji: "🎓",
    terms: [
      {
        term: "Dossier social étudiant (DSE)",
        def: "Une seule démarche en ligne ouvre deux droits, la bourse sur critères sociaux et une place en résidence universitaire, et elle se fait avant d'avoir la réponse de Parcoursup. Le dossier se dépose sur le portail messervices.etudiant.gouv.fr et s'appuie sur l'avis d'imposition des parents de l'année N-2 : pour la rentrée 2026, les revenus de 2024. La date qui compte est la fin mai, autour du 31 : un dossier terminé avant cette échéance est prioritaire pour la demande de logement Crous. La notification est d'abord conditionnelle, elle devient définitive à l'inscription. L'erreur classique est d'attendre de savoir dans quelle ville on étudie pour commencer : le DSE se remplit avant, et la ville s'indique ensuite.",
      },
      {
        term: "Bourse sur critères sociaux et échelons",
        def: "La bourse de l'État se calcule sur les revenus et les charges de la famille, pas sur le dossier scolaire, et se range en huit échelons, de 0 bis à 7. Selon les barèmes publiés pour 2026-2027, elle va d'environ 1 450 € à environ 6 300 € par an, versée sur dix mois ; les sources divergent sur une éventuelle revalorisation par rapport à l'an dernier, donc le montant exact de votre échelon se lit sur le simulateur du Crous, pas sur une page de presse. L'échelon 0 bis dispense des droits d'inscription mais ne verse presque rien. Le point utile à une famille qui compare deux villes : la bourse est la même partout, alors que le loyer d'une chambre ne l'est pas. Dans une ville chère, elle ne couvre qu'une fraction du logement ; dans une ville moyenne, elle peut en couvrir l'essentiel.",
      },
      {
        term: "CVEC (contribution vie étudiante et de campus)",
        def: "Contribution annuelle obligatoire à régler avant de pouvoir s'inscrire dans un établissement d'enseignement supérieur, dont l'attestation est demandée à l'inscription. Elle est de 105 € pour l'année 2026-2027, indexée chaque année sur les prix, et se règle en ligne auprès du Crous, quel que soit l'établissement. Les boursiers sur critères sociaux en sont exonérés, de même que certaines situations particulières comme celle des réfugiés. Elle finance l'accompagnement, la santé, la culture et le sport sur le campus, et sert de repère pour distinguer les frais d'inscription, fixés au plan national dans le public, de ce qui est réclamé en plus.",
      },
      {
        term: "Résidence Crous et chambre universitaire",
        def: "Le parc des résidences du Crous loue des chambres et des studios à loyer réglementé, nettement sous le marché privé dans les grandes villes, mais il ne suffit pas à loger tous les demandeurs. L'attribution suit des critères sociaux et la date du dossier, donc le même étudiant a une probabilité très différente d'obtenir une chambre selon la ville, et il n'existe pas de loyer national à citer : le tarif dépend de la résidence et de la rénovation du bâtiment. Les chambres non attribuées au printemps sont proposées au fil de l'eau sur le portail du Crous, y compris après la rentrée. Il faut aussi prévoir un garant : un parent ou la garantie Visale, définie plus haut.",
      },
      {
        term: "Visale pour un étudiant",
        def: "La garantie Visale d'Action Logement, déjà définie dans la section des aides au logement, est gratuite pour les étudiants de 18 à 30 ans sans condition de ressources, quel que soit le type de logement. C'est le garant le plus simple pour une famille qui n'a pas de parent solvable à proposer, ou qui ne souhaite pas engager sa propre signature. La demande de visa se fait en ligne avant la signature du bail. Elle couvre les loyers et charges impayés, pas les dégradations du logement.",
      },
      {
        term: "Bail étudiant de neuf mois",
        def: "En location meublée, un étudiant peut signer un bail de neuf mois qui s'achève à son terme, sans reconduction tacite, au lieu du bail d'un an. Le dépôt de garantie d'un meublé est plafonné à deux mois de loyer hors charges. Ce bail convient à qui part en stage ou rentre chez ses parents l'été, mais il implique de retrouver un logement à chaque rentrée, ce qui est précisément le moment où l'offre est la plus rare dans les villes universitaires. Le bail de mobilité, défini plus haut, est une autre formule, de un à dix mois, qui n'admet aucun dépôt de garantie. Les deux ne se confondent pas, et un propriétaire qui propose l'un en l'appelant l'autre se trompe de texte.",
      },
      {
        term: "Aide à la mobilité Parcoursup",
        def: "Aide de 500 € versée une seule fois aux lycéens boursiers qui acceptent définitivement un vœu dans une formation située hors de leur académie de résidence. Il faut avoir été boursier du lycée dans l'année, et la demande se fait en ligne à partir de juin, par le portail des services étudiants ; le versement est assuré par le Crous d'accueil en début d'année universitaire. Un complément de 1 500 € existe pour certains boursiers titulaires d'un bac professionnel qui quittent l'Île-de-France. L'aide est modeste devant le coût d'une installation (dépôt, premier loyer, assurance, billets) mais elle est automatique dans son principe, et elle fait partie des droits qu'un déménagement fait gagner ou perdre selon l'académie choisie.",
      },
      {
        term: "Alternance et logement",
        def: "Un alternant est à la fois étudiant et salarié, ce qui lui ouvre des guichets que le simple étudiant n'a pas, mais aussi des pièges. Il peut solliciter les aides d'Action Logement pour les jeunes en formation professionnelle, comme Mobili-Jeune et l'avance Loca-Pass, déjà définies dans la section des aides au logement. Son rythme (semaines en entreprise, semaines en cours) oblige souvent à deux points de chute, l'un près du centre de formation, l'autre près de l'employeur, et un bail à l'année dans une seule des deux villes laisse l'autre à la charge de l'alternant. La question du logement se pose donc dès la signature du contrat, avant le bail, et le bail de mobilité de un à dix mois est parfois plus adapté que l'étudiant de neuf mois.",
      },
      {
        term: "Colocation, APL et statut d'étudiant",
        def: "En colocation, le bail est soit unique et solidaire pour tous les colocataires, soit individuel pour chacun ; l'aide au logement se calcule alors par personne, selon le loyer qu'elle supporte réellement. Un étudiant peut y prétendre comme tout locataire, avec les conditions de ressources et de logement des aides détaillées plus haut, et la bourse ne l'exclut pas. Le piège est la solidarité : dans un bail unique, un colocataire qui part ne libère pas les autres de ses loyers pendant la période prévue par la loi, ce qui doit se lire avant de signer, surtout quand l'un des colocataires est un inconnu trouvé sur une annonce.",
      },
    ],
  },
  {
    title: "Électricité, gaz et fournisseurs d'énergie",
    emoji: "⚡",
    terms: [
      {
        term: "Distributeur d'électricité : Enedis ou entreprise locale (ELD)",
        def: "Le câble qui arrive chez vous appartient à un gestionnaire de réseau, et ce n'est pas le même partout. Enedis dessert environ 95 % du territoire ; les 5 % restants relèvent d'entreprises locales de distribution, héritières de la nationalisation de 1946, comme ÉS à Strasbourg ou GEG à Grenoble. Le nombre exact de ces entreprises varie selon les sources (entre 130 et 150 environ), donc la page n'en publie pas. Pourquoi cela compte : le distributeur gère le raccordement, le compteur, les pannes et les coupures, quel que soit le fournisseur choisi pour la facture. Changer de fournisseur ne change jamais de distributeur, et le distributeur se lit sur l'adresse, pas sur le contrat.",
      },
      {
        term: "Fournisseur et distributeur : qui appeler",
        def: "Le fournisseur vend l'énergie et envoie la facture ; le distributeur l'achemine et intervient sur le réseau. En cas de panne ou de compteur défaillant, c'est le distributeur qu'il faut joindre, pas son fournisseur, qui ne peut rien réparer. Confondre les deux est la source la plus courante de temps perdu à l'emménagement, quand une mise en service est demandée au mauvais interlocuteur. Un changement de fournisseur se fait sans coupure ni intervention technique, puisque le réseau et le compteur restent les mêmes.",
      },
      {
        term: "Tarif réglementé de vente d'électricité (Tarif Bleu)",
        def: "Le tarif réglementé est un prix fixé par les pouvoirs publics, que seul le fournisseur historique peut proposer : EDF sur la majeure partie du territoire, l'entreprise locale dans les zones qu'elle dessert. Il reste ouvert aux particuliers pour l'électricité, contrairement au gaz. Deux ménages voisins séparés par une limite de concession n'ont donc pas le même fournisseur historique. Le niveau du tarif change au fil des arrêtés et des évolutions du coût du réseau : la page ne le chiffre pas, et il se lit sur le site de la Commission de régulation de l'énergie.",
      },
      {
        term: "Puissance souscrite et option tarifaire (base, heures creuses)",
        def: "La puissance souscrite, exprimée en kVA, plafonne ce qu'on peut appeler à la fois : trop basse, le disjoncteur saute quand plusieurs appareils tournent ensemble ; trop haute, l'abonnement mensuel est payé pour rien. À l'emménagement, elle est reprise de l'ancien occupant, qui avait un autre mode de vie. L'option tarifaire, base ou heures creuses, décide si le kilowattheure coûte moins cher à certaines heures : elle ne vaut le coup qu'avec un ballon d'eau chaude ou un chauffage programmés pour ces plages. Les deux se modifient auprès du fournisseur, sans changer de compteur.",
      },
      {
        term: "Part acheminement (TURPE)",
        def: "Une facture d'électricité contient une part énergie, que le fournisseur fixe, et une part acheminement, le tarif d'utilisation des réseaux publics d'électricité, que fixe la Commission de régulation de l'énergie. Cette seconde part est la même sur tout le territoire, y compris chez les entreprises locales de distribution : c'est une péréquation nationale. Elle explique que les offres de marché ne puissent différer que sur la part énergie et les services, et que la facture ne dépende pas, à consommation égale, de la distance au poste de transformation. L'ajustement annuel du barème se vérifie auprès de la CRE, certaines sources commerciales divergeant sur sa date et son niveau.",
      },
      {
        term: "Fin du tarif réglementé du gaz (30 juin 2023)",
        def: "Le tarif réglementé de vente du gaz naturel a pris fin le 30 juin 2023 pour les particuliers et les copropriétés. Les foyers qui n'avaient pas choisi d'offre ont été basculés le 1ᵉʳ juillet 2023, sans démarche, sur une offre de marché de leur fournisseur historique, Engie dans l'immense majorité des cas. Conséquence pratique : il n'existe plus de prix du gaz que tous les foyers raccordés auraient en commun, et le comparer d'un contrat à l'autre suppose de comparer le prix du kilowattheure et l'abonnement, pas un seul chiffre. Les chiffres de ménages concernés varient selon les sources et ne sont pas repris ici.",
      },
      {
        term: "Gaz de ville, propane et fioul : être desservi ou non",
        def: "Le gaz naturel de réseau n'existe que dans une minorité de communes : environ 9 500 à 9 700 selon les rapports d'activité et les comparateurs, soit à peu près 27 % des communes, et le reste du pays, de l'ordre de 25 000 communes, n'a aucun réseau. Là, le chauffage au gaz passe par une citerne ou des bouteilles de propane, ou par le fioul, avec des prix libres, une livraison à commander et aucun raccordement à demander. GRDF distribue dans la grande majorité des communes desservies, des entreprises locales dans le reste. Avant de retenir un logement annoncé « chauffage gaz », il faut donc demander s'il s'agit du réseau ou d'une cuve, et à qui appartient la cuve.",
      },
      {
        term: "Résilier et déménager : quel contrat suit ?",
        def: "Un contrat d'énergie suit le logement et le titulaire, pas l'adresse. À un déménagement, le contrat de l'ancien logement se résilie, en principe sans pénalité pour un particulier, et un nouveau se souscrit pour le suivant, avec une mise en service que le distributeur réalise. Dans un logement déjà équipé, le compteur existe et la mise en service peut se faire à distance ; dans un logement coupé ou neuf, il faut attendre une intervention. Relever les index à la remise des clés et les consigner dans l'état des lieux évite de payer la consommation du précédent occupant. En cas de litige que le fournisseur ne règle pas, le médiateur national de l'énergie peut être saisi gratuitement après une réclamation écrite.",
      },
    ],
  },
  {
    title: "Arrivée dans une commune : vote, adresse et courrier",
    emoji: "📮",
    terms: [
      {
        term: "Liste électorale : s'inscrire dans sa nouvelle commune",
        def: "Déménager d'une commune à une autre ne transfère pas le droit de vote : il faut s'inscrire sur la liste électorale de la nouvelle commune, en ligne avec un compte service-public.fr, par courrier ou à la mairie, avec un justificatif de domicile numérisé. Le formulaire demande l'ancien lieu d'inscription, et c'est ce qui permet de faire le lien avec l'ancienne liste. L'outil « Interroger sa situation électorale » de service-public.fr dit où l'on est inscrit. La date limite dépend de chaque scrutin : pour le premier tour de l'élection présidentielle, le 11 avril 2027, service-public.gouv.fr donne le vendredi 5 mars 2027. Un décret du 12 juin 2026, applicable au 1ᵉʳ juillet 2026, a unifié des délais qui différaient selon que la démarche était faite en mairie ou en ligne : la date se vérifie sur service-public.fr avant chaque scrutin plutôt que de se déduire d'une règle de mémoire. Les conditions de rattachement à une commune (domicile, résidence, attaches) ne sont pas détaillées ici : la mairie renseigne.",
      },
      {
        term: "Radiation d'office de l'ancienne liste",
        def: "Quitter une commune ne vous en efface pas automatiquement : c'est l'inscription dans la nouvelle commune qui entraîne la radiation de l'ancienne liste. La radiation d'office existe pour les électeurs qui n'ont plus de lien avec leur bureau de vote, par exemple après le retour de cartes électorales non distribuables, et le maire doit alors informer l'électeur concerné qu'une procédure est engagée. Le piège pratique est donc inverse de celui qu'on craint : qui oublie de s'inscrire dans sa nouvelle commune peut se retrouver sur une liste qu'il ne fréquente plus, ou rayé d'une liste sans être inscrit ailleurs. Une procuration reste possible jusqu'à la veille du vote, mais elle se prépare à l'avance.",
      },
      {
        term: "Changement d'adresse en ligne (service-public.fr)",
        def: "Le téléservice officiel transmet une nouvelle adresse à plusieurs administrations en une seule démarche : les impôts, France Travail, des caisses de sécurité sociale et de retraite, la Caf. Il ne prévient ni les banques, ni les assureurs, ni les écoles, ni le fournisseur d'énergie ou l'opérateur télécom, qui se contactent un par un, et la carte grise relève de l'ANTS (voir la section transports). Les fenêtres de temps pour utiliser le téléservice avant ou après le déménagement divergent selon les sources consultées, et ne sont donc pas chiffrées ici : l'écran officiel indique ce qui s'applique. Les usagers signalent aussi des cas où une mise à jour n'est jamais arrivée à destination : un contrôle une fois la démarche faite évite de découvrir le problème sur un avis d'imposition.",
      },
      {
        term: "Réexpédition du courrier",
        def: "La Poste propose aux particuliers un contrat de réexpédition définitive d'une durée de 6 ou de 12 mois, pour les lettres, les recommandés et les colis de petit format, qui se souscrit en ligne ou dans un bureau de poste. Il peut viser toutes les personnes de l'ancienne adresse ou seulement certaines d'entre elles. C'est un filet, pas une démarche administrative : il ne remplace aucun changement d'adresse auprès des organismes, et il s'éteint à l'échéance. Les tarifs ont changé et d'anciens montants circulent encore sur des sites tiers : le prix se lit sur laposte.fr au moment de la souscription.",
      },
    ],
  },
  {
    title: "Animaux de compagnie, logement et déménagement",
    emoji: "🐕",
    terms: [
      {
        term: "Clause « animaux interdits » dans un bail",
        def: "Une clause d'un bail d'habitation qui interdit de détenir un animal est réputée non écrite dès lors qu'elle vise un animal familier : c'est l'article 10 de la loi n° 70-598 du 9 juillet 1970, qui pose deux réserves, l'animal ne doit causer ni dégât à l'immeuble ni trouble de jouissance pour les autres occupants. La clause n'est pas annulée en bloc, elle est sans effet, et un locataire peut s'y opposer. Les chiens dits dangereux sont traités à part : le propriétaire peut en principe refuser un chien de première catégorie, selon les sources consultées. Deux points ne sont pas tranchés ici faute de source concordante : la portée de la règle sur un règlement de copropriété, et son application à une location saisonnière meublée, où des sites immobiliers indiquent que les animaux peuvent être exclus. Le texte de la loi de 1970 et la jurisprudence se vérifient sur Légifrance avant de répondre à un propriétaire.",
      },
      {
        term: "Chien de 1ʳᵉ ou 2ᵉ catégorie et permis de détention",
        def: "Les chiens dits d'attaque (première catégorie) et de garde et de défense (deuxième catégorie) exigent un permis de détention délivré par le maire de la commune de résidence du propriétaire. Il se constitue, selon les préfectures, avec la preuve d'identification du chien, une vaccination antirabique en cours de validité, une assurance de responsabilité civile, et pour certaines pièces une attestation d'aptitude et une évaluation comportementale. L'acquisition et la cession de chiens de première catégorie sont interdites. Le piège du déménagement est géographique : le permis est lié à la mairie de résidence, donc un changement de commune se traduit par une présentation à la mairie du nouveau domicile. Les pièces exactes et les délais ne sont pas précisés par les sources consultées, certaines fiches préfectorales étant anciennes : la mairie du nouveau domicile renseigne, et la démarche se prépare avant de signer le bail.",
      },
      {
        term: "Identification et fichier I-CAD au déménagement",
        def: "Un chien ou un chat doit être identifié par puce électronique ou tatouage, et ses données (propriétaire, adresse, téléphone) sont enregistrées dans le fichier national géré par I-CAD. Un changement d'adresse, même temporaire, ou de téléphone ou d'adresse électronique doit être signalé à ce fichier : c'est une démarche séparée de celle de la mairie, et séparée du téléservice de changement d'adresse de service-public.fr, qui ne la transmet pas. Un animal perdu après un déménagement dont l'adresse n'a pas été mise à jour est un animal dont le propriétaire ne peut pas être joint. La mise à jour se fait en ligne ou par le vétérinaire qui a posé la puce ; les procédures détaillées se lisent sur le site d'I-CAD.",
      },
      {
        term: "Assurance habitation et responsabilité civile de l'animal",
        def: "Le contrat d'assurance habitation d'un particulier comprend le plus souvent une garantie de responsabilité civile « vie privée », qui couvre aussi les dommages causés par un animal domestique, mais ses exclusions et ses plafonds varient d'un contrat à l'autre et sont à lire à la souscription. Pour un chien de première ou de deuxième catégorie, une assurance de responsabilité civile est une pièce obligatoire du permis de détention, et le contrat d'habitation courant ne la fournit pas toujours. À l'arrivée dans une commune, deux contrôles s'enchaînent donc : signaler l'animal à l'assureur du nouveau logement, puis vérifier que l'attestation produite à la mairie est valide à la nouvelle adresse. Aucun tarif n'est donné ici : les primes se comparent sur devis.",
      },
    ],
  },
  {
    title: "Travaux, réception et garanties des constructeurs",
    emoji: "🏗️",
    terms: [
      {
        term: "Réception des travaux",
        def: "Acte par lequel le maître d'ouvrage déclare accepter les travaux, avec ou sans réserves, en présence de l'entreprise, le plus souvent par un procès-verbal daté et signé. C'est la date qui fait courir les garanties légales des constructeurs (parfait achèvement, biennale, décennale), d'où l'enjeu de la lister : une malfaçon visible au moment de la réception doit figurer en réserve sur le procès-verbal, sans quoi elle relève plus difficilement d'une garantie. Ne pas payer le solde avant d'avoir vérifié les réserves est l'usage prudent ; la retenue de garantie et la consignation du solde se négocient au contrat.",
      },
      {
        term: "Garantie de parfait achèvement (1 an)",
        def: "Pendant un an à compter de la réception, l'entrepreneur est tenu de reprendre les réserves du procès-verbal et les désordres signalés dans l'année, quelle que soit leur importance (article 1792-6 du Code civil). Les désordres apparus après la réception se notifient par lettre recommandée avec accusé de réception ; si l'entreprise ne répare pas après mise en demeure, le maître d'ouvrage peut faire exécuter les travaux par un tiers aux frais de l'entreprise, avec l'appui du juge au besoin.",
      },
      {
        term: "Garantie biennale de bon fonctionnement (2 ans)",
        def: "Elle couvre pendant deux ans à compter de la réception le mauvais fonctionnement des éléments d'équipement dissociables du bâti, c'est-à-dire ceux que l'on peut déposer sans abîmer la structure : radiateur, robinetterie, volet roulant, porte intérieure, chaudière (article 1792-3 du Code civil). Elle ne se confond pas avec la garantie décennale, qui vise les désordres touchant la solidité de l'ouvrage ou le rendant impropre à son usage, ni avec la garantie de parfait achèvement, plus courte mais plus large dans son objet.",
      },
      {
        term: "Garantie décennale (10 ans)",
        def: "Pendant dix ans à compter de la réception, les constructeurs répondent des dommages qui compromettent la solidité de l'ouvrage ou le rendent impropre à sa destination, même s'ils résultent d'un défaut du sol (article 1792 du Code civil). Elle se transmet aux propriétaires successifs : l'acheteur d'un logement de moins de dix ans en bénéficie. Les entreprises du bâtiment sont tenues de s'assurer pour cette responsabilité ; demandez l'attestation d'assurance décennale en cours de validité, qui précise l'activité couverte, avant de signer le devis et non après le sinistre.",
      },
      {
        term: "Assurance dommages-ouvrage",
        def: "Assurance que doit souscrire, avant l'ouverture du chantier, toute personne qui fait réaliser des travaux de construction. Elle préfinance la réparation des désordres de nature décennale sans attendre qu'on ait établi qui est responsable, puis l'assureur se retourne contre les entreprises. Le particulier qui revend dans les dix ans un logement construit ou rénové en gros œuvre doit annexer cette assurance à l'acte de vente ; son absence ne bloque pas la vente mais engage la responsabilité du vendeur et inquiète le notaire. Elle est facultative pour l'entreprise elle-même et pour des travaux sans effet sur la structure, ce qui explique les contrats d'artisans sans ce volet.",
      },
      {
        term: "CCMI (contrat de construction de maison individuelle)",
        def: "Contrat écrit et encadré par le Code de la construction et de l'habitation, par lequel un constructeur s'engage à bâtir une maison sur un terrain du client selon un plan convenu, pour un prix ferme et un délai fixés. Il impose notamment la garantie de livraison à prix et délais convenus, qui oblige un garant (souvent une banque ou un assureur) à faire terminer le chantier si le constructeur disparaît, et ouvre un délai de rétractation de dix jours après la notification du contrat. À distinguer de la VEFA, où l'on achète un logement dans un immeuble à construire, et du marché de travaux passé séparément avec chaque artisan, qui n'offre pas cette protection de bout en bout.",
      },
    ],
  },
  {
    title: "Voisinage, mitoyenneté et servitudes",
    emoji: "🏡",
    terms: [
      {
        term: "Mitoyenneté",
        def: "Régime d'un mur, d'une clôture ou d'une haie qui sépare deux propriétés et qui appartient aux deux voisins, avec des charges d'entretien partagées. Le Code civil présume mitoyen le mur qui sépare deux bâtiments, deux cours ou deux jardins, sauf titre ou marque contraire : un mur dont le haut penche d'un seul côté est présumé appartenir à celui de ce côté. Chacun peut surélever le mur mitoyen à ses frais, mais ne peut y percer ou appuyer un ouvrage sans l'accord de l'autre. Le titre de propriété et l'acte du notaire disent ce qu'il en est vraiment.",
      },
      {
        term: "Distance de plantation (2 m et 50 cm)",
        def: "Sauf règlement local ou usage constant contraire, l'article 671 du Code civil impose de planter les arbres et haies de plus de 2 mètres de haut à au moins 2 mètres de la limite séparative, et ceux de moins de 2 mètres à au moins 50 centimètres. La hauteur se mesure du sol au sommet de la plante, la distance depuis l'axe du tronc. Le voisin peut demander l'arrachage ou la taille d'un arbre trop proche, sans avoir à prouver de dommage, tant que la plantation n'a pas trente ans au même endroit.",
      },
      {
        term: "Vue droite et vue oblique",
        def: "Le Code civil interdit d'ouvrir, à moins de 1,90 mètre de la limite, une fenêtre ou un balcon donnant directement sur le fonds voisin (vue droite), et à moins de 60 centimètres une ouverture qui regarde de côté (vue oblique). Plus près, seul est admis un jour de souffrance : une ouverture à verre translucide qui ne s'ouvre pas, soumise à des règles de hauteur. Une vue irrégulière qui existe depuis trente ans peut devenir un droit acquis ; à la visite, regardez donc quelles ouvertures donnent sur le jardin d'à côté.",
      },
      {
        term: "Servitude de passage et enclave",
        def: "Servitude qui grève un terrain au profit d'un autre. Le propriétaire d'une parcelle sans accès suffisant à la voie publique (parcelle enclavée) peut réclamer un passage sur les fonds voisins, en principe par le trajet le plus court et contre indemnité. Les servitudes figurent dans le titre de propriété ou l'acte de vente ; une servitude qui n'apparaît qu'à l'usage, comme un chemin emprunté depuis des décennies, peut ne figurer dans aucun acte. Demandez au notaire de les lister dans l'avant-contrat.",
      },
      {
        term: "Trouble anormal de voisinage",
        def: "Nuisance qui dépasse ce qu'un voisin doit normalement supporter (bruit, odeurs, fumées, vues, ombres), appréciée selon son intensité, sa répétition et son contexte. Cette responsabilité sans faute, créée par la jurisprudence, a été inscrite à l'article 1253 du Code civil par la loi du 15 avril 2024 ; elle vise le propriétaire, le locataire ou l'occupant, et écarte les troubles venant d'une activité agricole antérieure à l'installation du voisin. Avant de saisir le tribunal, une tentative de conciliation, de médiation ou de procédure participative est exigée à peine d'irrecevabilité pour les litiges de voisinage (article 750-1 du Code de procédure civile) ; le conciliateur de justice est gratuit.",
      },
    ],
  },
  {
    title: "Qualité de l'air mesurée",
    emoji: "🌬️",
    terms: [
      {
        term: "PM2,5 et PM10",
        def: "Particules en suspension dont le diamètre est inférieur à 2,5 micromètres (PM2,5) ou à 10 micromètres (PM10). Les PM2,5, les plus fines, pénètrent profondément dans les poumons ; elles viennent du chauffage au bois, du trafic, de l'industrie et de l'agriculture. Elles se mesurent en moyenne annuelle, en µg/m³. En 2025, la médiane des villes françaises équipées d'une station de fond est de 10 µg/m³ de PM2,5, pour une valeur guide de l'OMS de 5 et une limite européenne de 25 (10 à partir de 2030).",
      },
      {
        term: "Dioxyde d'azote (NO2)",
        def: "Gaz issu de la combustion, surtout du trafic routier diesel. Il irrite les bronches et chute vite quand on s'éloigne d'un grand axe : la mesure d'une station de fond sous-estime donc le bord d'un boulevard. Moyenne annuelle en µg/m³ : valeur guide de l'OMS 10, limite européenne 40, ramenée à 20 en 2030. La médiane des villes mesurées est de 14 µg/m³, et la petite couronne parisienne dépasse 20.",
      },
      {
        term: "Ozone (O3) et jours au-dessus de 120 µg/m³",
        def: "Polluant secondaire : il n'est pas émis directement mais se forme sous l'effet du soleil à partir d'autres polluants, d'où des pics l'été et une carte inversée par rapport au NO2, plus haute dans le Sud et l'Est que dans l'Ouest. Il se mesure en nombre de jours où la moyenne sur 8 heures dépasse 120 µg/m³ ; l'objectif européen est de ne pas dépasser 25 jours par an (moyenne sur trois ans). Il varie fortement d'un été à l'autre.",
      },
      {
        term: "Station de fond (urbaine, périurbaine, rurale)",
        def: "Station de mesure placée hors de l'influence directe d'une route ou d'une usine, pour représenter l'air que respire l'ensemble d'une zone. Les stations de proximité trafic ou industrielle, elles, mesurent les points chauds. Pour classer une ville sur sa qualité de l'air, on retient une station de fond urbaine ou périurbaine proche : une station rurale à 20 km décrit la campagne.",
      },
      {
        term: "Valeur guide de l'OMS et limite européenne",
        def: "Deux seuils qu'il ne faut pas confondre. Les valeurs guides de l'OMS (révisées en 2021) sont des repères sanitaires, sans portée juridique : 5 µg/m³ pour les PM2,5, 10 pour le NO2. Les limites européennes sont des obligations légales : 25 pour les PM2,5 et 40 pour le NO2 aujourd'hui, 10 et 20 à partir de 2030 (directive 2024/2881). Une ville peut respecter la loi tout en dépassant la valeur guide de l'OMS, ce qui est le cas de la quasi-totalité des villes françaises mesurées.",
      },
    ],
  },
  {
    title: "Niveau de vie et pauvreté",
    emoji: "💶",
    terms: [
      {
        term: "Niveau de vie",
        def: "Revenu disponible d'un ménage (salaires, retraites, revenus du patrimoine et prestations sociales, moins impôts directs) rapporté à son nombre d'unités de consommation. Ce n'est ni un salaire ni un revenu par tête : deux ménages au même revenu n'ont pas le même niveau de vie s'ils ne comptent pas le même nombre de personnes. C'est la mesure que l'Insee utilise pour comparer les communes ; un classement de villes « par revenu » parle en réalité presque toujours de niveau de vie médian.",
      },
      {
        term: "Unité de consommation (UC)",
        def: "Pondération qui tient compte des économies d'échelle dans un ménage, selon l'échelle de l'OCDE modifiée : 1 UC pour le premier adulte, 0,5 pour chaque autre personne de 14 ans ou plus, 0,3 pour chaque enfant de moins de 14 ans. Un couple avec deux jeunes enfants compte donc 2,1 UC : son revenu disponible est divisé par 2,1, pas par 4.",
      },
      {
        term: "Médiane et moyenne",
        def: "La médiane partage la population en deux moitiés égales : la moitié des habitants a un niveau de vie inférieur, l'autre moitié supérieur. La moyenne est tirée vers le haut par les très hauts revenus. Pour décrire une commune, la médiane est la bonne mesure : quelques foyers très aisés font monter la moyenne sans changer ce que vit la moitié des habitants.",
      },
      {
        term: "Seuil de pauvreté à 60 %",
        def: "Convention française et européenne : est considéré comme pauvre un ménage dont le niveau de vie est inférieur à 60 % du niveau de vie médian national. Le seuil est donc identique à Paris, à Roubaix et à La Réunion et ne tient compte ni du coût du logement local ni du prix des biens sur place. Un seuil à 50 % existe aussi, plus bas, ce qui donne des taux plus faibles : il faut toujours vérifier lequel est cité.",
      },
      {
        term: "Taux de pauvreté communal",
        def: "Part des habitants d'une commune dont le niveau de vie est sous le seuil national. Il dit combien de personnes sont concernées, pas à quel point elles sont pauvres (c'est l'intensité de la pauvreté, une autre mesure). Il décrit les résidents, pas l'activité de la commune : une ville-centre qui accueille des étudiants a souvent un taux élevé parce que ceux-ci déclarent de faibles ressources, sans que le quartier soit précaire au sens habituel.",
      },
      {
        term: "Filosofi",
        def: "Fichier localisé social et fiscal de l'Insee : il croise les déclarations de revenus et les données des caisses de prestations pour publier niveau de vie et taux de pauvreté jusqu'à l'échelle de la commune, avec un décalage de deux à trois ans. Les communes les plus petites sont soumises au secret statistique et ne sont pas publiées. Les chiffres de MaVilleIdéale citent le millésime 2021 et le nomment chaque fois.",
      },
      {
        term: "Quartier prioritaire de la politique de la ville (QPV)",
        def: "Périmètre défini par l'État dans les communes où une forte part des habitants a de bas revenus, sur la base d'un critère de revenu et d'un seuil de population. Il ouvre droit à des dispositifs (renforts éducatifs, exonérations, aides aux commerces). Un taux de pauvreté communal élevé ne signifie pas qu'une commune est entièrement en QPV, et une commune à faible taux peut en compter un : c'est l'écart que masque la moyenne communale.",
      },
    ],
  },
  {
    title: "Salaires et lieu de travail",
    emoji: "💼",
    terms: [
      {
        term: "Salaire brut, net et net après impôt",
        def: "Le brut est la rémunération avant cotisations ; le net est ce qui reste après les cotisations salariales, avant impôt sur le revenu ; le net après prélèvement à la source est ce qui arrive réellement sur le compte depuis 2019. Les trois chiffres sont légitimes mais ne se comparent pas : une offre d'emploi annonce presque toujours du brut annuel, alors qu'un loyer se paie avec du net mensuel. Les classements de salaires par ville de MaVilleIdéale parlent de net mensuel.",
      },
      {
        term: "Équivalent temps plein (EQTP)",
        def: "Convention statistique qui ramène un salaire à ce qu'il serait pour un emploi à temps complet sur l'année entière. Sans elle, une ville riche en temps partiels et en contrats courts afficherait des salaires artificiellement bas. L'EQTP corrige le temps de travail, pas le métier : il compare des rémunérations, pas des niveaux de vie.",
      },
      {
        term: "Salaire au lieu de travail et salaire au lieu de résidence",
        def: "Le salaire du lieu de travail est celui des emplois situés dans la commune, quel que soit l'endroit où vivent les salariés ; celui du lieu de résidence suit les habitants, où qu'ils travaillent. Pour une commune qui accueille beaucoup d'emplois et peu d'habitants (Puteaux, Courbevoie, Blagnac), le premier dit peu de chose sur la vie des résidents. Le salaire moyen par ville publié par l'Insee est un salaire du lieu de travail.",
      },
      {
        term: "Base Tous salariés (BTS)",
        def: "Fichier de l'Insee issu des déclarations sociales des employeurs, qui permet de publier des salaires moyens par commune de travail. Il porte sur les salariés, pas sur les indépendants, et il décrit une moyenne, pas une médiane : les très hauts salaires la tirent vers le haut. Les communes où trop peu de salariés sont concernés ne sont pas publiées, au titre du secret statistique.",
      },
      {
        term: "Pôle d'emploi (commune)",
        def: "Au sens courant et non administratif : une commune qui offre davantage d'emplois que d'actifs résidents, et dont une partie des salariés vient d'ailleurs. Ne pas confondre avec France Travail, l'ancien Pôle emploi, qui est l'opérateur public de l'emploi. Repérer un pôle d'emploi sert à chercher un logement dans la ville ou dans une commune voisine mieux reliée, plutôt qu'au seul prix du lieu de travail.",
      },
      {
        term: "Ratio loyer/salaire",
        def: "Part d'un salaire net absorbée par un loyer. Les bailleurs en demandent un seuil précis au dossier (le plus souvent trois fois le loyer en revenus) ; pour comparer deux villes, le ratio rapporte le loyer d'un logement type au salaire moyen du lieu. Il reste un repère : il ne tient compte ni des charges, ni du fait qu'un logement familial se paie à deux revenus, ni des écarts entre métiers.",
      },
    ],
  },
  {
    title: "Structure par âge et emploi local",
    emoji: "👥",
    terms: [
      {
        term: "Emplois pour 100 actifs (rapport emplois/actifs)",
        def: "Nombre d'emplois situés dans une commune, rapporté à 100 actifs de 15 à 64 ans qui y résident (recensement de l'Insee). À 100, la commune offre autant d'emplois que d'actifs habitants ; au-dessus, elle attire des travailleurs d'ailleurs ; en dessous, ses habitants travaillent en partie ailleurs. Médiane de 104 sur les 413 villes de 20 000 habitants et plus au recensement 2023, de 361 à Puteaux à 27 à Gagny. Le chiffre décrit la fonction de la commune, pas le chômage de ses habitants : Alès (147) ou Lens (159) ont autant d'emplois que d'actifs et un chômage supérieur à 20 %.",
      },
      {
        term: "Ville-dortoir",
        def: "Au sens courant et non administratif : une commune dont une grande partie des actifs part travailler ailleurs, et où les emplois sont peu nombreux face aux habitants. Nous la repérons par un rapport inférieur à 60 emplois pour 100 actifs, ce qui donne 86 villes sur 413, dont 67 en Île-de-France. Le terme n'a rien de péjoratif en soi : ces villes sont souvent riches en pavillons, en écoles et en espaces verts, et pauvres en bureaux. Avant d'acheter, chiffrer le trajet quotidien, car c'est lui qui paie la différence de loyer avec le pôle d'emploi voisin.",
      },
      {
        term: "Actifs de 15 à 64 ans (au sens du recensement)",
        def: "Personnes en emploi ou en recherche d'emploi, âgées de 15 à 64 ans, selon leur déclaration au recensement. Les chômeurs en font partie, les étudiants sans emploi, les retraités et les personnes au foyer non. C'est le dénominateur du taux de chômage du recensement et du rapport emplois/actifs : changer de définition d'actif change les deux chiffres, et c'est pourquoi on ne les compare pas à ceux de l'enquête Emploi ou des statistiques trimestrielles.",
      },
      {
        term: "Part des 30-44 ans",
        def: "Proportion des habitants d'une commune âgés de 30 à 44 ans au recensement. C'est l'âge de l'installation, de l'achat et de la naissance des enfants : une part élevée annonce une demande forte de logements de trois et quatre pièces, de crèches et de classes. Médiane de 19,1 % sur les 413 villes de 20 000 habitants et plus en 2022, de 26,2 % à Saint-Ouen-sur-Seine à 11,9 % aux Sables-d'Olonne. Une mesure de composition, jamais une note : une part basse décrit une ville de retraités ou d'étudiants, pas une ville ratée.",
      },
    ],
  },
  {
    title: "Prix de l'immobilier mesuré",
    emoji: "🏷️",
    terms: [
      {
        term: "DVF (Demandes de valeurs foncières)",
        def: "Fichier public de la DGFiP qui recense les ventes immobilières enregistrées chez les notaires : date, prix, type de bien, surface bâtie, adresse. C'est la source des prix « réellement signés » par opposition aux prix d'annonce. Il ne couvre ni l'Alsace-Moselle ni Mayotte, et il ne dit rien de l'état du bien ni de la négociation : il donne le prix de l'acte, pas le prix du marché de demain.",
      },
      {
        term: "Prix médian au m²",
        def: "Valeur qui sépare la moitié des ventes la moins chère de la moitié la plus chère, rapportée à la surface. Contrairement à la moyenne, elle ne bouge pas parce qu'un seul bien d'exception s'est vendu très cher. Une médiane de ville n'est pas la valeur de votre logement : elle mêle quartiers, âges de construction et surfaces.",
      },
      {
        term: "Livre foncier (Alsace-Moselle)",
        def: "Régime de publicité foncière propre au Bas-Rhin, au Haut-Rhin et à la Moselle, hérité du droit allemand et tenu par des tribunaux et non par la conservation des hypothèques. Ses ventes ne figurent pas dans DVF : Strasbourg, Metz, Mulhouse ou Colmar n'ont donc pas de prix médian mesuré dans nos classements, ce qui ne veut pas dire que ces villes sont bon marché ou chères.",
      },
      {
        term: "Écart de prix maison / appartement",
        def: "Différence entre le prix médian au m² des maisons et celui des appartements d'une même commune, exprimée en pourcentage du prix de l'appartement. Elle est positive presque partout (la maison coûte plus cher au m²), mais pas dans certaines villes du Nord ni sur des littoraux touristiques. Le prix d'une maison inclut le terrain alors que seule la surface bâtie est comptée, ce qui rend les deux m² comparables par convention, pas à l'euro près.",
      },
      {
        term: "Effet de petite surface",
        def: "Un studio coûte plus cher au m² qu'un grand appartement dans la même rue, parce que le prix d'un logement ne baisse pas proportionnellement à sa surface. Une ville riche en petits logements affiche donc un prix au m² élevé sans pour autant être chère à l'achat. Comparer deux villes sur le seul prix au m² suppose de comparer des surfaces voisines.",
      },
    ],
  },
  {
    title: "Activité du marché et données cartographiées",
    emoji: "🧭",
    terms: [
      {
        term: "Ventes pour 1 000 habitants",
        def: "Nombre de ventes de maisons et d'appartements enregistrées dans DVF sur une période donnée, rapporté à la population de l'Insee et exprimé pour 1 000 habitants. C'est un indicateur d'activité du marché, pas de prix : il monte dans les stations balnéaires où les résidences secondaires tournent, et reste bas dans les communes à forte part de locataires. Il se lit sur la période cumulée annoncée (deux ans dans nos guides), pas par an.",
      },
      {
        term: "Liquidité d'un marché immobilier",
        def: "Facilité avec laquelle un bien se revend sans baisser son prix : plus il se vend de logements dans une commune, plus il y a d'acheteurs en face. Le nombre de ventes pour 1 000 habitants en donne une première idée, à croiser avec le prix et le délai de vente observé localement. Un volume élevé ne garantit pas la revente d'un bien précis : une rue, un étage ou un mauvais DPE peuvent suffire à l'allonger.",
      },
      {
        term: "Donnée cartographiée (OpenStreetMap)",
        def: "Information saisie par des contributeurs dans la base ouverte OpenStreetMap (licence ODbL, mention « © les contributeurs OpenStreetMap » obligatoire). Elle dit ce qui est cartographié, pas ce qui existe : une salle d'escalade absente de la carte compte pour zéro. Nos décomptes de salles, de parcs ou de spots sportifs se lisent comme un minimum, et un zéro est un signal à vérifier sur place, pas un constat.",
      },
      {
        term: "Spot de street workout",
        def: "Ensemble d'agrès de plein air (barres de traction, barres parallèles, espaliers) cartographié comme station de fitness. Dans nos relevés, des agrès situés à moins de 80 m l'un de l'autre comptent pour un seul spot, pour ne pas gonfler le total. Un spot ne dit rien de l'état des équipements ni de leur fréquentation ; il est gratuit et en accès libre, à la différence d'un club.",
      },
    ],
  },
  {
    title: "Dispersion des prix de l'immobilier",
    emoji: "📏",
    terms: [
      {
        term: "Quartile de prix (quart bas, quart haut)",
        def: "Les quartiles découpent les ventes d'une ville, classées du prix au m² le plus bas au plus haut, en quatre groupes égaux. Le premier quartile, ou quart bas, est le prix en dessous duquel se vendent 25 % des biens ; le troisième, ou quart haut, celui en dessous duquel se vendent 75 % d'entre eux ; entre les deux, la moitié des ventes. Ils complètent le prix médian (défini plus haut) : la médiane dit où se situe le milieu, les quartiles disent jusqu'où la fourchette s'étend de part et d'autre. Pour un budget serré, c'est le quart bas qui renseigne sur ce que l'on peut espérer trouver.",
      },
      {
        term: "Écart interquartile de prix",
        def: "Différence, ou rapport, entre le prix au m² du quart haut et celui du quart bas d'une même ville. Un rapport de ×1,2 signifie que presque tous les biens se vendent au même prix ; un rapport de ×2 que le haut du marché local coûte le double du bas. Dans notre mesure sur les ventes DVF 2024-2025 des appartements, le rapport médian des villes de plus de 100 ventes est de ×1,48 ; il dépasse ×2 à Montbéliard, Guingamp, Les Abymes et Chenôve. Un rapport élevé n'est ni bon ni mauvais : il dit que le prix médian décrit mal ce que l'on paiera réellement.",
      },
      {
        term: "Effet de composition",
        def: "Variation d'un prix moyen ou médian qui vient du changement de ce qui se vend, et non d'un changement de prix des mêmes biens. Si une année compte davantage de ventes de logements neufs, de grandes surfaces ou d'un quartier cher, la médiane de la ville monte sans que le moindre bien ait pris de valeur. C'est la raison pour laquelle deux millésimes DVF se comparent avec prudence, et pourquoi une médiane calculée sur peu de ventes (nous exigeons au moins 100 sur deux ans pour l'écart de prix) doit se lire comme un ordre de grandeur.",
      },
      {
        term: "Hétérogénéité du parc de logements",
        def: "Mesure informelle de la diversité des biens d'une commune : âge de construction, taille, état, quartiers. Plus le parc est hétérogène, plus la fourchette de prix est large et moins le prix médian représente un bien type. Les communes résidentielles bâties par grandes opérations, comme beaucoup de villes nouvelles, affichent les fourchettes les plus étroites ; les villes qui mêlent centre ancien, copropriétés dégradées et programmes neufs, les plus larges. C'est une lecture probable de l'écart de prix, pas une mesure directe : DVF ne donne ni l'état ni l'âge du bien.",
      },
    ],
  },
];

const TERM_COUNT = SECTIONS.reduce((n, s) => n + s.terms.length, 0);

export default function GlossairePage() {
  const definedTermsJsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: "Glossaire immobilier et relocation",
    description:
      "Termes clés pour acheter, louer, investir, assurer, déménager, scolariser ses enfants, se faire soigner, se déplacer ou chercher du travail en France : DPE, LMNP, ZFE, taxe foncière, fibre FTTH, encadrement des loyers, carte scolaire, IPS, garantie cat-nat, médecin traitant, ALD, zonage ZIP, Crit'Air, forfait mobilités durables, FPS, zone d'emploi, ARE, clause de mobilité, zone FRR, GIR, APA, ASH, domicile de secours, permis de détention d'un chien, I-CAD et plus.",
    hasDefinedTerm: SECTIONS.flatMap((s) =>
      s.terms.map((t) => ({
        "@type": "DefinedTerm",
        name: t.term,
        description: t.def,
        inDefinedTermSet: "MaVilleIdéale Glossaire",
      }))
    ),
  };

  return (
    <main id="main-content" className="min-h-screen">
      <Navbar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(definedTermsJsonLd) }}
      />

      <GlossaryView
        sections={SECTIONS}
        breadcrumb={
          <Breadcrumbs
            items={[
              { label: "Accueil", href: "/" },
              { label: "Outils", href: "/outils" },
              { label: "Glossaire" },
            ]}
          />
        }
        title={
          <>
            Glossaire{" "}
            <span className="font-display gradient-text italic pr-1">immobilier &amp; relocation</span>
          </>
        }
        intro={
          <>
            {TERM_COUNT}{" "}termes clés pour comprendre l&apos;immobilier, la location, l&apos;investissement
            locatif, l&apos;assurance du logement, le déménagement, la scolarisation des enfants,
            l&apos;accès aux soins, les transports, le marché du travail, les factures d&apos;eau et
            de déchets et la dépendance du grand âge, les études supérieures, le logement étudiant, l&apos;électricité et le gaz, le vote et le courrier à l&apos;arrivée en France, les animaux de compagnie en 2027. Pas de jargon inutile, juste les définitions qu&apos;il faut
            connaître avant de signer.
          </>
        }
      />

      <StaticPageCrossLink exclude="/glossaire" />
      <Footer />
    </main>
  );
}
