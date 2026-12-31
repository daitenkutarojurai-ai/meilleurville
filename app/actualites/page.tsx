import type { Metadata } from "next";
import { socialMeta } from "@/lib/social-meta";
import Link from "@/components/AppLink";
import { Newspaper } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { PoliticalNewsFeed } from "@/components/PoliticalNewsFeed";
import { ReportCTA } from "@/components/ReportCTA";
import { ExternalAnchor } from "@/components/ExternalAnchor";
import { AgendaFeed, AgendaSourceLine } from "@/components/AgendaFeed";
import { ArticleCard } from "@/components/ArticleCard";
import { publishedArticles } from "@/lib/articles";
import { CITIES_SEED } from "@/data/cities-seed";
import { citiesWithAgenda, nationalAgenda } from "@/lib/city-agenda-feed";
import { todayParis } from "@/lib/city-events";
import { NEWS_REFRESHED_AT, cityNews, newsDateLabel } from "@/lib/city-news";

export const dynamic = "force-static";

// F71 : « actualités lyon » recevait 463 impressions sans page en face. Ce hub
// réunit ce que le site sait dater et sourcer, ville par ville. Aucun JSON-LD
// `NewsArticle` ici : pour l'agenda, le fil politique et les arrêtés, nous ne
// sommes pas l'éditeur de ces faits, nous renvoyons à celui qui les publie. Nos
// propres articles (études et débats, `lib/articles/`) ont chacun leur page
// `/actualites/<slug>`, et c'est elle qui porte le `NewsArticle`. Ne pas écrire ici que « rien ne vient de la presse » :
// c'est vrai des sorties et des arrêtés, pas du fil politique, dont plusieurs
// entrées résument un média cité (`data/political-news.ts`).
export const metadata: Metadata = {
  title: "Actualités des villes : études, débats, agenda",
  description:
    "Nos études et nos débats chiffrés sur les villes, les sorties de la semaine, l'actualité politique et les arrêtés de catastrophe naturelle. Tout est daté et sourcé.",
  alternates: { canonical: "/actualites", types: { "application/rss+xml": "/actualites/feed.xml" } },
  ...socialMeta({
    title: "Actualités des villes : études, débats, agenda",
    description: "Études et débats chiffrés, sorties de la semaine, faits politiques et arrêtés, datés et sourcés.",
    path: "/actualites",
    imageFile: true,
  }),
};

const plusDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const dayMonth = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

interface CatnatOrder {
  key: string;
  date: string;
  risk: string;
  url: string;
  cities: Array<{ slug: string; name: string }>;
}

/** Un arrêté couvre des dizaines de communes : une ligne par arrêté et par
 *  risque, avec les villes du site qu'il reconnaît, pas une ligne par ville. */
