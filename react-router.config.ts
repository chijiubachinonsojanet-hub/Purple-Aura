import type { Config } from "@react-router/dev/config";
import { projects } from "./app/content/projects";

/**
 * Static-first build.
 *
 * `ssr: false` + `prerender` renders every marketing page and every case study
 * to real HTML at build time. Search engines and social previews receive
 * complete markup, while the site can be hosted on any static host
 * (Netlify, Vercel, Cloudflare Pages, S3, etc.) with no server.
 */
export default {
  appDirectory: "app",
  // The admin publisher (server/content.mjs) builds into its own folder, so a
  // failed publish never touches build/.
  buildDirectory: process.env.BUILD_DIRECTORY || "build",
  ssr: false,
  async prerender({ getStaticPaths }) {
    return [
      ...getStaticPaths(),
      ...projects.map((project) => `/work/${project.slug}`),
    ];
  },
} satisfies Config;
