import type { Metadata } from "next";
import { SOCIAL_FR } from "@/lib/social";
import { Inter, Instrument_Serif } from "next/font/google";
import { ScrollProgress } from "@/components/ScrollProgress";
import { CookieConsent } from "@/components/CookieConsent";
import "./globals.css";
import { CITIES_COUNT } from "@/lib/site-stats";
import { TWITTER_SITE } from "@/lib/social-meta";

// Locale-specific GA4 property: bestcitiesinfrance.com used to send its hits
// to the FR property (hardcoded, no locale branch), so EN traffic was invisible
// in any report scoped to it. The EN build sets NEXT_PUBLIC_GA4_ID (inlined at
// build, see deploy.yml); FR falls back to the long-standing ID.
// Google Tag Manager was removed on 2026-10-10 at the owner's request: it ran
// alongside gtag.js on the same dataLayer, so a GA4 tag inside the container
// would have counted every visit twice. GA4 alone remains.
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "G-4X0HKD8LC7";
// Cloudflare Web Analytics (2026-11-04). GA4 ne compte que les visiteurs qui
// acceptent les cookies (consent mode, défaut « denied ») et une propriété de
// faible trafic n'a pas la modélisation de Google : l'audience y paraît bien
// plus basse qu'elle n'est. Cette balise est sans cookie ni stockage local,
// elle compte toutes les visites. Inerte tant que le jeton n'est pas fourni au
// build (variables GitHub CF_BEACON_TOKEN_FR / _EN, voir deploy.yml).
const CF_BEACON_TOKEN = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

// Locale wiring. Each Vercel project sets NEXT_PUBLIC_DEFAULT_LOCALE
// (fr → mavilleideale.fr, en → bestcitiesinfrance.com). Both base URLs are
// exposed so hreflang cross-links work from either build.
const DEFAULT_LOCALE = (process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "fr") as "fr" | "en";
const FR_URL = process.env.NEXT_PUBLIC_BASE_URL_FR ?? "https://www.mavilleideale.fr";
const EN_URL = process.env.NEXT_PUBLIC_BASE_URL_EN ?? "https://bestcitiesinfrance.com";
const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL ?? (DEFAULT_LOCALE === "en" ? EN_URL : FR_URL);
const HTML_LANG = DEFAULT_LOCALE === "en" ? "en" : "fr";

const IS_EN = DEFAULT_LOCALE === "en";
const SITE_NAME = IS_EN ? "BestCitiesInFrance" : "MaVilleIdéale";
const SITE_TITLE = IS_EN
  ? "BestCitiesInFrance — Find the French city that fits you"
  // 2026-11-23 : l'accueil sort surtout sur « ville idéale », « avis ville », « note ville »
  // (Search Console) : le titre dit maintenant ce que ces visiteurs cherchent.
  : "MaVilleIdéale : avis et notes des villes de France";
