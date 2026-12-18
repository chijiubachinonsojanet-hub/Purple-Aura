import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router";
import {
  ArrowUpRight, CircleCheck, CircleX, Inbox, LayoutDashboard, LayoutGrid, LogOut, Menu, RefreshCw, ServerCog, X,
} from "lucide-react";
import { cn } from "~/lib/cn";
import { timeAgo } from "./api";
import { useAdmin } from "./context";
import { BrandMark } from "./LoginScreen";

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/enquiries", label: "Enquiries", icon: Inbox, badge: "new" as const },
  { to: "/admin/content", label: "Content", icon: LayoutGrid },
  { to: "/admin/system", label: "System", icon: ServerCog },
];

export interface Toast { id: number; message: string; tone: "success" | "error" }

export function AdminShell({ children, toasts, dismissToast }: { children: ReactNode; toasts: Toast[]; dismissToast: (id: number) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className="min-h-dvh bg-ivory-100 lg:pl-64">
      <a href="#admin-main" className="sr-only z-[60] rounded-full bg-aura-700 px-5 py-3 text-sm font-semibold text-ivory-50 focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip to content
      </a>

      {/* Sidebar: fixed on large screens, a drawer below that. */}
      <div
        aria-hidden
        onClick={() => setMenuOpen(false)}
        className={cn("fixed inset-0 z-40 bg-aura-950/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden", menuOpen ? "opacity-100" : "pointer-events-none opacity-0")}
      />
      <aside
        id="admin-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-hidden bg-aura-950 text-ivory-50 transition-[transform,visibility] duration-300 ease-aura lg:visible lg:translate-x-0",
          menuOpen ? "visible translate-x-0 shadow-lift" : "invisible -translate-x-full",
        )}
      >
        <span aria-hidden className="pointer-events-none absolute -top-32 -left-24 size-80 rounded-full bg-aura-600/35 blur-[90px]" />
        <div className="relative flex h-16 items-center justify-between pr-3 pl-6">
          <Link to="/admin" aria-label="Admin overview"><BrandMark compact /></Link>
          <button type="button" onClick={() => setMenuOpen(false)} className="grid size-9 place-items-center rounded-md text-aura-200 hover:bg-white/10 lg:hidden" aria-label="Close menu">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <SidebarNav />
        <SidebarFooter />
      </aside>

      <TopBar onMenu={() => setMenuOpen(true)} menuOpen={menuOpen} />

      <main id="admin-main" className="mx-auto w-full max-w-[90rem] px-4 pt-8 pb-20 sm:px-6 lg:px-10 lg:pt-10">
        {children}
      </main>

      <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto flex animate-fade-in items-start gap-3 rounded-lg bg-aura-950 px-4 py-3 text-sm text-ivory-50 shadow-lift">
            {t.tone === "success"
              ? <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-300" />
              : <CircleX aria-hidden className="mt-0.5 size-4 shrink-0 text-[#f0a3a3]" />}
            <p className="flex-1">{t.message}</p>
            <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="text-aura-300 hover:text-ivory-50">
              <X aria-hidden className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SidebarNav() {
  const { enquiries } = useAdmin();
  const newCount = enquiries?.filter((e) => e.status === "new").length ?? 0;
  return (
    <nav aria-label="Admin" className="relative mt-4 flex-1 px-3">
      <p className="px-3 pb-2 text-[0.6875rem] font-semibold tracking-[0.16em] text-aura-300/80 uppercase">Workspace</p>
      <ul className="space-y-1">
        {NAV.map(({ to, label, icon: Icon, end, badge }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "group relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors duration-200",
                  isActive ? "bg-white/10 text-ivory-50" : "text-aura-200 hover:bg-white/5 hover:text-ivory-50",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span aria-hidden className={cn("absolute inset-y-2 left-0 w-0.5 rounded-full bg-gold-400 transition-opacity", isActive ? "opacity-100" : "opacity-0")} />
                  <Icon aria-hidden className={cn("size-[1.125rem]", isActive ? "text-gold-300" : "text-aura-300 group-hover:text-aura-200")} />
                  {label}
                  {badge && newCount > 0 && (
                    <span className="ml-auto rounded-full bg-gold-400 px-2 py-px text-[0.6875rem] font-bold text-aura-950 tabular-nums">
                      {newCount}
                      <span className="sr-only"> new</span>
                    </span>
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SidebarFooter() {
  const { signOut } = useAdmin();
  return (
    <div className="relative space-y-1 border-t border-line-dark p-3">
      <a href="/" target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-aura-200 hover:bg-white/5 hover:text-ivory-50">
        <ArrowUpRight aria-hidden className="size-[1.125rem] text-aura-300" />
        View website
      </a>
      <button type="button" onClick={() => void signOut()} className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-aura-200 hover:bg-white/5 hover:text-ivory-50">
        <LogOut aria-hidden className="size-[1.125rem] text-aura-300" />
        Sign out
      </button>
    </div>
  );
}

function TopBar({ onMenu, menuOpen }: { onMenu: () => void; menuOpen: boolean }) {
  const { refresh, refreshing, lastLoaded } = useAdmin();
  const { pathname } = useLocation();
  const current = NAV.find((n) => (n.end ? pathname.replace(/\/$/, "") === n.to : pathname.startsWith(n.to)));
  // Re-render every 30s so "Updated …" stays accurate.
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30_000); return () => clearInterval(t); }, []);

  return (
    <div className="sticky top-0 z-30 border-b border-line bg-ivory-100/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          className="grid size-10 place-items-center rounded-md text-ink-700 hover:bg-aura-50 lg:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>
        <p className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-ink-500 sm:inline">Admin</span>
          <span aria-hidden className="hidden text-ink-300 sm:inline">/</span>
          <span className="truncate font-semibold text-ink-900">{current?.label ?? "Admin"}</span>
        </p>
        <div className="ml-auto flex items-center gap-3">
          {lastLoaded && (
            <span className="hidden text-xs text-ink-500 sm:inline">Updated {timeAgo(new Date(lastLoaded).toISOString()).toLowerCase()}</span>
          )}
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-line bg-ivory-50 px-3 text-[0.8125rem] font-semibold text-ink-700 hover:border-aura-200 hover:text-aura-800 disabled:opacity-60"
          >
            <RefreshCw aria-hidden className={cn("size-3.5", refreshing && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
}
