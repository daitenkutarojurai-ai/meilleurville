import { Metadata } from "next";
import Link from "@/components/AppLink";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/Badge";
import { CITIES_SEED } from "@/data/cities-seed";
import { RANKING_META } from "@/lib/rankings-meta";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";
import { pathAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Découvrez la mission de MaVilleIdéale : aider chaque Français à trouver la ville faite pour lui, avec des données réelles et des avis honnêtes.",
  alternates: pathAlternates("/about", "/about"),
};

const aboutBreadcrumb = breadcrumbJsonLd([
  { name: "Accueil", path: "/" },
  { name: "À propos", path: "/about" },
]);

const TEAM = [
  {
    name: "Les données",
    role: "Collecte & modélisation des scores",
    description: "Nous agrégeons des données ouvertes (Insee, data.gouv.fr, OpenStreetMap) pour calculer des notes que chacun peut vérifier. La formule et les sources sont publiques.",
    emoji: "📊",
  },
  {
    name: "Le produit",
    role: "Expérience utilisateur",
    description: "Chaque fonctionnalité est conçue pour répondre à une vraie question de quelqu'un qui doit décider où vivre. Rien de superflu, tout de fonctionnel.",
    emoji: "🎯",
  },
  {
    name: "Les lecteurs",
    role: "Avis & contributions",
    description: "Les fiches et les articles sont ouverts aux commentaires, et un formulaire permet de signaler une erreur. Quand un chiffre est faux, nous le corrigeons et nous le disons.",
    emoji: "🤝",
  },
];

const VALUES = [
  {
    emoji: "🔍",
    title: "Honnêteté radicale",
    body: "Nous montrons les Red Flags. Nous ne masquons pas les mauvais scores. Nous ne vendons pas de mises en avant payantes. Une ville qui paye ne monte pas dans nos classements.",
  },
  {
    emoji: "📐",
    title: "Transparence méthodologique",
    body: "Chaque score est explicable. Les formules sont publiques. Vous pouvez reproduire nos calculs avec les données sources que nous citons. Rien de magique, tout de documenté.",
  },
  {
    emoji: "🌍",
    title: "Données réelles, pas de marketing",
    body: "Nous n'acceptons pas de contenu sponsorisé déguisé. Les scores viennent de données publiques, pas de dossiers de presse des offices de tourisme.",
  },
  {
    emoji: "👥",
    title: "Les habitants d'abord",
    body: "Les habitants connaissent leur ville mieux que n'importe quelle base de données. Leur expérience vécue est au cœur du produit — nous la structurons, nous ne la remplaçons pas.",
  },
];

