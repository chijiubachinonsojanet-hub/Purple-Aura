import { Boxes, Gauge, PenTool, Target, Wrench, type LucideIcon } from "lucide-react";
import type { Principle } from "~/content/approach";
import { cn } from "~/lib/cn";
import { Reveal } from "~/components/ui/Reveal";

const icons: LucideIcon[] = [Target, Wrench, PenTool, Boxes, Gauge];

/** Numbered list of working principles. Designed for light or dark sections. */
export function PrinciplesList({ items, inverse }: { items: Principle[]; inverse?: boolean }) {
  return (
    <ol className={cn("border-t", inverse ? "border-line-dark" : "border-line")}>
      {items.map((item, i) => {
        const Icon = icons[i % icons.length]!;
        return (
          <li key={item.title} className={cn("border-b", inverse ? "border-line-dark" : "border-line")}>
            <Reveal delay={i * 70} className="group grid grid-cols-[auto_1fr] gap-x-6 py-8 sm:grid-cols-[auto_14rem_1fr] sm:gap-x-8">
              <span
                className={cn(
                  "row-span-2 inline-flex size-12 items-center justify-center rounded-full border transition-colors duration-500 ease-aura sm:row-span-1",
                  inverse
                    ? "border-line-dark text-gold-300 group-hover:border-gold-400 group-hover:bg-gold-400 group-hover:text-aura-950"
                    : "border-line text-aura-700 group-hover:border-aura-700 group-hover:bg-aura-700 group-hover:text-ivory-50",
                )}
              >
                <Icon aria-hidden className="size-5" strokeWidth={1.5} />
              </span>
              <h3 className={cn("self-center text-display-4", inverse && "text-ivory-50")}>{item.title}</h3>
              <p className={cn("mt-2 self-center sm:mt-0", inverse ? "text-aura-200" : "text-ink-500")}>
                {item.description}
              </p>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
