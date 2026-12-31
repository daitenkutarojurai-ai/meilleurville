import { Metadata } from "next";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AmbientBackground } from "@/components/AmbientBackground";
import { Card } from "@/components/ui/Card";
import { Download, Newspaper, MapPin, BarChart3, Mail, Shield } from "lucide-react";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { CITIES_SEED } from "@/data/cities-seed";
import { CITIES_COUNT, GUIDES_COUNT, RANKINGS_COUNT, DEPARTMENTS_COUNT } from "@/lib/site-stats";
import { pathAlternates } from "@/lib/i18n";
import { clampMeta } from "@/lib/brand";
import { byScore, palmaresDepartements, rankIn } from "@/lib/palmares-departements";
import { fr1, joinFr } from "@/lib/serp-lead";
import { EQUALITY_PATH, isEqualityReleased } from "@/lib/fr-index-policy";
import { equalityPress } from "@/lib/gender-equality-press";

export const metadata: Metadata = {
  title: "Espace presse · Données et classements des villes françaises",
  description:
    clampMeta("Journalistes, collectivités : accédez au classement complet des villes françaises, aux données par ville et à la méthodologie. Données libres de reprise avec attribution."),
  alternates: pathAlternates("/presse", "/press"),
};

const presseBreadcrumb = breadcrumbJsonLd([
  { name: "Accueil", path: "/" },
  { name: "Presse", path: "/presse" },
]);

// Tout le palier de la 10e place sort : couper entre deux villes à égalité en écarterait une au hasard.
const TOP_CITIES = [...CITIES_SEED].sort(byScore).filter((c) => rankIn(c, CITIES_SEED) <= 10);

const PALMARES = palmaresDepartements();
const LEADERS = PALMARES.flatMap((d) => d.leaders.map((c) => ({ ...c, dept: d.dept })));
const LEADERS_SMALL = LEADERS.filter((c) => c.population < 20_000).length;
const DEPTS_BIG_CITY = PALMARES.filter((d) => d.leaders.some((c) => c.population >= 100_000)).length;
const DEPTS_SHARED = PALMARES.filter((d) => d.leaders.length > 1).length;
const LEADERS_WEAK_TRANSPORT = LEADERS.filter((c) => c.worst.labels.includes("transports")).length;
const BEST_LEADERS = [...LEADERS].sort((a, b) => b.score - a.score).filter((c) => c.score >= 7.8);

// Communiqué du classement égalité : affiché à partir de la sortie du classement, pas avant.
const EQUALITY_PRESS = isEqualityReleased() ? equalityPress() : null;

const ANGLES = [
  {
    icon: MapPin,
    title: "L'angle local : votre ville, votre département",
    desc: "Chaque ville a une fiche complète : score global, 8 critères, quartiers, climat, sécurité, tension locative. Le rang d'une ville dans son département ou sa région fait un marronnier local documenté — et vérifiable, chaque chiffre est sourcé.",
  },
  {
    icon: BarChart3,
    title: "L'angle data : des palmarès thématiques",
    desc: `${RANKINGS_COUNT} classements nationaux (familles, télétravail, sécurité, coût de la vie, climat 2040…) recombinables par région ou taille de ville. Le CSV complet est téléchargeable ci-dessous, prêt pour vos infographies.`,
  },
  {
    icon: Newspaper,
    title: "L'angle société : exode urbain, où vont les Français ?",
    desc: "Nos outils (City Match, projections climat 2040, flux de départ ville par ville) racontent les arbitrages résidentiels des Français : qui quitte Paris, pour aller où, et pourquoi. Un terrain d'enquête chiffré, pas un sondage.",
  },
];

