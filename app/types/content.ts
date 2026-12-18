/**
 * Content model for Purple Aura.
 *
 * All page content that changes over time (services, prices, projects)
 * is typed here and stored as data in `app/content/*`. Pages and
 * components only render this data; they never hard-code it.
 */

/**
 * The five service lines. Used to tag projects, group rate-card items and
 * as anchors on the Services page (/services#<key>). Keep keys permanent.
 */
export type ServiceKey =
  | "website-development"
  | "custom-applications"
  | "technical-auditing"
  | "business-automation"
  | "additional-services";

/** A real image asset. Width/height are required to prevent layout shift. */
export interface ImageAsset {
  /** Path under /public, e.g. "/images/projects/acme-portal/cover.webp" */
  src: string;
  /** Describe what the image shows, for screen readers and SEO. */
  alt: string;
  width: number;
  height: number;
  /** Responsive candidates, e.g. "/a-480.webp 480w, /a-960.webp 960w" (see scripts/optimize-image.mjs). */
  srcSet?: string;
  caption?: string;
  /** Native-size version opened in the expanded (lightbox) view. */
  full?: { src: string; width: number; height: number };
}

/** A service line, as shown on Home and the Services page. */
export interface Service {
  key: ServiceKey;
  name: string;
  /** One or two sentences: the business problem this service solves. */
  summary: string;
  /** What the client receives ("Services include"). Leave empty until confirmed. */
  deliverables: string[];
  /** Who this service is typically for. */
  idealFor?: string;
  /** Short pricing label for services without packages, e.g. "Project-based". */
  pricing?: string;
  /** Pricing explanation shown with the service, e.g. how quotes are produced. */
  pricingNote?: string;
  /** Fine print for the whole service (shown under its packages). */
  notes?: string[];
  /** Contact-form topic preselected by this service's call to action. */
  contactTopic?: string;
}

export type PriceBasis =
  | "fixed"
  | "from"
  | "per-hour"
  | "per-day"
  | "per-month";

export interface Price {
  amount: number;
  /** ISO 4217 code, e.g. "USD", "KES", "GBP" */
  currency: string;
  basis: PriceBasis;
}

/** One line on the rate card (a package, retainer, or hourly rate). */
export interface RateCardItem {
  id: string;
  service: ServiceKey;
  name: string;
  description: string;
  inclusions: string[];
  /** `null` renders as "Priced on request". */
  price: Price | null;
  /** e.g. "3–5 weeks" */
  timeline?: string;
  /** Visually emphasise this package (use sparingly: one per group at most). */
  highlighted?: boolean;
  /** Short label on a highlighted package, e.g. "Complete package". */
  highlightLabel?: string;
  /** Heading above the inclusions list. Default "Package includes". */
  inclusionsTitle?: string;
  /** An extra explained block, e.g. "Client journey integration". */
  extra?: { title: string; body: string };
  /** Fine print specific to this package. */
  notes?: string[];
}

/** Portfolio filter categories (see PROJECT_CATEGORIES in content/projects.ts). */
export type ProjectCategoryKey = "business-websites" | "ecommerce" | "blog-technical-seo";

export interface ProjectCategory {
  key: ProjectCategoryKey;
  /** Short label for filter buttons, e.g. "Business Websites". */
  label: string;
  /** Label on cards and project pages, e.g. "Business Website Development". */
  name: string;
}

/**
 * A completed project.
 *
 * Only add real, completed work. Describe only verifiable work: no
 * estimated results, figures or testimonials.
 */
export interface Project {
  /** URL segment: /work/<slug>. Lowercase, hyphenated, permanent. */
  slug: string;
  title: string;
  /** Omit, or use a descriptor ("Logistics start-up"), if the client is confidential. */
  client?: string;
  /** One-sentence summary used on cards and for SEO. */
  summary: string;
  year?: number;
  /** Portfolio category: drives the filters on /work. */
  category: ProjectCategoryKey;
  /** Service lines this project belongs to (links to /services). */
  services: ServiceKey[];
  /** Services delivered, as confirmed by Purple Aura, e.g. ["Website design", "SEO"]. */
  deliverables: string[];
  /** Sector, e.g. "Skincare & beauty". */
  industry?: string;
  /** Project overview: a short paragraph for the project page. */
  overview?: string;
  /** What the project set out to do. */
  objectives?: string[];
  /** What was built or done. Describe only real, completed work. */
  workCompleted?: string[];
  /** Technologies used, e.g. ["React", "Node.js", "PostgreSQL"]. */
  stack?: string[];
  /** Primary screenshot (16:9 WebP, see scripts/build-portfolio-images.mjs). */
  cover: ImageAsset;
  gallery?: ImageAsset[];
  liveUrl?: string;
  /** Show on the Home page. */
  featured?: boolean;
  /** Display order (ascending). Projects without it sort last. */
  order?: number;
}
