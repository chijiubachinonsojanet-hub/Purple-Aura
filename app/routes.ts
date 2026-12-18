import { type RouteConfig, index, route } from "@react-router/dev/routes";

/**
 * Site map. Each page is its own route and is prerendered to HTML.
 *
 *   /               Home
 *   /about          About Us
 *   /services       Services & Rate Card
 *   /work           Our Work (portfolio index)
 *   /work/:slug     Case study (one per project in app/content/projects.ts)
 *   /contact        Contact Us
 *   /design-system  Internal reference, development builds only
 */
const isDev = process.env.NODE_ENV !== "production";

export default [
  index("routes/home.tsx"),
  route("about", "routes/about.tsx"),
  route("services", "routes/services.tsx"),
  route("work", "routes/work.tsx"),
  route("work/:slug", "routes/work.$slug.tsx"),
  route("contact", "routes/contact.tsx"),
  ...(isDev ? [route("design-system", "routes/design-system.tsx")] : []),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
