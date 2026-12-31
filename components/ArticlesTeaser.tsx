import Link from "@/components/AppLink";
import { ArticleCard } from "@/components/ArticleCard";
import { publishedArticles } from "@/lib/articles";
import { DEFAULT_LOCALE } from "@/lib/i18n";

/**
 * Les derniers articles de /actualites, pour une page d'accueil ou un hub. Rien n'est rendu tant
 * qu'aucun article n'est en ligne, ni sur le site anglais (les articles sont en français).
 */
export function ArticlesTeaser({ max = 3, band = "band-lilac" }: { max?: number; band?: string }) {
  if (DEFAULT_LOCALE !== "fr") return null;
  const articles = publishedArticles().slice(0, max);
  if (articles.length === 0) return null;
  return (
    <section className={`band ${band} py-8 sm:py-14`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#DB2777]">À la une</p>
            <h2 className="text-2xl font-bold tracking-tight gradient-text sm:text-3xl">Études et débats : on compte, vous tranchez</h2>
            <p className="mt-1 text-[var(--text-secondary)]">Un chiffre, une méthode publique, et les commentaires ouverts.</p>
          </div>
          <Link href="/actualites" className="font-semibold text-[var(--accent)] hover:underline">
            Toutes les actualités →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </div>
    </section>
  );
}
