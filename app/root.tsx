import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router";
import type { Route } from "./+types/root";

import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/manrope/wght.css";
import "./app.css";

import { SiteFooter } from "~/components/layout/SiteFooter";
import { SiteHeader } from "~/components/layout/SiteHeader";
import { NotFoundMessage, StatusMessage } from "~/components/layout/StatusMessage";

// Preload the Latin subsets used above the fold to avoid a font swap flash.
import manropeLatin from "@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url";
import newsreaderLatin from "@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2?url";
import newsreaderLatinItalic from "@fontsource-variable/newsreader/files/newsreader-latin-opsz-italic.woff2?url";

const preloadFont = (href: string) =>
  ({ rel: "preload", href, as: "font", type: "font/woff2", crossOrigin: "anonymous" }) as const;

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  preloadFont(newsreaderLatin),
  preloadFont(newsreaderLatinItalic),
  preloadFont(manropeLatin),
];

/** Document shell shared by every page (including error pages). */
export function Layout({ children }: { children: ReactNode }) {
  // The admin has its own shell (app/components/admin/AdminShell.tsx).
  const isAdmin = /^\/admin(\/|$)/.test(useLocation().pathname);
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#22113c" />
        {/* Enables reveal-on-scroll only when JS runs (see app.css). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-dvh flex-col">
        {isAdmin ? (
          children
        ) : (
          <>
            <a
              href="#main"
              className="sr-only z-[60] rounded-full bg-aura-700 px-5 py-3 text-sm font-semibold text-ivory-50 focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
            >
              Skip to content
            </a>
            <SiteHeader />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </>
        )}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function HydrateFallback() {
  return null;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <>
        <title>Page not found | Purple Aura</title>
        <NotFoundMessage />
      </>
    );
  }
  return (
    <>
      <title>Error | Purple Aura</title>
      <StatusMessage
        code="Error"
        title="Something went wrong."
        detail="Please try again, or return to the home page."
      >
        {import.meta.env.DEV && error instanceof Error && (
          <pre className="mt-12 overflow-x-auto rounded-md bg-aura-50 p-4 text-xs text-ink-700">
            {error.stack}
          </pre>
        )}
      </StatusMessage>
    </>
  );
}
