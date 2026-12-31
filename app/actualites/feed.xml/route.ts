// Flux RSS des articles de /actualites, du plus récent au plus ancien, à /actualites/feed.xml.
// Le flux général /feed.xml porte les guides ; celui-ci ne porte que les articles datés.
import { articleModified, articlePath, publishedArticles } from "@/lib/articles";
import { KIND_LABEL } from "@/lib/articles/types";
import { ORIGIN_BY_LOCALE, type Locale } from "@/lib/i18n";

const DEFAULT_LOCALE = (process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "fr") as Locale;
const BASE_URL = ORIGIN_BY_LOCALE[DEFAULT_LOCALE];
const MAX_ITEMS = 50;

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const dynamic = "force-static";
export function GET() {
  const articles = DEFAULT_LOCALE === "fr" ? publishedArticles().slice(0, MAX_ITEMS) : [];
  const items = articles
    .map((a) => {
      const url = `${BASE_URL}${articlePath(a)}`;
      return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
      <dc:creator>La rédaction de MaVilleIdéale</dc:creator>
      <category>${escapeXml(KIND_LABEL[a.kind])}</category>
      <description>${escapeXml(a.lead)}</description>
      <enclosure url="${url}/opengraph-image" type="image/png" length="0" />
    </item>`;
    })
    .join("\n");
  const last = articles.reduce((max, a) => Math.max(max, Date.parse(articleModified(a))), 0);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>MaVilleIdéale : études et débats sur les villes</title>
    <link>${BASE_URL}/actualites</link>
    <atom:link href="${BASE_URL}/actualites/feed.xml" rel="self" type="application/rss+xml" />
    <description>Les études et les débats de MaVilleIdéale, chiffres à l'appui : classements, loyers, géographie, vie des villes.</description>
    <language>fr-FR</language>
    <lastBuildDate>${new Date(last || Date.now()).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=900, s-maxage=900" },
  });
}
