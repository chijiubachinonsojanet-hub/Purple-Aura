import type { ComponentPropsWithoutRef } from "react";
import { cn } from "~/lib/cn";

interface CardProps extends ComponentPropsWithoutRef<"div"> {
  /** Lift and reveal a gold top rule on hover. Use for clickable cards. */
  interactive?: boolean;
  padding?: "none" | "md" | "lg";
}

const paddings = { none: "", md: "p-6 md:p-7", lg: "p-8 md:p-10" } as const;

/**
 * Base surface for services, rate-card items, projects and info blocks.
 * Hairline border plus a soft shadow: avoids heavy drop shadows and glass effects.
 */
export function Card({ interactive, padding = "md", className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "relative rounded-lg border border-line bg-ivory-50",
        paddings[padding],
        interactive &&
          "transition-[transform,box-shadow,border-color] duration-500 ease-aura hover:-translate-y-1 hover:border-aura-200 hover:shadow-lift before:absolute before:inset-x-8 before:top-0 before:h-px before:origin-left before:scale-x-0 before:bg-gold-500 before:transition-transform before:duration-500 before:ease-aura hover:before:scale-x-100",
        className,
      )}
      {...props}
    />
  );
}
