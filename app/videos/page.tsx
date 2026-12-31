import type { Metadata } from "next";
import { socialMeta } from "@/lib/social-meta";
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
  title: "Vidéos : débats sur la carte, duels de villes, classements",
  description:
    "Toutes les vidéos MaVilleIdéale : les grands débats sur la carte de France, la présidentielle vue des villes, duels, tops régionaux et documentaires.",
  alternates: { canonical: "/videos" },
  ...socialMeta({
    title: "Les vidéos MaVilleIdéale",
    description: "Les grands débats sur la carte de France, duels de villes, classements et tops régionaux, en vidéo.",
    path: "/videos",
    imageFile: true,
  }),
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
            Où commence le Sud, combien de bises, chocolatine ou pain au chocolat : les débats qui divisent la
            France, sur la carte. Et aussi des duels de villes, des tops régionaux et une ville en cinq chiffres,
            plusieurs fois par semaine.
          </p>
          <FollowLinks socials={SOCIAL_FR} className="mt-6 justify-center" />
        </div>
      </section>

      <VideoSection videos={allVideos(["debat"])} heading="Les grands débats, sur la carte" intro="Chacun a sa frontière, sa recette et son camp. Et vous ?" band="band-pink" follow={false} />
      <VideoSection videos={allVideos(["politique"])} heading="La présidentielle 2027 en chiffres" intro="Sondages et résultats par ville, sans pronostic." band="band-aqua" follow={false} />
      <VideoSection videos={allVideos(["duel"])} heading="Duels de villes" intro="Deux villes, six critères, un verdict." band="band-indigo" follow={false} />
      <VideoSection videos={allVideos(["classement", "region"])} heading="Classements et tops régionaux" intro="Le top 5, révélé du dernier au premier." band="band-lilac" follow={false} />
      <VideoSection videos={allVideos(["ville"])} heading="Une ville en 5 chiffres" intro="Loyer, sécurité, soleil, transports : l'essentiel d'une ville." band="band-sky" follow={false} />
      <VideoSection videos={allVideos(["autre"])} heading="Et aussi" band="band-indigo" follow={false} />

      <section className="band band-white py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <FeedbackWidget />
        </div>
      </section>
      <Footer />
    </main>
  );
}
