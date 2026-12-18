import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "~/lib/cn";
import { isExternalUrl, isProtocolUrl } from "~/lib/format";

type Variant = "primary" | "secondary" | "text" | "inverse" | "inverse-outline";
type Size = "md" | "lg";

const base =
  "group/btn inline-flex items-center justify-center gap-2 font-sans font-semibold tracking-[0.01em] whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-aura disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Deep purple — the main action on light backgrounds
  primary:
    "rounded-full bg-aura-700 text-ivory-50 shadow-soft hover:bg-aura-800 hover:shadow-lift active:translate-y-px",
  // Outlined — secondary action on light backgrounds
  secondary:
    "rounded-full border border-aura-700/25 text-aura-800 hover:border-aura-700 hover:bg-aura-50",
  // Inline link-style action with arrow
  text: "text-aura-700 hover:text-aura-900 underline-offset-[6px] decoration-gold-500 decoration-1 hover:underline",
  // Ivory button — the main action on purple backgrounds
  inverse:
    "rounded-full bg-ivory-50 text-aura-900 hover:bg-gold-200 active:translate-y-px",
  // Outlined — secondary action on purple backgrounds
  "inverse-outline":
    "rounded-full border border-ivory-50/30 text-ivory-50 hover:border-gold-300 hover:text-gold-200",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[0.9375rem]",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  /** Show a trailing arrow (→ internal, ↗ external). */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonAsLink = CommonProps & { href: string } & Omit<
    ComponentPropsWithoutRef<"a">,
    keyof CommonProps | "href"
  >;
type ButtonAsButton = CommonProps & { href?: undefined } & Omit<
    ComponentPropsWithoutRef<"button">,
    keyof CommonProps
  >;

export type ButtonProps = ButtonAsLink | ButtonAsButton;

/**
 * Renders a React Router <Link> for internal paths, an <a> for external
 * URLs (opened in a new tab), or a <button> when no href is given.
 */
export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", arrow = false, className, children } = props;
  const classes = cn(base, variant !== "text" && sizes[size], variants[variant], className);

  if (props.href !== undefined) {
    const { href, variant: _v, size: _s, arrow: _a, className: _c, children: _ch, ...rest } = props;
    const external = isExternalUrl(href);
    const Icon = external ? ArrowUpRight : ArrowRight;
    const content = (
      <>
        {children}
        {arrow && (
          <Icon
            aria-hidden
            className="size-4 transition-transform duration-300 ease-aura group-hover/btn:translate-x-0.5"
          />
        )}
      </>
    );

    if (isProtocolUrl(href)) {
      return (
        <a href={href} className={classes} {...rest}>
          {content}
        </a>
      );
    }

    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...rest}>
        {content}
      </a>
    ) : (
      <Link to={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  const { variant: _v, size: _s, arrow: _a, className: _c, children: _ch, type = "button", ...rest } = props;
  return (
    <button type={type} className={classes} {...rest}>
      {children}
      {arrow && (
        <ArrowRight
          aria-hidden
          className="size-4 transition-transform duration-300 ease-aura group-hover/btn:translate-x-0.5"
        />
      )}
    </button>
  );
}
