import { readFileSync } from "node:fs";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

/**
 * Content edits published from the admin, injected as __CONTENT_OVERRIDES__.
 * The publisher (server/content.mjs) sets CONTENT_OVERRIDES to the published
 * JSON file and runs a build; any other build gets {} (the code defaults).
 */
const overridesFile = process.env.CONTENT_OVERRIDES;
const contentOverrides = overridesFile ? JSON.parse(readFileSync(overridesFile, "utf8")) : {};

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  define: { __CONTENT_OVERRIDES__: JSON.stringify(contentOverrides) },
  // In development, /api is served by the API server: node server/index.mjs
  server: { proxy: { "/api": "http://localhost:3000" } },
  resolve: {
    // Enables the "~/*" alias declared in tsconfig.json.
    tsconfigPaths: true,
  },
});
