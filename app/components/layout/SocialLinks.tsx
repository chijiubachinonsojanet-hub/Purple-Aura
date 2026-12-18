import type { ReactElement, SVGProps } from "react";
import { site, type SocialKey } from "~/config/site";
import { cn } from "~/lib/cn";

/**
 * Line-style social icons drawn to match lucide's 24px / 1.5 stroke grid
 * (lucide no longer ships brand marks).
 */
const paths: Record<SocialKey, (p: SVGProps<SVGSVGElement>) => ReactElement> = {
  linkedin: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  ),
  instagram: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  ),
  facebook: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  x: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <path d="M4 4l11.7 16H20L8.3 4z" />
      <path d="M4 20l6.8-6.8M13.2 10.8L20 4" />
    </svg>
  ),
  github: (p) => (
    <svg viewBox="0 0 24 24" {...p}>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  ),
};

const labels: Record<SocialKey, string> = {
  linkedin: "LinkedIn",
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X (Twitter)",
  github: "GitHub",
};

const order: SocialKey[] = ["linkedin", "facebook", "instagram", "x", "github"];

/** Social profile links. Only profiles with a URL in site.ts are shown. */
export function SocialLinks({ inverse, className }: { inverse?: boolean; className?: string }) {
  const iconProps: SVGProps<SVGSVGElement> = {
    className: "size-4.5",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const active = order.filter((key) => site.social[key]);
  if (active.length === 0) return null;

  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {active.map((key) => {
        const Icon = paths[key];
        return (
          <li key={key}>
            <a
              href={site.social[key]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${labels[key]} (opens in a new tab)`}
              title={labels[key]}
              className={cn(
                "inline-flex size-10 items-center justify-center rounded-full border transition-colors duration-300",
                inverse
                  ? "border-line-dark text-aura-200 hover:border-gold-300 hover:text-gold-200"
                  : "border-line text-ink-500 hover:border-aura-700 hover:text-aura-700",
              )}
            >
              <Icon {...iconProps} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
