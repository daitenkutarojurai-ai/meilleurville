import type { AnchorHTMLAttributes } from "react";
import { externalUrl } from "@/lib/external-url";

/**
 * Lien vers une URL externe venue d'une donnée. L'adresse passe par
 * `externalUrl` : schéma ajouté s'il manque, tout ce qui n'est pas http(s)
 * refusé. Sans adresse valable, le texte reste affiché, sans lien.
 */
export function ExternalAnchor({
  href,
  children,
  className,
  ...rest
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string | null | undefined }) {
  const url = externalUrl(href);
  if (!url) return <span className={className}>{children}</span>;
  return (
    <a href={url} className={className} {...rest}>
      {children}
    </a>
  );
}
