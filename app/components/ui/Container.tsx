import type { ComponentPropsWithoutRef } from "react";
import { cn } from "~/lib/cn";

interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  /** "site" (default) for page layout; "prose" for long-form reading width. */
  size?: "site" | "prose";
}

/** Horizontally centred content column with consistent side padding. */
export function Container({ size = "site", className, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 sm:px-8 lg:px-10",
        size === "site" ? "max-w-site" : "max-w-prose",
        className,
      )}
      {...props}
    />
  );
}
