import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "~/lib/cn";
import type { ImageAsset } from "~/types/content";

interface ScreenshotLightboxProps {
  images: ImageAsset[];
  /** Index of the open image, or null when closed. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** Accessible title, e.g. the project name. */
  title: string;
}

/**
 * Full-screen viewer for project screenshots.
 *
 * Built on the native <dialog> (modal focus trap, Escape to close, inert
 * page behind). Adds arrow-key and swipe navigation, backdrop click to
 * close, scroll lock and focus return to the screenshot that opened it.
 * Loads the native-size image (`image.full`) only when opened.
 */
export function ScreenshotLightbox({ images, index, onIndexChange, onClose, title }: ScreenshotLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const open = index !== null;
  const count = images.length;
  const image = open ? images[index] : undefined;

  // Open / close the native dialog in step with `index`.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Restore scroll and focus however the dialog closes (button, Escape, backdrop).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      document.documentElement.style.overflow = "";
      returnFocusRef.current?.focus({ preventScroll: true });
      onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  // Never leave the page locked if the component unmounts while open.
  useEffect(() => () => { document.documentElement.style.overflow = ""; }, []);

  const go = (delta: number) => {
    if (index === null || count < 2) return;
    onIndexChange((index + delta + count) % count);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${title}: screenshots`}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-ivory-50 backdrop:bg-aura-950/[0.97] backdrop:backdrop-blur-md"
      onClick={(e) => { if (e.target === e.currentTarget) dialogRef.current?.close(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      }}
      onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start == null || end == null || Math.abs(end - start) < 50) return;
        go(end < start ? 1 : -1);
      }}
    >
      {image && (
        <div
          className="pointer-events-none flex h-full flex-col"
          // Clicks on empty space fall through to the dialog (closes it).
        >
          <div className="pointer-events-auto flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
            <p className="text-sm text-aura-200" aria-live="polite">
              <span className="font-display text-base text-ivory-50">{title}</span>
              {count > 1 && <span className="ml-3 tabular-nums">{index! + 1} / {count}</span>}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="inline-flex size-11 items-center justify-center rounded-full border border-line-dark text-ivory-50 transition-colors hover:border-aura-300 hover:bg-aura-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
            >
              <X aria-hidden className="size-5" />
              <span className="sr-only">Close</span>
            </button>
          </div>

          <figure className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-6 sm:px-20">
            <img
              key={image.src}
              src={image.full?.src ?? image.src}
              width={image.full?.width ?? image.width}
              height={image.full?.height ?? image.height}
              alt={image.alt}
              className="pointer-events-auto h-auto max-h-full w-auto max-w-full animate-fade-in rounded-md bg-white object-contain shadow-lift"
            />
            <figcaption className="pointer-events-auto mt-4 max-w-3xl text-center text-sm leading-relaxed text-aura-200">
              {image.alt}
            </figcaption>

            {count > 1 && (
              <>
                <NavButton side="left" onClick={() => go(-1)} />
                <NavButton side="right" onClick={() => go(1)} />
                {/* Phones: buttons under the caption (swiping also works) */}
                <div className="pointer-events-auto mt-4 flex gap-3 sm:hidden">
                  <NavButton side="left" onClick={() => go(-1)} inline />
                  <NavButton side="right" onClick={() => go(1)} inline />
                </div>
              </>
            )}
          </figure>
        </div>
      )}
    </dialog>
  );
}

function NavButton({ side, onClick, inline = false }: { side: "left" | "right"; onClick: () => void; inline?: boolean }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "pointer-events-auto size-12 items-center justify-center rounded-full border border-line-dark bg-aura-950/60 text-ivory-50 transition-colors hover:border-aura-300 hover:bg-aura-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300",
        inline
          ? "inline-flex"
          : cn("absolute top-1/2 hidden -translate-y-1/2 sm:inline-flex", side === "left" ? "left-4" : "right-4"),
      )}
    >
      <Icon aria-hidden className="size-5" />
      <span className="sr-only">{side === "left" ? "Previous screenshot" : "Next screenshot"}</span>
    </button>
  );
}
