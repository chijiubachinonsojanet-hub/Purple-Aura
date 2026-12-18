import { ImageIcon } from "lucide-react";
import { cn } from "~/lib/cn";
import type { ImageAsset } from "~/types/content";

type Ratio = "16/9" | "16/10" | "4/3" | "1/1" | "4/5" | "3/4" | "21/9";

const ratios: Record<Ratio, string> = {
  "16/9": "aspect-video",
  "16/10": "aspect-[16/10]",
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
  "4/5": "aspect-[4/5]",
  "3/4": "aspect-[3/4]",
  "21/9": "aspect-[21/9]",
};

interface MediaFrameProps {
  /** A real asset. When missing, a neutral labelled placeholder is shown instead. */
  image?: ImageAsset;
  ratio?: Ratio;
  /** Text inside the placeholder, e.g. "Project screenshot". */
  placeholderLabel?: string;
  /** Load eagerly for above-the-fold images. */
  priority?: boolean;
  /** Present screenshots inside a minimal browser chrome. */
  browser?: boolean;
  /** Zoom slightly when a parent `.group` is hovered. */
  zoomOnHover?: boolean;
  /**
   * Rendered width hint for responsive images (the `sizes` attribute),
   * e.g. "(min-width: 1024px) 33vw, 100vw". Only used with `image.srcSet`.
   */
  sizes?: string;
  /**
   * "cover" fills the frame (default). "contain" shows the whole image on
   * white, top-aligned: for screenshots wider than the frame.
   */
  fit?: "cover" | "contain";
  className?: string;
}

/**
 * The single component for displaying screenshots, photographs and logos.
 *
 * Fixed aspect ratios prevent layout shift. When an asset has not been
 * supplied yet, a deliberate placeholder is rendered (never stock imagery).
 */
export function MediaFrame({
  image,
  ratio = "16/10",
  placeholderLabel = "Image to be supplied",
  priority = false,
  browser = false,
  zoomOnHover = false,
  sizes = "100vw",
  fit = "cover",
  className,
}: MediaFrameProps) {
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-lg border border-line bg-aura-50",
        className,
      )}
    >
      {browser && (
        <div aria-hidden className="flex h-8 items-center gap-1.5 border-b border-line bg-ivory-50 px-3">
          <span className="size-2 rounded-full bg-aura-200" />
          <span className="size-2 rounded-full bg-aura-200" />
          <span className="size-2 rounded-full bg-aura-200" />
        </div>
      )}
      <div className={cn("relative overflow-hidden", ratios[ratio], fit === "contain" && image && "bg-white")}>
        {image ? (
          <img
            src={image.src}
            srcSet={image.srcSet}
            sizes={image.srcSet ? sizes : undefined}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : undefined}
            className={cn(
              "absolute inset-0 size-full object-top",
              fit === "contain" ? "object-contain" : "object-cover",
              zoomOnHover &&
                "transition-transform duration-700 ease-aura group-hover:scale-[1.03]",
            )}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[repeating-linear-gradient(135deg,var(--color-aura-50)_0_12px,var(--color-aura-100)_12px_13px)] text-aura-400">
            <ImageIcon aria-hidden className="size-6" strokeWidth={1.25} />
            <span className="text-xs font-medium uppercase tracking-[0.16em]">
              {placeholderLabel}
            </span>
          </div>
        )}
      </div>
      {image?.caption && (
        <figcaption className="border-t border-line bg-ivory-50 px-4 py-3 text-sm text-ink-500">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
}
