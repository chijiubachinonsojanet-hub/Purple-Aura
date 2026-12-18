import type { ReactNode } from "react";
import { Container } from "./Container";
import { Eyebrow } from "./Eyebrow";

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Optional actions (buttons) under the intro. */
  actions?: ReactNode;
  /** Optional right-hand column (e.g. key facts). */
  aside?: ReactNode;
}

/**
 * The opening block of every interior page (About, Services, Work, Contact).
 * Owns the page's single <h1>.
 */
export function PageHeader({ eyebrow, title, intro, actions, aside }: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-ivory-100 pt-16 pb-16 md:pt-24 md:pb-20">
      {/* Single soft lavender wash: the only decorative element */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[36rem] rounded-full bg-aura-100 opacity-70 blur-3xl"
      />
      <Container className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="animate-fade-in lg:col-span-8">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-6 text-display-1 text-ink-900">{title}</h1>
          {intro && <p className="mt-7 max-w-2xl text-lead text-ink-500">{intro}</p>}
          {actions && <div className="mt-9 flex flex-wrap gap-3">{actions}</div>}
        </div>
        {aside && <div className="lg:col-span-4">{aside}</div>}
      </Container>
    </header>
  );
}
