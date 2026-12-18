/**
 * Admin UI primitives. Same tokens as the public site (app/app.css), tuned
 * for a denser, data-first interface: smaller type, tighter spacing.
 */
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Link } from "react-router";
import { LoaderCircle, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "~/lib/cn";
import { STATUS_META, type EnquiryStatus } from "./api";

/* ------------------------------------------------------------- page header */

export function AdminPageHeader({
  eyebrow, title, description, actions,
}: { eyebrow: string; title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-col gap-5 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="flex items-center gap-3 text-eyebrow font-semibold text-gold-700 uppercase">
          <span aria-hidden className="h-px w-6 bg-gold-500" />
          {eyebrow}
        </p>
        <h1 className="mt-4 text-display-3">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[0.9375rem] text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/* ------------------------------------------------------------------ panel */

export function Panel({
  title, description, action, children, className, bodyClassName,
}: {
  title?: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode;
  className?: string; bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-lg border border-line bg-ivory-50 shadow-hairline", className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 md:px-6">
          <div className="min-w-0">
            {title && <h2 className="font-sans text-[0.9375rem] font-semibold text-ink-900">{title}</h2>}
            {description && <p className="mt-0.5 text-[0.8125rem] text-ink-500">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn("p-5 md:p-6", bodyClassName)}>{children}</div>
    </section>
  );
}

/* -------------------------------------------------------------- stat tile */

export function StatTile({
  label, value, detail, icon: Icon, accent = false,
}: { label: string; value: ReactNode; detail?: ReactNode; icon: LucideIcon; accent?: boolean }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border p-5",
        accent ? "border-aura-800 bg-aura-900 text-ivory-50" : "border-line bg-ivory-50 shadow-hairline",
      )}
    >
      {accent && (
        <span aria-hidden className="pointer-events-none absolute -top-16 -right-10 size-44 rounded-full bg-aura-500/40 blur-3xl" />
      )}
      <div className="relative flex items-center justify-between gap-3">
        <p className={cn("text-[0.8125rem] font-semibold", accent ? "text-aura-200" : "text-ink-500")}>{label}</p>
        <span
          className={cn(
            "grid size-8 place-items-center rounded-md",
            accent ? "bg-white/10 text-gold-300" : "bg-aura-50 text-aura-600",
          )}
        >
          <Icon aria-hidden className="size-4" />
        </span>
      </div>
      <p className={cn("relative mt-4 font-display text-[2.5rem] leading-none tracking-tight tabular-nums", accent ? "text-ivory-50" : "text-ink-900")}>
        {value}
      </p>
      {detail && <p className={cn("relative mt-2 text-[0.8125rem]", accent ? "text-aura-200" : "text-ink-500")}>{detail}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ badges */

export function StatusBadge({ status, className }: { status: EnquiryStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", meta.className, className)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "aura" }) {
  const tones = {
    neutral: "bg-ivory-200 text-ink-700",
    good: "bg-success/10 text-success",
    warn: "bg-gold-200 text-gold-700",
    bad: "bg-error/10 text-error",
    aura: "bg-aura-100 text-aura-800",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

/* ----------------------------------------------------------------- buttons */

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "inverse";
type BtnSize = "sm" | "md";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-[background-color,color,border-color,box-shadow] duration-200 ease-aura disabled:pointer-events-none disabled:opacity-50";
const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-aura-700 text-ivory-50 shadow-soft hover:bg-aura-800",
  secondary: "border border-line bg-ivory-50 text-ink-700 hover:border-aura-200 hover:bg-aura-50 hover:text-aura-800",
  ghost: "text-ink-500 hover:bg-aura-50 hover:text-aura-800",
  danger: "border border-error/25 bg-ivory-50 text-error hover:border-error hover:bg-error/5",
  inverse: "bg-ivory-50 text-aura-900 hover:bg-gold-200",
};
const btnSizes: Record<BtnSize, string> = { sm: "h-8 px-3 text-[0.8125rem]", md: "h-10 px-4 text-sm" };

export function adminButtonClass(variant: BtnVariant = "secondary", size: BtnSize = "md", className?: string) {
  return cn(btnBase, btnVariants[variant], btnSizes[size], className);
}

export function AdminButton({
  variant = "secondary", size = "md", icon: Icon, loading, className, children, type = "button", ...props
}: ComponentPropsWithoutRef<"button"> & { variant?: BtnVariant; size?: BtnSize; icon?: LucideIcon; loading?: boolean }) {
  return (
    <button type={type} className={adminButtonClass(variant, size, className)} disabled={loading || props.disabled} {...props}>
      {loading ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : Icon && <Icon aria-hidden className="size-4" />}
      {children}
    </button>
  );
}

export function AdminLinkButton({
  to, variant = "secondary", size = "md", icon: Icon, className, children, external,
}: { to: string; variant?: BtnVariant; size?: BtnSize; icon?: LucideIcon; className?: string; children: ReactNode; external?: boolean }) {
  const content = <>{Icon && <Icon aria-hidden className="size-4" />}{children}</>;
  const classes = adminButtonClass(variant, size, className);
  return external ? (
    <a href={to} target="_blank" rel="noopener noreferrer" className={classes}>{content}</a>
  ) : (
    <Link to={to} className={classes}>{content}</Link>
  );
}

/* ------------------------------------------------------------ empty states */

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-aura-50 text-aura-500">
        <Icon aria-hidden className="size-5" />
      </span>
      <p className="mt-4 font-display text-xl text-ink-900">{title}</p>
      {children && <div className="mt-1.5 max-w-sm text-sm text-ink-500">{children}</div>}
    </div>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-sm text-ink-500">
      <LoaderCircle aria-hidden className="size-5 animate-spin text-aura-500" />
      {label}
    </div>
  );
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-center gap-3 rounded-lg border border-error/25 bg-error/5 px-4 py-3 text-sm text-error">
      <TriangleAlert aria-hidden className="size-4 shrink-0" />
      {message}
    </div>
  );
}
