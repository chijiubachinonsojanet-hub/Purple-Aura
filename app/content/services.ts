import { applyRateCard, applyServices } from "~/lib/content-overrides";
import type { RateCardItem, Service, ServiceKey } from "~/types/content";
import { overrides } from "./overrides";

/**
 * SERVICES & RATE CARD
 *
 * Content from the Purple Aura rate card (Services & Rate Card brief).
 * Icons are mapped by key in components/services/serviceIcons.ts.
 * `contactTopic` preselects the matching option on /contact.
 */

export const servicesIntro = [
  "We help businesses and founders build, optimise and automate digital solutions that solve business problems, improve operations and support growth.",
  "Our services combine website development, custom software solutions, AI-powered product development, technical optimisation and business automation.",
];

/** Code defaults. Pages use `services`, which includes edits published from the admin. */
export const defaultServices: Service[] = [
  {
    key: "website-development",
    name: "Website Development",
    summary:
      "Professional, responsive websites that present your business clearly, build credibility and make it easy for visitors to get in touch.",
    deliverables: [],
    contactTopic: "new-website",
  },
  {
    key: "custom-applications",
    name: "Custom Application Development",
    summary:
      "We develop custom digital applications tailored to business processes, customer needs and operational requirements.",
    deliverables: [
      "Custom business applications",
      "E-commerce applications",
      "SaaS product development",
      "Customer and vendor portals",
      "Admin dashboards",
      "User authentication and management",
      "Database integration",
      "API integration",
      "Custom business tools",
      "Application testing and deployment",
    ],
    pricing: "Project-based",
    pricingNote:
      "Every project begins with requirements gathering and technical planning before a quotation is provided.",
    contactTopic: "custom-solution",
  },
  {
    key: "technical-auditing",
    name: "Website & Blog Technical Auditing",
    summary:
      "Detailed technical assessments that identify the issues affecting your website’s performance, search visibility and monetisation, with clear recommendations.",
    deliverables: [],
    notes: [
      "Audit fees cover assessment and reporting. Implementation and extensive technical corrections are quoted separately.",
      "AdSense approval, account reinstatement, earnings and withdrawals cannot be guaranteed.",
    ],
    contactTopic: "improve-website",
  },
  {
    key: "business-automation",
    name: "Business Automation & Digital Systems",
    summary:
      "We help businesses simplify repetitive processes and improve operational efficiency through connected digital systems.",
    deliverables: [
      "Business workflow automation",
      "Website form automation",
      "Google Sheets integrations",
      "Automated email notifications",
      "Customer enquiry management",
      "Data collection and management systems",
      "Customer onboarding workflows",
      "Third-party software integrations",
      "Custom operational solutions",
    ],
    pricing: "Custom quotation",
    pricingNote: "Each automation is scoped around your existing tools and processes before a quotation is provided.",
    contactTopic: "custom-solution",
  },
  {
    key: "additional-services",
    name: "Additional Digital Services",
    summary:
      "Specialist technical support to improve, maintain and extend your website and digital systems.",
    deliverables: [
      "Technical SEO implementation",
      "Website speed optimisation",
      "Website redesign",
      "Website maintenance",
      "Search engine indexing support",
      "Sitemap configuration",
      "Google AdSense technical setup support",
      "Digital systems integration",
    ],
    pricing: "Scope-based",
    pricingNote: "Pricing depends on project scope and requirements.",
    contactTopic: "improve-website",
  },
];

export const services: Service[] = applyServices(defaultServices, overrides.services);

export const serviceByKey = Object.fromEntries(
  services.map((s) => [s.key, s]),
) as Record<ServiceKey, Service>;

