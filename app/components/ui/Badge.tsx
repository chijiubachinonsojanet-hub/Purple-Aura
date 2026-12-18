import type { ReactNode } from "react";
import { cn } from "~/lib/cn";

type Tone = "lavender" | "gold" | "outline";

const tones: Record<Tone, string> = {
  lavender: "bg-aura-100 text-aura-800",
  gold: "bg-gold-200 text-gold-700",
  outline: "border border-line text-ink-500",
};

/** Small label for service tags, technologies and statuses. */
export function Badge({
  children,
  tone = "lavender",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
