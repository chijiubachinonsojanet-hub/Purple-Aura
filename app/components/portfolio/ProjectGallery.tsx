import type { ImageAsset } from "~/types/content";
import { Reveal } from "~/components/ui/Reveal";
import { ExpandableScreenshot } from "./ExpandableScreenshot";

interface ProjectGalleryProps {
  images: ImageAsset[];
  /** Opens the lightbox at the given position in `images`. */
  onOpen: (index: number) => void;
}

/**
 * Screenshot gallery for a project page. One image fills the row; two or
 * more form a two-column grid, with an odd last image spanning the row.
 */
export function ProjectGallery({ images, onOpen }: ProjectGalleryProps) {
  if (images.length === 0) return null;
  const odd = images.length % 2 === 1;
  return (
    <ul className="grid gap-x-8 gap-y-10 md:grid-cols-2">
      {images.map((image, i) => {
        const full = images.length === 1 || (odd && i === images.length - 1);
        return (
          <li key={image.src} className={full ? "md:col-span-2" : undefined}>
            <Reveal delay={(i % 2) * 90}>
              <ExpandableScreenshot
                image={image}
                onExpand={() => onOpen(i)}
                sizes={full ? "(min-width: 1280px) 1216px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
              />
              <p className="mt-4 text-sm leading-relaxed text-ink-500">{image.alt}</p>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