/** Packages with published prices (USD). */
export const defaultRateCard: RateCardItem[] = [
  {
    id: "essential-website",
    service: "website-development",
    name: "Essential Website",
    description: "A professional online presence for individuals, professionals and businesses.",
    price: { amount: 200, currency: "USD", basis: "fixed" },
    inclusions: [
      "Up to 5 standard website pages",
      "Professional website design and development",
      "Mobile-responsive layout",
      "Contact form integration",
      "Social media integration",
      "Basic on-page SEO",
      "SSL configuration",
      "Google Analytics integration",
      "Website deployment and launch",
      "Basic security configuration",
      "Website handover",
    ],
  },
  {
    id: "business-website",
    service: "website-development",
    name: "Business Website",
    description:
      "A professionally structured business website designed to establish credibility, showcase services, attract potential customers and streamline client enquiries and consultation bookings.",
    price: { amount: 500, currency: "USD", basis: "fixed" },
    highlighted: true,
    highlightLabel: "Complete business package",
    inclusions: [
      "Up to 10 core website pages",
      "Custom website design and development",
      "Responsive layouts for mobile, tablet and desktop",
      "Professional homepage and service presentation",
      "About, Services, Contact and other relevant business pages",
      "Custom enquiry and lead-generation forms",
      "Discovery call booking functionality",
      "Calendar integration for appointment scheduling",
      "Booking confirmation and notification setup",
      "Email integration",
      "Google Sheets lead management, where required",
      "Advanced on-page SEO configuration",
      "XML sitemap configuration",
      "Google Search Console setup",
      "Google Analytics integration",
      "SSL configuration",
      "Website performance optimisation",
      "Security configuration",
      "Strategic call-to-action placement",
      "Website functionality testing and quality assurance",
      "Deployment and launch",
      "30 days of post-launch technical maintenance",
    ],
    extra: {
      title: "Client journey integration",
      body: "The website will be structured to guide visitors from discovering the business to exploring its services, submitting enquiries and booking discovery calls.",
    },
    notes: [
      "Consultations, proposals, quotations and payment arrangements are handled directly by the business.",
      "Third-party calendar subscriptions, domain registration, hosting and other external service fees are separate unless expressly included in the project quotation.",
    ],
  },
  {
    id: "website-technical-audit",
    service: "technical-auditing",
    name: "Website Technical Audit",
    description:
      "A detailed assessment to identify technical issues affecting website performance, accessibility and search visibility.",
    price: { amount: 200, currency: "USD", basis: "from" },
    inclusionsTitle: "Includes",
    inclusions: [
      "Website health assessment",
      "Technical SEO review",
      "Broken link checks",
      "Metadata assessment",
      "Sitemap inspection",
      "Robots.txt assessment",
      "Google indexing diagnostics",
      "Mobile responsiveness review",
      "Website performance assessment",
      "Technical recommendations",
    ],
  },
  {
    id: "adsense-monetisation-audit",
    service: "technical-auditing",
    name: "Google AdSense & Blog Monetisation Audit",
    description:
      "For publishers and blog owners experiencing technical, indexing or monetisation-related challenges.",
    price: { amount: 200, currency: "USD", basis: "from" },
    inclusionsTitle: "Includes",
    inclusions: [
      "AdSense website readiness assessment",
      "ads.txt verification",
      "Google Search Console inspection",
      "Sitemap accessibility checks",
      "Crawling and indexing diagnostics",
      "Website structure assessment",
      "Metadata and technical SEO review",
      "Content and policy-readiness observations",
      "Identification of potential technical blockers",
      "Detailed audit findings and recommendations",
    ],
  },
];

/** Rate card as published: replaced entirely when edited in the admin. */
export const rateCard: RateCardItem[] = applyRateCard(defaultRateCard, overrides.rateCard);

/** Payment & project terms. */
export const projectTerms = {
  deposit: 70,
  balance: 30,
  items: [
    "A 70% deposit is required before project commencement.",
    "The remaining 30% is payable before final handover or launch.",
    "Additional features outside the agreed project scope attract additional charges.",
    "Project timelines are communicated and agreed before commencement.",
    "Domain registration, hosting and third-party subscription fees are separate unless expressly included in the quotation.",
    "Maintenance coverage applies according to the selected package.",
  ],
};

/** One-line pricing summary per service, for the overview strip. */
export function servicePriceSummary(service: Service): string {
  const items = rateCard.filter((r) => r.service === service.key && r.price);
  if (items.length === 0) return service.pricing ?? "Priced on request";
  const min = Math.min(...items.map((r) => r.price!.amount));
  const currency = items[0]!.price!.currency;
  const amount = new Intl.NumberFormat("en-GB", {
    style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0,
  }).format(min);
  return `From ${amount}`;
}
