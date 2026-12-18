import { Expand } from "lucide-react";
import { cn } from "~/lib/cn";
import type { ImageAsset } from "~/types/content";
import { MediaFrame } from "~/components/ui/MediaFrame";

interface ExpandableScreenshotProps {
  image: ImageAsset;
  onExpand: () => void;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

/** Ratio that fits a screenshot: 16:9, or 21:9 for wide crops. */
export const screenshotRatio = (img: ImageAsset) => (img.width / img.height > 2 ? "21/9" : "16/9");

/**
 * A project screenshot in browser chrome that opens the lightbox.
 * Shows an "Expand" hint on hover and keyboard focus.
 */
export function ExpandableScreenshot({ image, onExpand, priority, sizes, className }: ExpandableScreenshotProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        // Some browsers (Safari) don't focus buttons on click; focus it so
        // the lightbox can return focus here when it closes.
        e.currentTarget.focus({ preventScroll: true });
        onExpand();
      }}
      aria-haspopup="dialog"
      aria-label={`View full size: ${image.alt}`}
      className={cn(
        "group relative block w-full cursor-zoom-in rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aura-600",
        className,
      )}
    >
      <MediaFrame
        image={image}
        ratio={screenshotRatio(image)}
        browser
        zoomOnHover
        priority={priority}
        sizes={sizes}
        className="transition-shadow duration-500 ease-aura group-hover:shadow-lift"
      />
      <span
        aria-hidden
        className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-aura-950/80 px-3.5 py-2 text-xs font-semibold tracking-wide text-ivory-50 opacity-0 shadow-soft transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <Expand className="size-3.5" /> Expand
      </span>
    </button>
  );
}
