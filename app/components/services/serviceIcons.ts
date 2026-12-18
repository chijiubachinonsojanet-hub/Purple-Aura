import { AppWindow, Layers, MonitorSmartphone, ScanSearch, Workflow, type LucideIcon } from "lucide-react";
import type { ServiceKey } from "~/types/content";

/** One line icon per service, kept out of the content data on purpose. */
export const serviceIcons: Record<ServiceKey, LucideIcon> = {
  "website-development": MonitorSmartphone,
  "custom-applications": AppWindow,
  "technical-auditing": ScanSearch,
  "business-automation": Workflow,
  "additional-services": Layers,
};
