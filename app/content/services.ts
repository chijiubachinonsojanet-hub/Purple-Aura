import type { RateCardItem, Service, ServiceKey } from "~/types/content";

/**
 * SERVICE LINES
 *
 * Names are Purple Aura's own (Batch 2 brief). Summaries are DRAFT copy:
 * review before launch. `deliverables` stay empty until confirmed.
 * Icons are mapped by key in components/services/serviceIcons.ts.
 */
export const services: Service[] = [
  {
    key: "website-development",
    name: "Website Development",
    summary:
      "Professional, responsive websites that present your business clearly, load quickly and make it easy for visitors to get in touch.",
    deliverables: [],
  },
  {
    key: "custom-applications",
    name: "Custom Application Development",
    summary:
      "Web applications and internal tools built around the way your business works, including AI-powered features where they add real value.",
    deliverables: [],
  },
  {
    key: "technical-auditing",
    name: "Website & Blog Technical Auditing",
    summary:
      "Structured reviews of performance, SEO, accessibility and technical health, with clear, prioritised recommendations.",
    deliverables: [],
  },
  {
    key: "business-automation",
    name: "Business Automation & Digital Systems",
    summary:
      "Connecting your tools and automating repetitive tasks, so your team spends less time on manual work and more on the business.",
    deliverables: [],
  },
  {
    key: "additional-services",
    name: "Additional Digital Services",
    summary:
      "Further digital support tailored to your business. Talk to us about requirements that sit outside our core services.",
    deliverables: [],
  },
];

export const serviceByKey = Object.fromEntries(
  services.map((s) => [s.key, s]),
) as Record<ServiceKey, Service>;

/**
 * RATE CARD
 *
 * Empty until real pricing is supplied. Do not add estimated prices.
 * Example shape:
 *
 * {
 *   id: "web-starter",
 *   service: "website-development",
 *   name: "Starter Website",
 *   description: "…",
 *   inclusions: ["…", "…"],
 *   price: { amount: 0, currency: "USD", basis: "from" },
 *   timeline: "…",
 * },
 */
export const rateCard: RateCardItem[] = [];
