/**
 * Launch checklist: derived from the site's content, so it stays accurate
 * as details are filled in. `section` names the admin section where each item
 * is edited (Content › Site details, Services or Projects).
 */
import { site as builtSite, type SiteConfig } from "~/config/site";
import { projects as builtProjects } from "~/content/projects";
import { rateCard as builtRateCard, services as builtServices } from "~/content/services";
import type { Project, RateCardItem, Service } from "~/types/content";

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  detail: string;
  /** Admin section where it is edited. */
  section: "Site details" | "Services" | "Pricing" | "Projects";
  optional?: boolean;
}

interface Content { site: SiteConfig; services: Service[]; rateCard: RateCardItem[]; projects: Project[] }

/** Defaults to the content this admin bundle was built with; pass live or draft content to check that instead. */
export function launchChecklist(
  { site, services, rateCard, projects }: Content = { site: builtSite, services: builtServices, rateCard: builtRateCard, projects: builtProjects },
): ChecklistItem[] {
  const withDeliverables = services.filter((s) => s.deliverables.length > 0).length;
  const socials = Object.values(site.social).filter(Boolean).length;
  return [
    { id: "domain", label: "Production domain", done: !!site.url, section: "Site details",
      detail: site.url || "Needed for canonical links and social previews." },
    { id: "email", label: "Contact email", done: !!site.contact.email, section: "Site details",
      detail: site.contact.email ? "Shown on the Contact page and footer." : "Not set." },
    { id: "phone", label: "Phone number", done: !!site.contact.phone, section: "Site details",
      detail: site.contact.phone || "Not set. Use international format, e.g. +234 …" },
    { id: "booking", label: "Discovery call booking link", done: !!site.discoveryCallUrl, section: "Site details",
      detail: site.discoveryCallUrl || "Calendly, Cal.com or similar." },
    { id: "founder", label: "Founder name and role", done: !!(site.founder.name && site.founder.role), section: "Site details",
      detail: site.founder.name ? `${site.founder.name}${site.founder.role ? `, ${site.founder.role}` : ""}` : "Shown on the home and Contact pages." },
    { id: "og", label: "Social share image", done: !!site.ogImage, section: "Site details",
      detail: site.ogImage || "1200 × 630 image for links shared on social media." },
    { id: "socials", label: "Social profiles", done: socials > 0, section: "Site details",
      detail: `${socials} linked` },
    { id: "pricing", label: "Rate card prices", done: rateCard.length > 0, section: "Pricing",
      detail: rateCard.length ? `${rateCard.length} packages listed` : "No packages yet: services show “Priced on request”." },
    { id: "deliverables", label: "Service deliverables", done: withDeliverables === services.length, section: "Services",
      detail: `${withDeliverables} of ${services.length} services confirmed` },
    { id: "projects", label: "Portfolio projects", done: projects.length > 0, section: "Projects",
      detail: `${projects.length} published` },
    { id: "location", label: "Location", done: !!site.contact.location, optional: true, section: "Site details",
      detail: site.contact.location || "Optional: city and country." },
  ];
}
