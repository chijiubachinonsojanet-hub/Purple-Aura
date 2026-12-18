import type { ImageAsset, Project, ProjectCategory, ProjectCategoryKey, ServiceKey } from "~/types/content";
import { applyProjects } from "../lib/content-overrides";
import { overrides } from "./overrides";
import { fullImageSizes } from "./project-image-sizes";

/**
 * PORTFOLIO
 *
 * Real projects supplied by Purple Aura. Each entry automatically gets a
 * card on /work (and on Home when `featured`) and a prerendered project page
 * at /work/<slug>.
 *
 * Images are generated from assets/originals/projects/ with
 * `node scripts/build-portfolio-images.mjs`.
 *
 * Categories and services delivered are as confirmed by Purple Aura.
 * Overviews, objectives and work-completed lists describe only what is
 * visible in the supplied screenshots or stated by Purple Aura. They are
 * DRAFT copy for review. No results, figures or testimonials are included.
 */

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  { key: "business-websites", label: "Business Websites", name: "Business Website Development" },
  { key: "ecommerce", label: "E-commerce", name: "E-commerce Website Development" },
  { key: "blog-technical-seo", label: "Blog & Technical SEO", name: "Blog & Technical SEO" },
];

export const categoryByKey = Object.fromEntries(
  PROJECT_CATEGORIES.map((c) => [c.key, c]),
) as Record<ProjectCategoryKey, ProjectCategory>;

const WIDTHS = [640, 960, 1440];
const MAX_WIDTH = 1440;

/**
 * ImageAsset for a generated screenshot. Card sizes are 16:9 unless stated;
 * `full` is the native-size crop opened in the expanded view.
 */
function shot(
  slug: string,
  name: string,
  alt: string,
  { aspect = [16, 9] }: { aspect?: [number, number] } = {},
): ImageAsset {
  const base = `/images/projects/${slug}/${name}`;
  const full = fullImageSizes[`${slug}/${name}`];
  if (!full) throw new Error(`Missing full-size image for ${slug}/${name}: run scripts/build-portfolio-images.mjs`);
  return {
    src: `${base}-${MAX_WIDTH}.webp`,
    srcSet: WIDTHS.map((w) => `${base}-${w}.webp ${w}w`).join(", "),
    alt,
    width: MAX_WIDTH,
    height: Math.floor((MAX_WIDTH * aspect[1]) / aspect[0]),
    full: { src: `${base}-full.webp`, width: full[0], height: full[1] },
  };
}

const WEBSITE_DELIVERABLES = ["Website design", "Website development", "SEO"];