export default function AboutPage() {
  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(aboutBreadcrumb)} />
      <Navbar />

      {/* Hero */}
      <section className="bg-[var(--bg-surface)] border-b border-[var(--border)] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <Badge variant="accent" className="mb-4">Notre mission</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4">
            Vous aider à trouver<br />la ville faite pour vous
          </h1>
          <p className="text-[var(--text-secondary)] text-lg leading-relaxed">
            Changer de ville est une des décisions les plus importantes de votre vie. Elle mérite
            mieux qu&apos;un guide touristique ou un classement basé sur des critères abstraits.
            MaVilleIdéale est le Glassdoor des villes : des données réelles, des avis honnêtes,
            aucune langue de bois.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 space-y-20">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { value: `${CITIES_SEED.length}`, label: "Villes profilées" },
            { value: "8", label: "Axes de notation" },
            { value: `${Object.keys(RANKING_META).length}`, label: "Classements thématiques" },
            { value: "100%", label: "Données ouvertes" },
          ].map(({ value, label }) => (
            <div key={label} className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 text-center">
              <div className="text-2xl font-black text-[var(--accent)] font-mono-data">{value}</div>
              <div className="text-xs text-[var(--text-tertiary)] mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Origin story */}
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Pourquoi MaVilleIdéale existe</h2>
          <div className="space-y-4 text-[var(--text-secondary)] leading-relaxed">
            <p>
              Tout a commencé avec une question simple : <em className="text-[var(--text-primary)]">&quot;Où vivre en France pour être heureux ?&quot;</em>{" "}
              Les réponses disponibles étaient soit des classements trop génériques (coût moyen de l&apos;immobilier, soleil),
              soit des forums où des inconnus vous donnent leur opinion sans aucune donnée.
            </p>
            <p>
              Ce qu&apos;il manquait : une plateforme qui agrège des données objectives ET du vécu humain,
              avec une transparence totale sur la méthode. Quelque chose entre Glassdoor (avis structurés et vérifiés)
              et Tripadvisor (dense, orienté usages), appliqué aux villes où vous envisagez de vivre.
            </p>
            <p>
              MaVilleIdéale ne vend pas de publicité pour les villes. Ne reçoit pas d&apos;argent des offices de tourisme.
              Ne classe pas les villes selon leur budget marketing. La seule chose qui monte un score, c&apos;est la réalité.
            </p>
          </div>
        </div>

        {/* Values */}
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Nos valeurs</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
                <div className="text-2xl mb-3">{v.emoji}</div>
                <div className="font-semibold text-[var(--text-primary)] mb-2">{v.title}</div>
                <div className="text-sm text-[var(--text-secondary)] leading-relaxed">{v.body}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Comment on travaille</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {TEAM.map((t) => (
              <div key={t.name} className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5">
                <div className="text-3xl mb-3">{t.emoji}</div>
                <div className="font-semibold text-[var(--text-primary)] mb-0.5">{t.name}</div>
                <div className="text-xs text-[var(--accent)] mb-2">{t.role}</div>
                <div className="text-sm text-[var(--text-secondary)] leading-relaxed">{t.description}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Rédaction : qui écrit, avec quelle aide. La page d'article y renvoie (#redaction). */}
        <div id="redaction" className="scroll-mt-24">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Qui écrit, et comment</h2>
          <div className="space-y-4 text-[var(--text-secondary)] leading-relaxed">
            <p>
              MaVilleIdéale est un site indépendant. Son éditeur et son directeur de la publication sont nommés dans
              les{" "}
              <Link href="/mentions-legales" className="font-semibold text-[var(--accent)] hover:underline">
                mentions légales
              </Link>
              . Aucune ville, aucune agence et aucun annonceur ne relit nos textes avant publication.
            </p>
            <p>
              Les articles de la rubrique{" "}
              <Link href="/actualites" className="font-semibold text-[var(--accent)] hover:underline">
                Actualités
              </Link>{" "}
              partent des données du site. Leurs chiffres ne sont pas écrits à la main : ils sont calculés depuis nos
              fichiers de données, eux-mêmes tirés de sources publiques citées sous chaque article, avec la méthode de
              calcul.
            </p>
            <p>
              Une IA (Claude, d&apos;Anthropic) aide à rédiger les textes et à faire les calculs. C&apos;est signalé sous
              chaque article concerné. Elle ne décide ni des notes ni des classements, qui suivent une{" "}
              <Link href="/methode" className="font-semibold text-[var(--accent)] hover:underline">
                méthode publique
              </Link>
              .
            </p>
            <p>
              Nous ne reprenons pas les articles de la presse, nous ne commentons pas les personnes, et nous ne faisons
              pas de pronostic électoral. Une erreur ?{" "}
              <Link href="/contact?topic=erreur" className="font-semibold text-[var(--accent)] hover:underline">
                Écrivez-nous
              </Link>{" "}
              : nous vérifions, nous corrigeons, et la date de mise à jour est indiquée sur l&apos;article.
            </p>
          </div>
        </div>

        {/* Methodology link */}
        <div className="rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/5 p-8">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">
            Comment on calcule les scores ?
          </h2>
          <p className="text-[var(--text-secondary)] mb-5 leading-relaxed">
            Notre méthodologie est entièrement publique. Formules, sources, pondérations, limites connues :
            tout est documenté et auditable par n&apos;importe qui.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/methode"
              className="rounded-xl bg-[var(--accent)] text-white font-semibold px-5 py-2.5 text-sm hover:opacity-90 transition-opacity"
            >
              Lire la méthodologie →
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-[var(--border)] text-[var(--text-secondary)] font-medium px-5 py-2.5 text-sm hover:text-[var(--text-primary)] transition-colors"
            >
              Nous contacter
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
