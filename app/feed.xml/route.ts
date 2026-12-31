import { GUIDES } from "@/data/guides";
import { EN_GUIDES } from "@/data/guides-en";

const DEFAULT_LOCALE = (process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "fr") as "fr" | "en";
const IS_EN = DEFAULT_LOCALE === "en";
const FR_URL = "https://www.mavilleideale.fr";
const EN_URL = "https://bestcitiesinfrance.com";
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? (IS_EN ? EN_URL : FR_URL);

const escapeXml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/**
 * Le flux porte les 100 derniers guides parus, pas les 1 786 du corpus (1,76 Mo, audit du
 * 2026-12-31). Le tri suit la date que `<pubDate>` affiche : `publishedAt`, puis `updatedAt`
 * pour deux guides parus le même jour, puis le slug pour un ordre stable d'un build à l'autre.
 */
const FEED_SIZE = 100;
type FeedGuide = { slug: string; publishedAt: string; updatedAt: string };
const time = (d: string) => new Date(d).getTime();

function latestGuides<T extends FeedGuide>(guides: readonly T[]): T[] {
  return [...guides]
    .sort(
      (a, b) =>
        time(b.publishedAt) - time(a.publishedAt) ||
        time(b.updatedAt) - time(a.updatedAt) ||
        a.slug.localeCompare(b.slug),
    )
    .slice(0, FEED_SIZE);
}

/** Dernier changement parmi les guides listés : jamais plus ancien que le `<pubDate>` le plus récent. */
function lastBuildDate(listed: readonly FeedGuide[]): string {
  const latest = Math.max(...listed.flatMap((g) => [time(g.publishedAt), time(g.updatedAt)]));
  return new Date(latest).toUTCString();
}

export const dynamic = "force-static";
export async function GET() {
  if (IS_EN) {
    const sorted = latestGuides(EN_GUIDES);

    const items = sorted
      .map((g) => {
        const url = `${BASE_URL}/guides/${g.slug}`;
        return `    <item>
      <title>${escapeXml(g.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(g.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(g.intro)}</description>
      <category>${escapeXml(g.category)}</category>
    </item>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Best Cities in France — Guides</title>
    <link>${BASE_URL}/guides</link>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Honest, data-backed guides on where to live in France for expats and movers.</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate(sorted)}</lastBuildDate>
${items}
  </channel>
</rss>
`;

    return new Response(xml, {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  }

  const sorted = latestGuides(GUIDES);

  const items = sorted
    .map((g) => {
      const url = `${BASE_URL}/guides/${g.slug}`;
      return `    <item>
      <title>${escapeXml(g.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(g.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(g.intro)}</description>
      <category>${escapeXml(g.category)}</category>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>MaVilleIdéale — Guides</title>
    <link>${BASE_URL}/guides</link>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Guides MaVilleIdéale — où vivre en France, sans bullshit, données à l'appui.</description>
    <language>fr-FR</language>
    <lastBuildDate>${lastBuildDate(sorted)}</lastBuildDate>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
