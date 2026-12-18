import type { ReactNode } from "react";
import { cn } from "~/lib/cn";

interface EyebrowProps {
  children: ReactNode;
  /** Use on purple backgrounds. */
  inverse?: boolean;
  className?: string;
}

/** Small uppercase label above headings, preceded by a champagne-gold rule. */
export function Eyebrow({ children, inverse, className }: EyebrowProps) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-eyebrow font-semibold uppercase",
        inverse ? "text-gold-300" : "text-gold-700",
        className,
      )}
    >
      <span aria-hidden className="h-px w-8 bg-gold-500" />
      {children}
    </p>
  );
}
