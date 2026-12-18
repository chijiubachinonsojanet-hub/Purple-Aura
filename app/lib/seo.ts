import type { MetaDescriptor } from "react-router";
import { site } from "~/config/site";
import { foundedYear } from "~/content/about";

interface PageMetaInput {
  /** Page title without the brand suffix. Omit for the Home page. */
  title?: string;
  description?: string;
  /** Route path, e.g. "/about". Used for canonical and og:url. */
  path: string;
  /** Absolute or root-relative image path for social previews. */
  image?: string;
  type?: "website" | "article";
  noIndex?: boolean;
}

const absolute = (path: string) =>
  site.url ? new URL(path, site.url).toString() : undefined;

/**
 * Builds the full set of meta tags for a route.
 * Use from a route module: `export const meta = () => pageMeta({...})`.
 */
export function pageMeta({
  title,
  description = site.description,
  path,
  image = site.ogImage,
  type = "website",
  noIndex = false,
}: PageMetaInput): MetaDescriptor[] {
  const fullTitle = title
    ? `${title} | ${site.name}`
    : `${site.name} | ${site.tagline}`;
  const url = absolute(path);
  const imageUrl = image ? (absolute(image) ?? image) : undefined;

  const tags: MetaDescriptor[] = [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:site_name", content: site.name },
    { property: "og:locale", content: site.locale },
    { property: "og:type", content: type },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { name: "twitter:card", content: imageUrl ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
  ];

  if (url) {
    tags.push({ tagName: "link", rel: "canonical", href: url });
    tags.push({ property: "og:url", content: url });
  }
  if (imageUrl) {
    tags.push({ property: "og:image", content: imageUrl });
    tags.push({ name: "twitter:image", content: imageUrl });
  }
  if (noIndex) {
    tags.push({ name: "robots", content: "noindex, nofollow" });
  }
  return tags;
}

/** Organization structured data (JSON-LD) for the Home page. */
export function organizationJsonLd(): MetaDescriptor {
  const sameAs = Object.values(site.social).filter(Boolean);
  return {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: site.name,
      slogan: site.tagline,
      foundingDate: String(foundedYear),
      description: site.description,
      ...(site.url && { url: site.url }),
      ...(site.contact.email && { email: site.contact.email }),
      ...(sameAs.length > 0 && { sameAs }),
    },
  };
}
