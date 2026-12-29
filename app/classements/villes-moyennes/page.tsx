import type { Metadata } from "next";
import { SizeRankingPage } from "@/components/SizeRankingPage";
import { sizeRankingMetadata } from "@/lib/size-rankings";

export const metadata: Metadata = sizeRankingMetadata("villes-moyennes");

export default function Page() {
  return <SizeRankingPage slug="villes-moyennes" />;
}
