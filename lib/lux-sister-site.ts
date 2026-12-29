// meilleurville.lu (LuxMeilleurVille), our site on the Grand Duchy, also has a
// page for the French border towns. Only the towns present on both sites are
// listed: the slugs are the same on each side.
const LUX_BORDER_TOWNS = new Set(["hayange", "longwy", "metz", "thionville"]);

export function luxSisterUrl(slug: string, locale: "fr" | "en" = "fr"): string | null {
  if (!LUX_BORDER_TOWNS.has(slug)) return null;
  return `https://meilleurville.lu/${locale === "en" ? "en/cities" : "villes"}/${slug}`;
}
