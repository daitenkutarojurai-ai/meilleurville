import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OwnerRankingPage } from "@/components/OwnerRankingPage";
import { getOwnerRanking } from "@/lib/owner-rankings";
import { socialMeta } from "@/lib/social-meta";

const ranking = getOwnerRanking("teletravail-proprietaire");

export const metadata: Metadata = ranking
  ? {
      title: ranking.metaTitle,
      description: ranking.metaDescription,
      alternates: { canonical: `/classements/${ranking.slug}` },
      // Carte du classement (opengraph-image.tsx voisin) : sa tête et sa note.
      ...socialMeta({
        title: ranking.metaTitle,
        description: ranking.metaDescription,
        path: `/classements/${ranking.slug}`,
        imageFile: true,
      }),
    }
  : {};

export default function Page() {
  if (!ranking) notFound();
  return <OwnerRankingPage ranking={ranking} />;
}
