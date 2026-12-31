# Kit presse — Palmarès 2027 : la ville en tête de chaque département (prêt le 2026-12-23)

À envoyer par le propriétaire **entre le 11 et le 20 janvier 2027**, quand la presse locale parle des palmarès de villes.
Aucune adresse personnelle ici : chercher le contact « rédaction web », « service société » ou « locale de [ville] » sur le site de chaque média.

- En ligne : `/presse#palmares-2027` (communiqué) et `/departements#palmares-2027` (tableau de 102 lignes : les 101 départements et la métropole de Lyon).
- Données : `/presse/palmares-2027-par-departement-mavilleideale.csv` et `/presse/classement-mavilleideale-2027.csv` (593 villes, rang en France et dans le département).
- Angle local : `2027-palmares-paragraphes-par-departement.md`, un paragraphe à coller par département.
- Régénération : `npx tsx scripts/export-presse-palmares.ts`. **À relancer le jour de l'envoi**, au cas où des notes auraient bougé.

## Communiqué (version courte)

**Les petites villes devant : une ville de plus de 100 000 habitants n'arrive en tête que 7 fois sur 102**

- Sur 112 villes en tête de leur département, 72 ont moins de 20 000 habitants. La première place est partagée dans 9 départements.
- Les mieux notées : Obernai (Bas-Rhin, 8,4/10), Amboise (Indre-et-Loire, 7,9), Fontainebleau (Seine-et-Marne, 7,9) et Autun (Saône-et-Loire, 7,8).
- Le revers : pour 68 de ces 112 villes, la note la plus basse est celle des transports.
- Le palmarès compte 102 lignes : les 101 départements, et la métropole de Lyon, comptée à part du Rhône.

Méthode : note globale sur 10 à partir de huit critères (qualité de vie, sécurité, coût de la vie, transports, nature, culture, écoles, télétravail), établie à partir de données publiques et d'une calibration éditoriale décrite sur `/methode`. Aucune ville ne paie pour son classement.

**Limite à toujours écrire** : le palmarès compare les 593 villes suivies par le site, souvent trois ou quatre par département. Dire « en tête des villes suivies », jamais « meilleure commune du département ». Paris, Rhône et Mayotte n'ont qu'une ville suivie : ne pas les proposer.

Citation possible : « Les petites villes en tête se distinguent surtout par la sécurité et le coût de la vie. Elles perdent sur les transports : c'est la question à se poser avant de déménager. »

## Message d'envoi

Objet : [Département] : [ville] en tête du palmarès 2027 des villes où vivre

> Bonjour,
>
> MaVilleIdéale compare 593 villes françaises sur huit critères. Voici le résultat 2027 pour votre département :
>
> [coller le paragraphe du département]
>
> Le tableau (les 101 départements et la métropole de Lyon) est libre de reprise avec mention de la source : https://www.mavilleideale.fr/presse
>
> Je peux vous envoyer le détail des notes de chaque ville du département, ou un classement sur un seul critère (loyers, sécurité, écoles).
>
> Bonne journée,

Un seul message par rédaction, une seule relance une semaine plus tard. Noter les envois dans `docs/outreach-log.md`.

## Par où commencer

1. **Départements où une petite ville arrive en tête avec 7,5 ou plus** : Bas-Rhin (Obernai), Indre-et-Loire (Amboise), Seine-et-Marne (Fontainebleau), Saône-et-Loire (Autun), Ain (Gex), Côte-d'Or (Beaune), Haute-Loire (Le Puy-en-Velay), Oise (Senlis), Aveyron (Villefranche-de-Rouergue), Doubs (Pontarlier). La commune a envie de partager.
2. **Départements à première place partagée** : Ille-et-Vilaine (Dinard, Rennes et Vitré), Allier (Moulins et Vichy), Drôme (Montélimar et Valence), Creuse, Gers, Hautes-Pyrénées, Indre, Lot-et-Garonne. Une égalité fait un bon titre.
3. **Mairies et offices de tourisme des villes en tête** : proposer de reprendre le résultat sur leur site, avec un lien vers la fiche.
4. **Médias immobilier** (rubriques « villes ») : ils publient des déclinaisons par département toute l'année.
5. Radios locales : format « chiffre du jour ».

## Trois posts courts

1. « Quelle ville arrive en tête de votre département en 2027 ? 101 départements et la métropole de Lyon, un tableau → mavilleideale.fr/departements »
2. « Une grande ville n'arrive première que 7 fois sur 102 (101 départements et la métropole de Lyon). Le point faible des petites : les transports → mavilleideale.fr/presse »
3. « Dinard, Rennes et Vitré à égalité en Ille-et-Vilaine : 7,4/10. Et chez vous ? → mavilleideale.fr/departements »
