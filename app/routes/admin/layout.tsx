import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Outlet } from "react-router";
import { LoaderCircle, WifiOff } from "lucide-react";
import { adminApi, ApiError, type Enquiry, type SystemStatus } from "~/components/admin/api";
import { AdminShell, type Toast } from "~/components/admin/AdminShell";
import { AdminContext, type AdminState } from "~/components/admin/context";
import { AuthLayout, LoginScreen, SetupScreen } from "~/components/admin/LoginScreen";
import { AdminButton } from "~/components/admin/ui";

export const meta = () => [
  { title: "Admin | Purple Aura" },
  { name: "robots", content: "noindex, nofollow" },
];

type Phase = "checking" | "unconfigured" | "login" | "offline" | "ready";

/**
 * /admin: signed-in shell for the admin pages. The page itself is static;
 * everything comes from the admin API (server/admin.mjs) after sign-in.
 */
export default function AdminLayout() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastLoaded, setLastLoaded] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const notify = useCallback((message: string, tone: "success" | "error" = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  /** Any 401 means the session ended: back to sign-in. */
  const handleError = useCallback((err: unknown, fallback: string) => {
    if (err instanceof ApiError && err.status === 401) {
      setPhase("login");
      return;
    }
    notify(err instanceof Error ? err.message : fallback, "error");
  }, [notify]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const [list, sys] = await Promise.all([adminApi.enquiries(), adminApi.status()]);
      setEnquiries(list);
      setStatus(sys);
      setLoadError(null);
      setLastLoaded(Date.now());
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setPhase("login");
      else setLoadError(err instanceof Error ? err.message : "Could not load data.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    setPhase("checking");
    try {
      const s = await adminApi.session();
      setPhase(!s.configured ? "unconfigured" : s.authenticated ? "ready" : "login");
    } catch {
      setPhase("offline");
    }
  }, []);

  useEffect(() => { void checkSession(); }, [checkSession]);
  useEffect(() => { if (phase === "ready") void refresh(); }, [phase, refresh]);

  // Pick up new enquiries while the tab is open.
  useEffect(() => {
    if (phase !== "ready") return;
    const t = setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 60_000);
    return () => clearInterval(t);
  }, [phase, refresh]);

  const update = useCallback<AdminState["update"]>(async (id, changes) => {
    try {
      const updated = await adminApi.update(id, changes);
      setEnquiries((list) => list?.map((e) => (e.id === id ? updated : e)) ?? null);
      return true;
    } catch (err) {
      handleError(err, "Could not save the change.");
      return false;
    }
  }, [handleError]);

  const remove = useCallback<AdminState["remove"]>(async (id) => {
    try {
      await adminApi.remove(id);
      setEnquiries((list) => list?.filter((e) => e.id !== id) ?? null);
      return true;
    } catch (err) {
      handleError(err, "Could not delete the enquiry.");
      return false;
    }
  }, [handleError]);

  const signOut = useCallback(async () => {
    await adminApi.logout().catch(() => {});
    setEnquiries(null);
    setStatus(null);
    setPhase("login");
  }, []);

  const value = useMemo<AdminState>(
    () => ({ enquiries, status, loadError, lastLoaded, refreshing, refresh, update, remove, notify, signOut }),
    [enquiries, status, loadError, lastLoaded, refreshing, refresh, update, remove, notify, signOut],
  );

  if (phase === "checking") {
    return (
      <AuthLayout>
        <div role="status" className="flex items-center gap-3 text-sm text-ink-500">
          <LoaderCircle aria-hidden className="size-5 animate-spin text-aura-500" />
          Checking your session…
        </div>
      </AuthLayout>
    );
  }
  if (phase === "unconfigured") return <SetupScreen />;
  if (phase === "login") return <LoginScreen onSignedIn={() => setPhase("ready")} />;
  if (phase === "offline") {
    return (
      <AuthLayout>
        <span className="grid size-11 place-items-center rounded-full bg-error/10 text-error">
          <WifiOff aria-hidden className="size-5" />
        </span>
        <h2 className="mt-6 text-display-4">The admin service is not reachable</h2>
        <p className="mt-3 text-sm text-ink-500">
          The API server did not respond. If you are running the site locally, start it with{" "}
          <code className="rounded bg-aura-50 px-1.5 py-0.5 text-[0.8125rem] text-aura-800">docker compose up -d</code>.
        </p>
        <AdminButton variant="primary" className="mt-8" onClick={() => void checkSession()}>Try again</AdminButton>
      </AuthLayout>
    );
  }

  return (
    <AdminContext.Provider value={value}>
      <AdminShell toasts={toasts} dismissToast={(id) => setToasts((t) => t.filter((x) => x.id !== id))}>
        <Outlet />
      </AdminShell>
    </AdminContext.Provider>
  );
}
