import type { ReactNode } from "react";
import { cn } from "~/lib/cn";
import { Eyebrow } from "./Eyebrow";

interface SectionHeadingProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  /** Heading level. Pages own their single h1 via PageHeader/Hero. */
  as?: "h2" | "h3";
  inverse?: boolean;
  className?: string;
}

/** Eyebrow + heading + optional intro paragraph, used to open sections. */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  as: Heading = "h2",
  inverse,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center [&>p:first-child]:justify-center",
        className,
      )}
    >
      {eyebrow && <Eyebrow inverse={inverse}>{eyebrow}</Eyebrow>}
      <Heading
        className={cn(
          "text-display-2",
          eyebrow && "mt-5",
          inverse ? "text-ivory-50" : "text-ink-900",
        )}
      >
        {title}
      </Heading>
      {intro && (
        <p className={cn("mt-6 text-lead", inverse ? "text-aura-200" : "text-ink-500")}>
          {intro}
        </p>
      )}
    </div>
  );
}
