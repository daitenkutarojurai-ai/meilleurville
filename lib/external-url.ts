// Une URL externe lue dans une donnée (OpenStreetMap, agenda, fil d'actualité,
// Commons…) n'est pas toujours une URL. OSM accepte `website=hueco.fr` : posé tel
// quel dans un `href`, le navigateur le lit comme un chemin relatif, et la fiche
// Strasbourg liait /villes/strasbourg/hueco.fr, un 404 relevé par la Search
// Console (2026-12-22). Zéro import : utilisable côté serveur comme côté client.

/**
 * URL http(s) absolue, ou `null` si la valeur n'en est pas une.
 *
 * - `https://…` / `http://…` : rendue telle quelle (espaces de bord retirés) ;
 * - `www.site.fr`, `site.fr/page`, `//site.fr` : `https://` ajouté ;
 * - `javascript:`, `data:`, `mailto:`, `tel:`…, chemins, texte libre : `null`.
 */
export function externalUrl(raw: string | null | undefined): string | null {
  const value = raw?.trim();
  if (!value || /\s/.test(value)) return null;

  let candidate = value;
  if (value.startsWith("//")) candidate = `https:${value}`;
  else if (!/^https?:\/\//i.test(value)) {
    // Sans schéma, on n'accepte qu'un nom de domaine en tête (`site.fr`,
    // `www.site.fr:8080/x`). `javascript:…` ou `mailto:a@b.fr` n'y passent pas.
    if (!/^(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+\p{L}{2,}(?::\d+)?(?:[/?#]|$)/u.test(value)) return null;
    candidate = `https://${value}`;
  }

  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.hostname.includes(".") ? candidate : null;
  } catch {
    return null;
  }
}