function latestCatnatOrders(limit: number): CatnatOrder[] {
  const orders = new Map<string, CatnatOrder>();
  for (const c of CITIES_SEED) {
    for (const n of cityNews(c.slug, { limit: 99 })) {
      if (n.kind !== "catnat") continue;
      const risk = /^Arrêté de catastrophe naturelle — (.+?)(?: \(|$)/.exec(n.title)?.[1];
      if (!risk) continue;
      const key = `${n.sourceUrl}|${risk}`;
      const order = orders.get(key) ?? { key, date: n.date, risk, url: n.sourceUrl, cities: [] };
      if (!order.cities.some((x) => x.slug === c.slug)) order.cities.push({ slug: c.slug, name: c.name });
      orders.set(key, order);
    }
  }
  return [...orders.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || b.cities.length - a.cities.length)
    .slice(0, limit)
    .map((o) => ({ ...o, cities: o.cities.sort((a, b) => a.name.localeCompare(b.name, "fr")) }));
}

const H2 = "text-2xl font-bold tracking-tight gradient-text";
const CARD = "rounded-2xl bg-white p-5 shadow-[0_10px_28px_-18px_rgba(79,70,229,0.55)]";
const LINK = "font-semibold text-[var(--accent)] hover:underline";

export default function ActualitesPage() {
  const now = new Date();
  const today = todayParis(now);
  const weekEnd = plusDays(today, 6);
  const later = plusDays(today, 45);
  const week = nationalAgenda({ from: today, to: weekEnd, limit: 12, ongoing: true });
  const next = nationalAgenda({ from: plusDays(today, 7), to: later, limit: 16, skip: week });
  const orders = latestCatnatOrders(6);
  const cities = citiesWithAgenda(now);
  const articles = publishedArticles(now.getTime());

  return (
    <main id="main-content" className="min-h-screen">
      <Navbar />

      <section className="relative overflow-hidden bg-aurora py-10 sm:py-14">
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          {/* Porte aussi le `BreadcrumbList` : pas de second script ici. */}
          <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Actualités des villes" }]} />
          <div className="mt-6 flex items-center gap-3">
            <div className="grad-head-0 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-[0_10px_24px_-10px_rgba(79,70,229,0.7)]">
              <Newspaper className="h-7 w-7" aria-hidden />
            </div>
            <h1 className="text-3xl font-bold tracking-tight gradient-text sm:text-4xl">Actualités des villes</h1>
          </div>
          <p className="mt-4 max-w-2xl text-[var(--text-secondary)] sm:text-lg">
            Nos études et nos débats chiffrés, les sorties à venir, les faits politiques et les arrêtés de
            catastrophe naturelle, ville par ville. Chaque ligne est datée et renvoie à sa source.
          </p>
          <nav aria-label="Sur cette page" className="mt-5 flex flex-wrap gap-2 text-sm">
            {[
              ...(articles.length > 0 ? [["#a-la-une", "Études et débats"]] : []),
              ["#semaine", "Cette semaine"],
              ["#a-suivre", "Les semaines suivantes"],
              ["#actu-politique", "Politique"],
              ["#catastrophes-naturelles", "Catastrophes naturelles"],
              ["#villes", "Votre ville"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-9 items-center rounded-full bg-white px-3 py-1.5 font-semibold text-[#4338CA] shadow-[0_6px_16px_-12px_rgba(79,70,229,0.8)] hover:bg-[var(--band-indigo)]"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {articles.length > 0 && (
        <section className="band band-pink py-10">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 id="a-la-une" className={`${H2} scroll-mt-24`}>À la une : études et débats</h2>
            <p className="mb-5 mt-1 text-sm text-[var(--text-secondary)]">
              Un chiffre, une méthode publique, et une question pour vous. Les commentaires sont ouverts sous chaque article.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {articles.slice(0, 9).map((a, i) => (
                <div key={a.slug} className={i === 0 ? "sm:col-span-2 lg:col-span-2" : ""}>
                  <ArticleCard article={a} lead={i === 0} />
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-[var(--text-secondary)]">
              <a href="/actualites/feed.xml" className={LINK}>
                Suivre par RSS
              </a>
            </p>
          </div>
        </section>
      )}

      {week.length > 0 && (
        <section className="band band-sky py-10">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 id="semaine" className={`${H2} scroll-mt-24`}>Cette semaine</h2>
            <p className="mb-5 mt-1 text-sm text-[var(--text-secondary)]">
              Du {dayMonth(today)} au {dayMonth(weekEnd)}, une sélection dans les villes du site.
            </p>
            <AgendaFeed events={week} now={now} />
            <AgendaSourceLine className="mt-4" />
          </div>
        </section>
      )}

      {next.length > 0 && (
        <section className="band band-pink py-10">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 id="a-suivre" className={`${H2} scroll-mt-24`}>Les semaines suivantes</h2>
            <p className="mb-5 mt-1 text-sm text-[var(--text-secondary)]">
              Jusqu&apos;au {dayMonth(later)}. Une tournée n&apos;apparaît qu&apos;une fois : les autres dates sont sur
              l&apos;agenda de chaque ville.
            </p>
            <AgendaFeed events={next} now={now} />
            <AgendaSourceLine className="mt-4" />
          </div>
        </section>
      )}

      <section className="band band-white py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <PoliticalNewsFeed limit={5} title="L'actualité politique" />
          <p className="mt-4 text-sm">
            <Link href="/presidentielle-2027" className={LINK}>
              Présidentielle 2027 : sondages, dates et projection dans votre ville
            </Link>
          </p>
        </div>
      </section>

      {orders.length > 0 && (
        <section className="band band-aqua py-10">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 id="catastrophes-naturelles" className={`${H2} scroll-mt-24`}>Catastrophes naturelles : les derniers arrêtés</h2>
            <p className="mb-5 mt-1 text-sm text-[var(--text-secondary)]">
              Un arrêté reconnaît l&apos;état de catastrophe naturelle dans une liste de communes. Nous n&apos;affichons
              que celles qui ont une fiche sur le site.
            </p>
            <ol className="space-y-3">
              {orders.map((o) => (
                <li key={o.key} className={CARD}>
                  <p className="text-sm font-semibold text-[var(--accent)]">
                    <time dateTime={o.date}>{newsDateLabel(o.date, "fr")}</time>
                  </p>
                  <h3 className="mt-0.5 font-semibold text-[var(--text-primary)] first-letter:uppercase">{o.risk}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {o.cities.map((c, i) => (
                      <span key={c.slug}>
                        {i > 0 && ", "}
                        <Link href={`/villes/${c.slug}`} className="hover:text-[var(--accent)] hover:underline">{c.name}</Link>
                      </span>
                    ))}
                  </p>
                  <p className="mt-2 text-xs text-[var(--text-tertiary)]">
                    Source :{" "}
                    <ExternalAnchor href={o.url} target="_blank" rel="nofollow noopener" className="underline">
                      Géorisques (GASPAR)
                    </ExternalAnchor>
                    , Licence Ouverte
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-[var(--text-tertiary)]">
              {NEWS_REFRESHED_AT && <>Relevé du {newsDateLabel(NEWS_REFRESHED_AT, "fr")}. </>}
              <Link href="/risques" className="underline hover:text-[var(--accent)]">Les risques de toutes les villes</Link>
            </p>
          </div>
        </section>
      )}

      {cities.length > 0 && (
        <section className="band band-indigo py-10">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 id="villes" className={`${H2} scroll-mt-24`}>L&apos;agenda de votre ville</h2>
            <p className="mb-5 mt-1 text-sm text-[var(--text-secondary)]">
              {cities.length} villes ont au moins cinq événements à venir.
            </p>
            <ul className={`${CARD} columns-2 gap-6 text-sm sm:columns-3 lg:columns-4`}>
              {cities.map((c) => (
                <li key={c.slug} className="break-inside-avoid py-1">
                  <Link href={`/villes/${c.slug}/agenda`} className="font-medium text-[var(--accent)] hover:underline">
                    {c.name}
                  </Link>{" "}
                  <span className="text-xs text-[var(--text-tertiary)]">{c.count}</span>
                </li>
              ))}
            </ul>
            <ReportCTA
              className="mt-5"
              kinds={["evenement", "erreur"]}
              title="Un événement manque ?"
              text="Envoyez la date, le lieu et le lien : on l'ajoute gratuitement, avec un lien vers l'organisateur."
            />
          </div>
        </section>
      )}

      <section className="band band-white py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className={H2}>D&apos;où viennent ces informations</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
            <li>
              <strong>Sorties</strong> : base publique OpenAgenda, sous Licence Ouverte. Un programme retient les
              événements ouverts à tous, sur place et datés, et écarte les ateliers, les réunions et les ouvertures
              permanentes. Le choix est automatique : il ne juge pas la qualité d&apos;un spectacle.
            </li>
            <li>
              <strong>Politique</strong> : quelques faits par mois, résumés en deux ou trois phrases à partir de la source
              citée sous chacun, institution ou média. L&apos;article d&apos;origine reste à lire chez son éditeur.
            </li>
            <li>
              <strong>Catastrophes naturelles</strong> : arrêtés de la base GASPAR, publiée par Géorisques sous Licence
              Ouverte.
            </li>
            <li>
              Pour les sorties et les arrêtés, aucun article de presse n&apos;est repris ni réécrit : titres, dates et
              lieux sont ceux des bases publiques.
            </li>
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <FeedbackWidget />
      </div>
      <Footer />
    </main>
  );
}
