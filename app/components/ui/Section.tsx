import type { ComponentPropsWithoutRef } from "react";
import { cn } from "~/lib/cn";
import { Container } from "./Container";

export type SectionTone = "ivory" | "white" | "lavender" | "aura";

const tones: Record<SectionTone, string> = {
  ivory: "bg-ivory-100",
  white: "bg-ivory-50",
  lavender: "bg-aura-50",
  // Dark sections: children should use inverse text/button styles.
  aura: "bg-aura-900 text-ivory-100 [&_h2]:text-ivory-50 [&_h3]:text-ivory-50",
};

const spacing = {
  sm: "py-14 md:py-16",
  md: "py-20 md:py-28",
  lg: "py-24 md:py-32 lg:py-40",
} as const;

interface SectionProps extends ComponentPropsWithoutRef<"section"> {
  tone?: SectionTone;
  spacing?: keyof typeof spacing;
  /** Wrap children in a Container (default true). */
  contained?: boolean;
}

/**
 * Vertical rhythm for every page section. Using this everywhere keeps
 * spacing and background changes consistent across the site.
 */
export function Section({
  tone = "ivory",
  spacing: space = "md",
  contained = true,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section className={cn(tones[tone], spacing[space], className)} {...props}>
      {contained ? <Container>{children}</Container> : children}
    </section>
  );
}
