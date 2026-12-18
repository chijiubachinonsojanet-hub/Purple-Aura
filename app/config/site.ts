import { overrides } from "~/content/overrides";
import { applySite } from "~/lib/content-overrides";
import type { ImageAsset } from "~/types/content";

/**
 * SITE CONFIGURATION
 *
 * Brand facts and contact details used across the site.
 * Values marked TODO are pending from Purple Aura; empty values are
 * not rendered (or show a clearly labelled placeholder).
 */
export type SocialKey = "linkedin" | "facebook" | "instagram" | "x" | "github";

export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  contact: { email: string; phone: string; location: string };
  discoveryCallUrl: string;
  social: Record<SocialKey, string>;
  founder: { name: string; role: string; photo?: ImageAsset };
  ogImage: string;
}

/** Code defaults. Pages use `site` below, which includes edits published from the admin. */
export const defaultSite: SiteConfig = {
  name: "Purple Aura",
  tagline: "Digital Solutions. Smarter Business Operations.",
  description:
    "We help businesses and founders build, optimise and automate digital solutions that solve business problems, improve operations and support growth.",

  /** TODO: production domain, no trailing slash. Enables canonical and Open Graph URLs. */
  url: "",
  locale: "en_GB",

  contact: {
    email: "chijiubachinonsojanet@gmail.com",
    /** TODO: international format, e.g. "+234 800 000 0000" */
    phone: "",
    /** TODO: city / country, if it should be shown */
    location: "",
  },

  /** TODO: booking link (Calendly, Cal.com, etc.) */
  discoveryCallUrl: "",

  /** Profile URLs. Empty entries are hidden; add a URL to show that icon. */
  social: {
    linkedin: "https://www.linkedin.com/in/chinonso-chijiuba-70902a212",
    facebook: "https://www.facebook.com/share/1FSXoLHc3U/",
    instagram: "",
    x: "",
    github: "",
  },

  /**
   * Founder details. Photo generated from assets/originals/founder-portrait.png
   * with: node scripts/optimize-image.mjs assets/originals/founder-portrait.png
   *       public/images/team/founder --widths=480,720,944 --aspect=3/4 --focus=0.22
   */
  founder: {
    /** TODO: confirm display name */
    name: "",
    /** TODO: confirm title, e.g. "Founder" */
    role: "",
    photo: {
      src: "/images/team/founder-944.webp",
      srcSet:
        "/images/team/founder-480.webp 480w, /images/team/founder-720.webp 720w, /images/team/founder-944.webp 944w",
      alt: "Portrait of the founder of Purple Aura in a purple double-breasted blazer, arms crossed.",
      width: 944,
      height: 1259,
    },
  },

  /** TODO: default social-share image, 1200×630, in /public/images/brand/ */
  ogImage: "",
};

export const site: SiteConfig = applySite(defaultSite, overrides.site);

export interface NavItem {
  label: string;
  to: string;
}

export const primaryNav: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Our Work", to: "/work" },
  { label: "Contact", to: "/contact" },
];

/** Primary call to action, used in the header, footer and CTA bands. */
export const primaryCta = {
  label: "Start a Project",
  to: "/contact",
};
