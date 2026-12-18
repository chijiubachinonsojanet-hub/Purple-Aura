import { createContext, useContext } from "react";
import type { Enquiry, SystemStatus } from "./api";

export interface AdminState {
  /** `null` until the first load finishes. */
  enquiries: Enquiry[] | null;
  status: SystemStatus | null;
  loadError: string | null;
  lastLoaded: number | null;
  refreshing: boolean;
  refresh: () => Promise<void>;
  update: (id: string, changes: Partial<Pick<Enquiry, "status" | "notes">>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  notify: (message: string, tone?: "success" | "error") => void;
  signOut: () => Promise<void>;
}

export const AdminContext = createContext<AdminState | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside the admin layout");
  return ctx;
}
