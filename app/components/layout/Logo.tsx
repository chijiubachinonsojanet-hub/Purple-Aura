import { Link } from "react-router";
import { cn } from "~/lib/cn";

/**
 * TEMPORARY TYPOGRAPHIC WORDMARK.
 * Replace the inner markup with the supplied logo (SVG preferred) when
 * brand assets arrive; keep the Link and aria-label.
 */
export function Logo({ inverse, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Purple Aura — home"
      className={cn("group inline-flex items-baseline gap-2", className)}
    >
      <span
        className={cn(
          "font-display text-[1.4rem] leading-none tracking-[0.14em] uppercase",
          inverse ? "text-ivory-50" : "text-aura-800",
        )}
      >
        Purple
      </span>
      <span
        className={cn(
          "font-display text-[1.4rem] leading-none tracking-[0.14em] uppercase italic",
          inverse ? "text-gold-300" : "text-gold-500",
        )}
      >
        Aura
      </span>
    </Link>
  );
}
