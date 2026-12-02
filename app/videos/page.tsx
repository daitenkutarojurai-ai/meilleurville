import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FeedbackWidget } from "@/components/FeedbackWidget";
import { EmojiBadge } from "@/components/EmojiBadge";
import { VideoSection } from "@/components/VideoSection";
import { FollowLinks } from "@/components/VideoShelf";
import { SOCIAL_FR } from "@/lib/social";
import { allVideos } from "@/lib/videos";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/jsonld";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Vidéos : duels de villes, classements, chiffres clés",
  description:
    "Toutes les vidéos MaVilleIdéale : duels de villes, tops régionaux, classements et documentaires. À suivre aussi sur YouTube, Instagram et Facebook.",
  alternates: { canonical: "/videos" },
  openGraph: {
    images: ["/opengraph-image"],
    title: "Les vidéos MaVilleIdéale",
    description: "Duels de villes, classements et tops régionaux, en vidéo.",
  },
};

export default function VideosPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Accueil", path: "/" },
    { name: "Vidéos", path: "/videos" },
  ]);
  return (
    <main id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumb)} />
      <Navbar />
      <section className="relative overflow-hidden bg-aurora pt-20 pb-12 sm:pb-14">
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <EmojiBadge emoji="🎬" tone="pink" size="lg" className="mx-auto mb-4" />
          <h1 className="text-3xl font-extrabold sm:text-5xl">
            <span className="gradient-text">Nos vidéos</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--text-secondary)] sm:text-lg">
            Deux villes face à face, le top 5 d&apos;une région, une ville en cinq chiffres : les données du site en
            vidéo courte, plusieurs fois par semaine.
          </p>
          <FollowLinks socials={SOCIAL_FR} className="mt-6 justify-center" />
        </div>
      </section>

      <VideoSection videos={allVideos(["duel"])} heading="Duels de villes" intro="Deux villes, six critères, un verdict." band="band-indigo" follow={false} />
      <VideoSection videos={allVideos(["classement", "region"])} heading="Classements et tops régionaux" intro="Le top 5, révélé du dernier au premier." band="band-pink" follow={false} />
      <VideoSection videos={allVideos(["ville"])} heading="Une ville en 5 chiffres" intro="Loyer, sécurité, soleil, transports : l'essentiel d'une ville." band="band-sky" follow={false} />
      <VideoSection videos={allVideos(["autre"])} heading="Et aussi" band="band-lilac" follow={false} />

      <section className="band band-white py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <FeedbackWidget />
        </div>
      </section>
      <Footer />
    </main>
  );
}
