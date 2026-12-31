import { ImageResponse } from "next/og";
import { articleDate, getArticle, publishedArticles } from "@/lib/articles";
import { KIND_LABEL } from "@/lib/articles/types";

export const alt = "Article MaVilleIdéale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// Export statique : une carte par article en ligne, produite au build.
export function generateStaticParams() {
  return publishedArticles().map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return new Response("Not found", { status: 404 });

  // Le chiffre occupe la carte : c'est lui qu'on lit dans un fil, avant le titre.
  const figureSize = a.figure.value.length > 9 ? 116 : a.figure.value.length > 6 ? 150 : 190;
  const titleSize = a.title.length > 70 ? 38 : 46;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #EEF2FF 0%, #FCE7F3 55%, #E0F2FE 100%)",
          display: "flex",
          flexDirection: "column",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "52px 60px",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <svg width="40" height="40" viewBox="0 0 32 32">
              <rect width="32" height="32" rx="7" fill="#4F46E5" />
              <path d="M16 4C11.13 4 7 8.13 7 13c0 8 9 15 9 15s9-7 9-15c0-4.87-4.13-9-9-9z" fill="white" />
              <circle cx="16" cy="13" r="3.5" fill="#4F46E5" />
            </svg>
            <span style={{ color: "#312E81", fontSize: "26px", fontWeight: 800 }}>MaVilleIdéale</span>
          </div>
          <div
            style={{
              display: "flex",
              background: "#4F46E5",
              borderRadius: "999px",
              padding: "8px 20px",
              color: "#FFFFFF",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            {KIND_LABEL[a.kind]}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: "#4F46E5", fontSize: `${figureSize}px`, fontWeight: 900, lineHeight: 1, letterSpacing: "-3px" }}>
            {a.figure.value}
          </div>
          <div style={{ display: "flex", color: "#4338CA", fontSize: "30px", fontWeight: 600, marginTop: "10px" }}>{a.figure.label}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", color: "#1E1B4B", fontSize: `${titleSize}px`, fontWeight: 800, lineHeight: 1.12 }}>{a.title}</div>
          <div style={{ display: "flex", color: "#6366F1", fontSize: "22px", fontWeight: 600 }}>
            {`${articleDate(a.publishedAt)} · mavilleideale.fr`}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
