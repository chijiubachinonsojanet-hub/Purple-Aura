// Relative imports only: react-router.config.ts loads this chain without Vite aliases.
import { sanitizeOverrides } from "../lib/content-overrides";

/**
 * Content edits published from the admin (/admin/content), applied on top of
 * the defaults in app/config/site.ts and app/content/*. Empty in a normal
 * build; the publisher (server/content.mjs) points CONTENT_OVERRIDES at the
 * published file. Validated again here, so a bad file cannot break a page.
 */
const raw = typeof __CONTENT_OVERRIDES__ === "undefined" ? {} : __CONTENT_OVERRIDES__;
export const overrides = sanitizeOverrides(raw).value;