const SITE_DESCRIPTION = IS_EN
  ? `AI + lived experience + ${CITIES_COUNT} cities of official data. Rankings, resident reviews, lifestyle-matching quiz — independent and unbiased.`
  : `Note sur 10 et avis d'habitants pour ${CITIES_COUNT} villes : qualité de vie, loyers, sécurité, climat. Trouvez où vivre en France, et notez votre ville.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
    // Cross-domain hreflang advertised at the layout level. Per-route metadata
    // (e.g. city pages) overrides this with route-specific cross-links.
    languages: {
      fr: FR_URL,
      "fr-FR": FR_URL,
      en: EN_URL,
      "en-US": EN_URL,
      "x-default": FR_URL,
    },
    // Site français : le lien de découverte RSS est posé dans le <head> ci-dessous, parce
    // qu'un `alternates` de page remplace celui-ci en entier et que presque toutes les pages
    // en ont un (canonical). Le site anglais garde l'ancien comportement.
    ...(IS_EN ? { types: { "application/rss+xml": `${SITE_URL}/feed.xml` } } : {}),
  },
  title: {
    default: SITE_TITLE,
    // No brand suffix: the template applied to every one of the ~52 000 pages,
    // and " | MaVilleIdéale" / " | BestCitiesInFrance" pushed the median title
    // to 83 chars — past the ~60 Google renders, so the distinguishing part of
    // the title (the city, the guide) was the part getting truncated. Hubs that
    // still want the brand append it themselves (see HUB_TITLE_SUFFIX below).
    template: "%s",
  },
  description: SITE_DESCRIPTION,
  keywords: IS_EN
    ? [
        "best cities in France",
        "where to live in France",
        "French quality of life",
        "French city reviews",
        "France relocation quiz",
      ]
    : [
        "meilleure ville France",
        "où vivre en France",
        "qualité de vie ville",
        "avis habitants ville",
        "quiz ville idéale",
      ],
  openGraph: {
    type: "website",
    locale: IS_EN ? "en_US" : "fr_FR",
    siteName: SITE_NAME,
    // Pas de `url` ici : une cinquantaine de pages sans openGraph propre héritaient de l'adresse
    // de l'accueil (og:url faux). Sans lui, un partage reprend l'adresse de la page, la bonne.
    // Pas de `title` ni de `description` non plus (HQ-150) : Next les remplit alors avec ceux de
    // la page. Écrits ici, ils donnaient le titre de l'accueil à l'og:title des pages sans
    // openGraph propre, et au twitter:title de toutes les pages sans bloc `twitter`.
  },
  twitter: {
    card: "summary_large_image",
    site: TWITTER_SITE,
  },
  robots: {
    index: true,
    follow: true,
    // Grandes vignettes et extraits complets : condition d'éligibilité à Discover
    // (stratégie d'audience 2026-11-23). Les familles hors index gardent leur
    // en-tête X-Robots-Tag posé par le Worker.
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE_NAME,
  },
  other: {
    "theme-color": "#4F46E5",
    "mobile-web-app-capable": "yes",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      sameAs: IS_EN ? [] : SOCIAL_FR.map((s) => s.href),
      description: IS_EN
        ? "BestCitiesInFrance — independent reference for choosing where to live in France. City rankings, resident reviews and a matching quiz built on official data (Insee, Ministry of Interior, observatoires des loyers)."
        : "MaVilleIdéale — la référence indépendante pour choisir où vivre en France. Classements de villes, avis d'habitants, quiz de matching basés sur des données publiques (Insee, SSMSI, observatoires des loyers).",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: IS_EN ? "en-US" : "fr-FR",
      publisher: { "@id": `${SITE_URL}#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/${IS_EN ? "search" : "recherche"}?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={HTML_LANG} className={`${inter.variable} ${instrumentSerif.variable} h-full`}>
      <head>
        <meta name="279e205393cab8e" content="5195ad0cc468d3135378b3a98089404f" />
        {/* Impact.com site verification — Impact's tag uses `value`, which is
            not part of React's <meta> typings, so the attributes are cast through. */}
        <meta
          {...({
            name: "impact-site-verification",
            value: "f7bf2ba0-104b-4a75-a147-95a72a993c0f",
          } as unknown as React.MetaHTMLAttributes<HTMLMetaElement>)}
        />
        {/* Découverte du flux RSS sur toutes les pages françaises (HQ-153). */}
        {!IS_EN && (
          <link
            rel="alternate"
            type="application/rss+xml"
            title="MaVilleIdéale : les guides"
            href={`${SITE_URL}/feed.xml`}
          />
        )}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        {/* Consent Mode v2 default — denied until the user accepts. Plain inline
            script (not next/script) so it ships in the static HTML and runs
            synchronously, in document order, before the Google tag
            queues any commands. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  wait_for_update: 500
});`,
          }}
        />
        {/* Google tag (gtag.js) — GA4. In the static HTML head so it is
            detectable by crawlers; honours the consent default queued above. */}
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} />
        <script
          dangerouslySetInnerHTML={{
            __html: `gtag('js', new Date());
gtag('config', '${GA4_ID}');`,
          }}
        />
        {CF_BEACON_TOKEN && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}
          />
        )}
      </head>
      <body className="min-h-full flex flex-col antialiased pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-white focus:shadow-lg focus:ring-2 focus:ring-[var(--bg-canvas)]"
        >
          {IS_EN ? "Skip to content" : "Aller au contenu"}
        </a>
        <ScrollProgress />
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