/** Code defaults (with images). Pages use `projects`, which includes text edits published from the admin. */
export const defaultProjects: Project[] = [
  {
    slug: "chef-identity-school",
    title: "Chef Identity School",
    category: "business-websites",
    services: ["website-development"],
    deliverables: WEBSITE_DELIVERABLES,
    industry: "Culinary education",
    summary:
      "A website for Chef Identity School’s Food Entrepreneurship Program, presenting the curriculum and the founder and guiding prospective students to request programme details.",
    overview:
      "Chef Identity School runs a Food Entrepreneurship Program that teaches culinary professionals the business side of food. Purple Aura designed, developed and optimised the programme’s website, which sets out what students will learn, introduces the founder and leads visitors to request programme details.",
    objectives: [
      "Present the Food Entrepreneurship Program and its curriculum clearly to prospective students.",
      "Introduce the founder and the school behind the programme.",
      "Make it simple for interested visitors to request programme details.",
      "Help the programme be found through search engines.",
    ],
    workCompleted: [
      "Website design and development.",
      "Programme introduction with a “What You Will Learn” curriculum section.",
      "“Meet the Founder” section with portrait and biography.",
      "Calls to action to request programme details.",
      "Search engine optimisation (SEO).",
    ],
    cover: shot("chef-identity-school", "01-hero",
      "Chef Identity School website: “Food Entrepreneurship Program” headline with the “What You Will Learn” curriculum list and programme artwork."),
    gallery: [
      shot("chef-identity-school", "02-founder",
        "Chef Identity School “Meet the Founder” section with a portrait and biography."),
    ],
    featured: true,
    order: 1,
  },
  {
    // Name as shown in the site's own logo and copy in the supplied screenshots.
    slug: "daninter-enterprise",
    title: "Daninter Enterprise",
    category: "business-websites",
    services: ["website-development"],
    deliverables: WEBSITE_DELIVERABLES,
    industry: "Real estate & multi-service business",
    summary:
      "A business website for a Uyo-based company spanning real estate, foreign-used vehicles, cooking gas refilling and picture framing, with WhatsApp enquiries throughout.",
    overview:
      "Daninter Enterprise operates several divisions from Uyo, Akwa Ibom State: real estate, foreign-used vehicle sales, cooking gas refilling and professional picture framing. Purple Aura designed, developed and optimised a single website that presents every division clearly and lets customers start a conversation on WhatsApp.",
    objectives: [
      "Bring several business divisions together under one clear, trustworthy brand online.",
      "Give each division its own place in the site’s navigation.",
      "Make it easy for customers to enquire, especially through WhatsApp.",
      "Help the business be found through search engines.",
    ],
    workCompleted: [
      "Website design and development.",
      "Navigation for each division: Real Estate, Vehicles, Gas Refilling and Picture Framing.",
      "“Featured Real Estate Holdings” section with property cards and availability requests.",
      "WhatsApp chat buttons, including a floating chat button.",
      "Search engine optimisation (SEO).",
    ],
    cover: shot("daninter-enterprise", "01-hero",
      "Daninter Enterprise website: navy hero reading “Trusted Solutions. Quality Products. Exceptional Service.” with division navigation and WhatsApp buttons."),
    gallery: [
      shot("daninter-enterprise", "02-real-estate",
        "Daninter Enterprise “Featured Real Estate Holdings” section with property cards and “Request current availability” buttons."),
    ],
    featured: true,
    order: 2,
  },
  {
    slug: "elyriq-nova",
    title: "Elyriq Nova",
    category: "business-websites",
    services: ["website-development"],
    deliverables: WEBSITE_DELIVERABLES,
    industry: "Corporate cleaning management",
    summary:
      "A corporate website for a cleaning management company serving hospitals, banks, hotels, corporate offices, government agencies and educational institutions.",
    overview:
      "Elyriq Nova manages corporate cleaning operations for organisations that cannot afford inconsistency. Purple Aura designed, developed and optimised a corporate website that speaks to the facilities and operations leaders of hospitals, banks, hotels, offices, government agencies and educational institutions.",
    objectives: [
      "Position Elyriq Nova as a dependable, enterprise-grade cleaning partner.",
      "Show clearly which sectors the company serves.",
      "Give decision-makers a direct route to start a conversation.",
      "Help the company be found through search engines.",
    ],
    workCompleted: [
      "Website design and development.",
      "Hero section: “Corporate cleaning, managed with enterprise precision.”",
      "Sectors served, presented alongside team photography.",
      "“Enterprise Trust” section.",
      "Search engine optimisation (SEO).",
    ],
    cover: shot("elyriq-nova", "01-hero",
      "Elyriq Nova website: dark hero reading “Corporate cleaning, managed with enterprise precision.”"),
    gallery: [
      shot("elyriq-nova", "02-sectors",
        "Elyriq Nova sectors served (hospitals, banks, hotels, corporate offices, government agencies, educational institutions) above team photographs."),
      shot("elyriq-nova", "03-enterprise-trust",
        "Elyriq Nova “Enterprise Trust” section: “Built for the people who carry responsibility, not just the building.”"),
    ],
    featured: true,
    order: 3,
  },
  {
    slug: "elyriq-signature",
    title: "Elyriq Signature",
    category: "business-websites",
    services: ["website-development"],
    deliverables: WEBSITE_DELIVERABLES,
    industry: "Skincare & beauty",
    summary:
      "An elegant website for a skincare brand, presenting its signature four-step skincare ritual and lip-care collection, with ordering through WhatsApp.",
    overview:
      "Elyriq Signature creates skincare and lip-care products built around a considered daily ritual. Purple Aura designed, developed and optimised a refined brand website that introduces the products, explains the four-step ritual and lets customers order directly on WhatsApp.",
    objectives: [
      "Give the brand an elegant online home that matches its products.",
      "Explain the signature skincare ritual step by step.",
      "Showcase the skincare and lip-care ranges.",
      "Make ordering simple through WhatsApp.",
      "Help the brand be found through search engines.",
    ],
    workCompleted: [
      "Website design and development.",
      "Brand hero: “Your skin, your ritual, your glow.”",
      "“The Signature Skincare Ritual” section presenting four products as steps.",
      "Lip-care collection with product cards.",
      "“Order on WhatsApp” buttons, plus Our Story, FAQ and Contact pages in the navigation.",
      "Search engine optimisation (SEO).",
    ],
    cover: shot("elyriq-signature", "01-hero",
      "Elyriq Signature website: serif headline “Your skin, your ritual, your glow.” beside a product photograph."),
    gallery: [
      shot("elyriq-signature", "02-skincare-ritual",
        "Elyriq Signature “The Signature Skincare Ritual” section showing four skincare products as numbered steps."),
      shot("elyriq-signature", "03-lip-care",
        "Elyriq Signature lip-care collection with lip gloss and lip cream product cards."),
    ],
    featured: true,
    order: 4,
  },
  {
    slug: "vaseous",
    title: "Vaseous",
    category: "ecommerce",
    services: ["website-development"],
    deliverables: ["E-commerce website development", "SEO"],
    industry: "Pre-order sourcing & retail",
    summary:
      "An e-commerce website for a China-to-Nigeria pre-order sourcing business, with shoppable categories, a how-it-works guide, WhatsApp ordering and an enquiry form.",
    overview:
      "Vaseous sources fashion, shoes, handbags and other products from China for customers in Nigeria on a pre-order basis. Purple Aura developed and optimised an e-commerce website where shoppers can browse categories, understand how pre-ordering works and place orders through WhatsApp or an enquiry form.",
    objectives: [
      "Let customers browse what Vaseous can source, by category.",
      "Explain the pre-order sourcing process clearly.",
      "Make ordering and enquiries quick through WhatsApp and a contact form.",
      "Help the store be found through search engines.",
    ],
    workCompleted: [
      "E-commerce website development.",
      "Homepage: “Your finds. Our sourcing. Your doorstep.”",
      "Product categories, including fashion, shoes and handbags.",
      "“How It Works” guide to pre-ordering.",
      "WhatsApp ordering buttons and an enquiry form on the contact page.",
      "Search engine optimisation (SEO).",
    ],
    cover: shot("vaseous", "01-hero",
      "Vaseous e-commerce website: “Your finds. Our sourcing. Your doorstep.” with fashion and footwear product images."),
    gallery: [
      shot("vaseous", "02-categories",
        "Vaseous categories page with fashion, shoes and handbags cards."),
      shot("vaseous", "03-contact",
        "Vaseous contact page with WhatsApp ordering buttons and an enquiry form."),
    ],
    featured: true,
    order: 5,
  },
  {
    slug: "the-reporter",
    title: "The Reporter Media",
    category: "blog-technical-seo",
    services: ["technical-auditing"],
    deliverables: [
      "Technical SEO assessment and optimisation",
      "Google Search Console inspection",
      "Google News feed configuration and verification",
      "Sitemap and indexing support",
      "AdSense technical readiness checks",
      "ads.txt verification",
      "Website visibility and technical diagnostics",
    ],
    industry: "Digital news publishing",
    summary:
      "Technical SEO and website optimisation for a news publisher: Search Console, Google News, indexing and AdSense checks, including finding why constantly running ads were not earning.",
    overview:
      "The Reporter Media is a digital news publisher. Ads were running constantly on its blog, but the site was not making money from them. Purple Aura carried out a technical SEO and website optimisation engagement: we audited the blog and its AdSense set-up, found where the problem lay and made sure it was resolved, alongside Search Console, Google News, indexing and ads.txt work. This was an optimisation project; Purple Aura did not build the website.",
    objectives: [
      "Find out why ads running constantly on the blog were not generating earnings.",
      "Check that the site met AdSense technical requirements.",
      "Improve the site’s technical SEO health and its visibility in Google Search and Google News.",
    ],
    workCompleted: [
      "Audited the blog page and its AdSense set-up to identify where earnings were being lost.",
      "Rectified the AdSense issue and confirmed it was resolved.",
      "Technical SEO assessment and optimisation.",
      "Google Search Console inspection.",
      "Google News feed configuration and verification.",
      "Sitemap and indexing support.",
      "ads.txt verification.",
      "Website visibility and technical diagnostics.",
    ],
    cover: shot("the-reporter", "01-news",
      "The Reporter Media news site: header with a live display ad unit and the main news category navigation.",
      { aspect: [21, 9] }),
    liveUrl: "https://thereporter.com.ng/news",
    featured: true,
    order: 6,
  },
];

export const projects: Project[] = applyProjects(defaultProjects, overrides.projects);

const byOrder = (a: Project, b: Project) =>
  (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER);

export function getAllProjects(): Project[] {
  return [...projects].sort(byOrder);
}

export function getFeaturedProjects(limit = Number.POSITIVE_INFINITY): Project[] {
  return getAllProjects()
    .filter((p) => p.featured)
    .slice(0, limit);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getProjectsByService(service: ServiceKey): Project[] {
  return getAllProjects().filter((p) => p.services.includes(service));
}

/** Cover first, then the gallery: every screenshot of a project. */
export function getProjectImages(project: Project): ImageAsset[] {
  return [project.cover, ...(project.gallery ?? [])];
}

/** Previous/next navigation for project pages. */
export function getAdjacentProjects(slug: string) {
  const list = getAllProjects();
  const i = list.findIndex((p) => p.slug === slug);
  return {
    previous: i > 0 ? list[i - 1] : undefined,
    next: i >= 0 && i < list.length - 1 ? list[i + 1] : undefined,
  };
}
