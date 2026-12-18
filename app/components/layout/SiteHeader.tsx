import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { primaryCta, primaryNav } from "~/config/site";
import { cn } from "~/lib/cn";
import { Button } from "~/components/ui/Button";
import { Container } from "~/components/ui/Container";
import { Logo } from "./Logo";

/**
 * Sticky site header.
 * - Gains a hairline border and solid background once the page scrolls.
 * - Desktop: inline navigation with a champagne-gold active indicator.
 * - Mobile: full-screen menu with focus-safe open/close and scroll lock.
 */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [location.pathname]);

  // Lock page scroll and support Escape while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        scrolled || open ? "border-line bg-ivory-100" : "border-transparent bg-ivory-100/0",
      )}
    >
      <Container className="flex h-18 items-center justify-between gap-8 md:h-20">
        <Logo />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "relative px-3.5 py-2 text-sm font-medium transition-colors duration-200",
                      "after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold-500 after:transition-transform after:duration-300 after:ease-aura",
                      isActive
                        ? "text-aura-800 after:scale-x-100"
                        : "text-ink-700 after:scale-x-0 hover:text-aura-700 hover:after:scale-x-100",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Button href={primaryCta.to} className="hidden sm:inline-flex">
            {primaryCta.label}
          </Button>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-aura-800 hover:bg-aura-50 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </Container>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 top-18 bottom-0 overflow-y-auto bg-ivory-100 md:top-20 lg:hidden"
      >
        <Container className="flex min-h-full flex-col pt-6 pb-10">
          <nav aria-label="Mobile">
            <ul className="divide-y divide-line border-y border-line">
              {primaryNav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center justify-between py-5 font-display text-display-4",
                        isActive ? "text-aura-700" : "text-ink-900",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {item.label}
                        {isActive && <span aria-hidden className="size-1.5 rounded-full bg-gold-500" />}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <Button href={primaryCta.to} size="lg" className="mt-auto w-full" arrow>
            {primaryCta.label}
          </Button>
        </Container>
      </div>
    </header>
  );
}