export default function PressePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(presseBreadcrumb)}
      />
      <AmbientBackground />
      <Navbar />
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3">
          Espace presse & collectivités
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] mb-4">
          Les données de MaVilleIdéale, libres de reprise
        </h1>
        <p className="text-[var(--text-secondary)] leading-relaxed mb-10">
          MaVilleIdéale compare {CITIES_COUNT} villes françaises sur 8 critères
          (sécurité, coût de la vie, transports, écoles…), à partir de données
          publiques : Insee, SSMSI, Arcep, observatoires des loyers. {GUIDES_COUNT}{" "}
          guides éditoriaux complètent les fiches. Aucune ville ne paie pour son
          classement — <Link href="/methode" className="text-[var(--accent)] underline underline-offset-2">la méthodologie est publique</Link>.
          Journalistes et collectivités peuvent reprendre chiffres, classements et
          captures avec attribution (« Source : mavilleideale.fr »).
        </p>

        <div className="grid sm:grid-cols-4 gap-3 mb-12">
          {[
            [CITIES_COUNT, "villes notées"],
            [RANKINGS_COUNT, "classements"],
            [DEPARTMENTS_COUNT, "départements"],
            [GUIDES_COUNT, "guides"],
          ].map(([n, label]) => (
            <Card key={label as string} className="p-4 text-center">
              <div className="text-2xl font-extrabold text-[var(--accent)]">{n}</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">{label}</div>
            </Card>
          ))}
        </div>

        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">
          Trois angles qui fonctionnent
        </h2>
        <div className="space-y-4 mb-12">
          {ANGLES.map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="p-5 flex gap-4">
              <Icon className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">{title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
              </div>
            </Card>
          ))}
        </div>

        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">
          Le haut du classement national 2027 : {TOP_CITIES.length} villes, ex æquo compris
        </h2>
        <Card className="p-5 mb-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                <th className="pb-2 pr-3">#</th>
                <th className="pb-2 pr-3">Ville</th>
                <th className="pb-2 pr-3">Département</th>
                <th className="pb-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody>
              {TOP_CITIES.map((c) => (
                <tr key={c.slug} className="border-t border-[var(--border)]">
                  <td className="py-2 pr-3 font-bold text-[var(--text-tertiary)]">{rankIn(c, CITIES_SEED)}</td>
                  <td className="py-2 pr-3 font-semibold">
                    <Link href={`/villes/${c.slug}`} className="text-[var(--accent)] hover:underline">
                      {c.name}
                    </Link>
                  </td>
                  <td className="py-2 pr-3 text-[var(--text-secondary)]">{c.department}</td>
                  <td className="py-2 text-right font-bold">{fr1(c.scores.global)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <a
          href="/presse/classement-mavilleideale-2027.csv"
          download
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] text-white font-semibold px-5 py-3 text-sm hover:opacity-90 transition-opacity mb-12"
        >
          <Download className="h-4 w-4" />
          Télécharger le classement complet ({CITIES_COUNT} villes, CSV)
        </a>

        {EQUALITY_PRESS && (
          <>
            <h2 id="egalite-femmes-hommes" className="scroll-mt-24 text-xl font-bold text-[var(--text-primary)] mb-4">
              Communiqué : égalité femmes-hommes, le classement des villes
            </h2>
            <Card className="p-5 mb-6 text-sm text-[var(--text-secondary)] leading-relaxed space-y-3">
              <p className="font-bold text-[var(--text-primary)]">{EQUALITY_PRESS.headline}</p>
              <ul className="list-disc pl-5 space-y-1">
                {EQUALITY_PRESS.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <p>Méthode : {EQUALITY_PRESS.method}</p>
              <p>Ce que le classement ne mesure pas : {EQUALITY_PRESS.limits}</p>
              <p className="flex flex-wrap gap-3">
                <a href="/presse/egalite-femmes-hommes-2027-mavilleideale.csv" download className="text-[var(--accent)] underline underline-offset-2">
                  Les huit chiffres par ville (CSV)
                </a>
                <Link href={EQUALITY_PATH} className="text-[var(--accent)] underline underline-offset-2">
                  Le classement et sa méthode
                </Link>
              </p>
            </Card>
          </>
        )}

        <h2 id="palmares-2027" className="scroll-mt-24 text-xl font-bold text-[var(--text-primary)] mb-4">
          Communiqué : palmarès 2027, la ville en tête de chaque département
        </h2>
        <Card className="p-5 mb-6 text-sm text-[var(--text-secondary)] leading-relaxed space-y-3">
          <p className="font-bold text-[var(--text-primary)]">
            Les petites villes devant : une ville de plus de 100 000 habitants n&apos;arrive en tête que {DEPTS_BIG_CITY} fois sur {PALMARES.length}
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Sur {LEADERS.length} villes en tête de leur département, {LEADERS_SMALL} ont moins de 20 000 habitants. La première place est partagée dans {DEPTS_SHARED} départements.</li>
            <li>Les mieux notées : {joinFr(BEST_LEADERS.map((c) => `${c.name} (${c.dept}, ${fr1(c.score)}/10)`))}.</li>
            <li>Le revers : pour {LEADERS_WEAK_TRANSPORT} de ces {LEADERS.length} villes, la note la plus basse est celle des transports.</li>
            <li>Le palmarès compte {PALMARES.length} lignes : les {PALMARES.length - 1} départements, et la métropole de Lyon, comptée à part du Rhône.</li>
          </ul>
          <p>
            Méthode : note globale sur 10 à partir de huit critères, établie à partir de données publiques et d&apos;une calibration éditoriale. Le palmarès compare les{" "}
            {CITIES_COUNT} villes que nous suivons, souvent trois ou quatre par département : il ne dit rien des communes non suivies. À note égale, la place est partagée.
          </p>
          <p className="flex flex-wrap gap-3">
            <a href="/presse/palmares-2027-par-departement-mavilleideale.csv" download className="text-[var(--accent)] underline underline-offset-2">
              Palmarès par département (CSV)
            </a>
            <Link href="/departements#palmares-2027" className="text-[var(--accent)] underline underline-offset-2">
              Le tableau en ligne
            </Link>
          </p>
        </Card>

        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">
          Communiqué : loyers, les villes les moins chères de France
        </h2>
        <Card className="p-5 mb-6 text-sm text-[var(--text-secondary)] leading-relaxed space-y-3">
          <p className="font-bold text-[var(--text-primary)]">
            Un T2 à 390 € à Mauriac, 1 800 € à Paris : l&apos;écart des loyers entre les villes françaises atteint 4,6 fois
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Sur {CITIES_COUNT} villes suivies, le loyer médian d&apos;un T2 est de 710 € par mois ; 62 villes sont à 500 € ou moins, 91 à 1 000 € ou plus.</li>
            <li>Les T2 les moins chers : Mauriac (Cantal) et La Souterraine (Creuse) à 390 €, Bellac (Haute-Vienne) à 400 €, Commercy (Meuse) et Le Blanc (Indre) à 420 €.</li>
            <li>Parmi les villes de plus de 50 000 habitants, Calais et Saint-Quentin sont les moins chères (480 €), devant Laval (490 €).</li>
          </ul>
          <p>
            Méthode : nos repères de loyer T1, T2 et T3 sont des estimations éditoriales, calées sur les observatoires locaux des loyers. Ce ne sont pas des
            médianes de transactions ni des annonces. Un loyer bas ne dit rien de la qualité de vie : chaque ville garde sa note globale et ses huit critères.
          </p>
          <p className="flex flex-wrap gap-3">
            <a href="/presse/loyers-villes-mavilleideale-2026.csv" download className="text-[var(--accent)] underline underline-offset-2">
              Loyers par ville (CSV)
            </a>
            <a href="/presse/loyers-par-departement-mavilleideale-2026.csv" download className="text-[var(--accent)] underline underline-offset-2">
              Synthèse par département (CSV)
            </a>
            <Link href="/guides/villes-france-moins-cheres-2026-top-10" className="text-[var(--accent)] underline underline-offset-2">
              Le classement détaillé
            </Link>
          </p>
        </Card>

        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">
          Communiqué : chaleur 2040, jusqu&apos;à 70 jours à plus de 30 °C dans le Sud-Est
        </h2>
        <Card className="p-5 mb-6 text-sm text-[var(--text-secondary)] leading-relaxed space-y-3">
          <p className="font-bold text-[var(--text-primary)]">
            À Lyon, 14 jours à plus de 30 °C aujourd&apos;hui, 46 attendus vers 2040 : l&apos;écart entre villes se creuse
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Sur 573 villes de métropole suivies, 255 dépasseraient 30 jours à plus de 30 °C par an vers 2040, et 79 dépasseraient 50 jours. Le nombre médian est de 29.</li>
            <li>35 villes, toutes du pourtour méditerranéen (Marseille, Nîmes, Montpellier, Perpignan, Avignon, Agde, Narbonne…), arrivent au maximum de notre estimation : 70 jours et 75 nuits tropicales par an.</li>
            <li>Paris passerait de 4 à 29 jours, Toulouse de 14 à 42, Bordeaux de 14 à 32. À l&apos;autre bout, Brest ne dépasserait pas 12 jours et Rennes 14.</li>
          </ul>
          <p>
            Méthode : nous ajoutons à la température moyenne de juillet de chaque ville un écart de zone (15 zones) tiré des projections Météo-France ARPEGE, puis
            nous en déduisons un nombre de jours à plus de 30 °C et de nuits à plus de 20 °C. C&apos;est une estimation indicative, pas une prévision locale : l&apos;incertitude
            régionale est d&apos;environ 0,5 °C, et les villes d&apos;une même zone partagent le même écart, d&apos;où les ex æquo.
          </p>
          <p>
            Citation possible : « Ce n&apos;est pas une prévision à la rue près, mais l&apos;ordre de grandeur est assez net pour peser dans un projet d&apos;installation à vingt ans. »
          </p>
          <p className="flex flex-wrap gap-3">
            <a href="/presse/chaleur-2040-villes-mavilleideale.csv" download className="text-[var(--accent)] underline underline-offset-2">
              Chaleur 2040 par ville (CSV)
            </a>
            <a href="/presse/chaleur-2040-par-departement-mavilleideale.csv" download className="text-[var(--accent)] underline underline-offset-2">
              Synthèse par département (CSV)
            </a>
            <Link href="/climat-2040-timelapse" className="text-[var(--accent)] underline underline-offset-2">
              Le climat 2040 ville par ville
            </Link>
          </p>
        </Card>

        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">
          Conditions de reprise
        </h2>
        <Card className="p-5 mb-12 flex gap-4">
          <Shield className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="text-sm text-[var(--text-secondary)] leading-relaxed space-y-2">
            <p>
              Chiffres, classements et captures d&apos;écran sont librement réutilisables
              dans un cadre journalistique ou institutionnel, avec la mention
              « Source : mavilleideale.fr » (lien apprécié en ligne).
            </p>
            <p>
              Les scores agrègent des données publiques et une calibration
              éditoriale documentée : ils reflètent une méthodologie, pas une
              vérité absolue — <Link href="/methode" className="text-[var(--accent)] underline underline-offset-2">ses limites sont décrites ici</Link>.
            </p>
          </div>
        </Card>

        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Contact</h2>
        <Card className="p-5 flex gap-4">
          <Mail className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="text-sm text-[var(--text-secondary)] leading-relaxed">
            <p>
              Demandes presse (données sur mesure, interview, précisions
              méthodologiques) : réponse sous 24 h via{" "}
              <Link href="/contact" className="text-[var(--accent)] underline underline-offset-2">
                le formulaire de contact
              </Link>
              . Nous pouvons extraire un classement personnalisé (votre
              département, votre région, un critère précis) pour votre rédaction.
            </p>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
