// Sitemap Google News, à /sitemap-news.xml.
//
// Règles de Google (developers.google.com/search/docs/crawling-indexing/sitemaps/news-sitemap,
// relues le 2026-12-31) : seulement les articles des deux derniers jours, avec le nom de la
// publication, la langue, la date de première mise en ligne et le titre. Un article plus ancien
// sort de ce fichier et reste dans le sitemap général. Ne jamais y mettre une page de gabarit
// (fiche, classement, guide) : ce fichier dit « ceci est un article daté », rien d'autre.
import { articlePath, publishedArticles } from "@/lib/articles";
import { ORIGIN_BY_LOCALE, type Locale } from "@/lib/i18n";

const DEFAULT_LOCALE = (process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "fr") as Locale;
const BASE_URL = ORIGIN_BY_LOCALE[DEFAULT_LOCALE];
const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const dynamic = "force-static";
export function GET() {
  const now = Date.now();
  // Les articles sont en français : le build anglais publie un fichier vide, mais valide.
  const recent = DEFAULT_LOCALE === "fr" ? publishedArticles(now).filter((a) => now - Date.parse(a.publishedAt) <= TWO_DAYS_MS) : [];
  const entries = recent
    .map(
      (a) => `  <url>
    <loc>${BASE_URL}${articlePath(a)}</loc>
    <news:news>
      <news:publication>
        <news:name>MaVilleIdéale</news:name>
        <news:language>fr</news:language>
      </news:publication>
      <news:publication_date>${a.publishedAt}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
    </news:news>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${entries}
</urlset>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=900, s-maxage=900" },
  });
}
