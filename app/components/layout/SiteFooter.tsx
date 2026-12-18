import type { ReactNode } from "react";
import { Link } from "react-router";
import { Mail } from "lucide-react";
import { primaryCta, primaryNav, site } from "~/config/site";
import { services } from "~/content/services";
import { Button } from "~/components/ui/Button";
import { Container } from "~/components/ui/Container";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

/** Deep-purple footer: brand, navigation, services, contact, socials and copyright. */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const linkClass = "transition-colors duration-200 hover:text-gold-200";

  return (
    <footer className="bg-aura-950 text-aura-200">
      <Container className="grid gap-14 pt-20 pb-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <Logo inverse />
          <p className="mt-6 max-w-xs font-display text-xl italic leading-snug text-ivory-100">
            {site.tagline}
          </p>
          <Button href={primaryCta.to} variant="inverse" className="mt-8" arrow>
            {primaryCta.label}
          </Button>
        </div>

        <FooterColumn title="Quick links" className="lg:col-span-2 lg:col-start-5">
          {primaryNav.map((item) => (
            <li key={item.to}>
              <Link to={item.to} className={linkClass}>{item.label}</Link>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title="Services" className="lg:col-span-3">
          {services.map((s) => (
            <li key={s.key}>
              <Link to={`/services#${s.key}`} className={linkClass}>{s.name}</Link>
            </li>
          ))}
        </FooterColumn>

        <div className="lg:col-span-3">
          <FooterHeading>Get in touch</FooterHeading>
          <ul className="mt-5 space-y-3 text-sm">
            {site.contact.email && (
              <li>
                <a href={`mailto:${site.contact.email}`} className={`inline-flex items-start gap-2 break-all ${linkClass}`}>
                  <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-300" strokeWidth={1.5} />
                  {site.contact.email}
                </a>
              </li>
            )}
            {site.contact.phone && (
              <li>
                <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className={linkClass}>
                  {site.contact.phone}
                </a>
              </li>
            )}
            {site.contact.location && <li>{site.contact.location}</li>}
          </ul>
          <SocialLinks inverse className="mt-6" />
        </div>
      </Container>

      <div className="border-t border-line-dark">
        <Container className="flex flex-col gap-2 py-6 text-xs text-aura-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.name}. All rights reserved.</p>
          <p>{site.tagline}</p>
        </Container>
      </div>
    </footer>
  );
}

function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-sans text-eyebrow font-semibold uppercase text-gold-300">{children}</h2>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <FooterHeading>{title}</FooterHeading>
      <ul className="mt-5 space-y-3 text-sm">{children}</ul>
    </div>
  );
}
