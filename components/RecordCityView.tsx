"use client";

import { useEffect } from "react";
import { recordCityView } from "@/lib/recent-cities";

/** N'affiche rien : note la ville ouverte dans le navigateur, pour le bloc « Reprendre ». */
export function RecordCityView({ slug, name }: { slug: string; name: string }) {
  useEffect(() => recordCityView(slug, name), [slug, name]);
  return null;
}
