# Purple Aura: website

Marketing website for **Purple Aura**, *Digital Solutions. Smarter Business Operations.*

**Status:** foundation and architecture stage. Sections marked *Planned section* in the browser are
scaffolds awaiting real content and assets.

## Stack

| Concern | Choice |
|---|---|
| UI | React 19 + TypeScript (strict) |
| Routing / build | React Router 8 (framework mode) on Vite 8 |
| Rendering | Static prerender: every page and case study is real HTML (`ssr: false`) |
| Styling | Tailwind CSS 4, with design tokens in `app/app.css` |
| Fonts | Newsreader (display serif) + Manrope (sans), self-hosted via Fontsource |
| Icons | lucide-react |
| Package manager | pnpm |

## Scripts

```bash
pnpm install
pnpm dev         # http://localhost:5173  (also /design-system: internal reference)
pnpm typecheck   # route typegen + TypeScript
pnpm build       # static site → build/client
pnpm preview     # serve the production build
```

Deploy `build/client` to any static host. Configure the host to serve
`__spa-fallback.html` for unknown paths (404 handling).

## Structure

```
app/
├── root.tsx                 Document shell: header, footer, fonts, error boundary
├── routes.ts                Site map
├── app.css                  Design tokens (colour, type, radius, shadow, motion)
├── config/site.ts           Brand facts, contact details, navigation, primary CTA
├── content/
│   ├── services.ts          Service lines + rate card data
│   └── projects.ts          Portfolio data + query helpers
├── types/content.ts         Content model (Service, RateCardItem, Project, ImageAsset)
├── lib/                     cn(), SEO meta builder, price formatting
├── components/
│   ├── ui/                  Design-system primitives
│   ├── layout/              Header, footer, logo, 404/error message
│   ├── services/            ServiceCard, RateCardItemCard
│   ├── portfolio/           ProjectCard, ProjectGrid, case-study blocks
│   └── cta/                 CtaBand
└── routes/                  One file per page
public/images/               Real brand, team, client and project assets (see docs/ASSETS.md)
```

## Editing content

- **Contact details, booking link, domain, socials:** `app/config/site.ts` (empty values are hidden)
- **Services and prices:** `app/content/services.ts`
- **Projects:** `app/content/projects.ts`. Each entry becomes `/work/<slug>` automatically.
- **Assets:** see [`docs/ASSETS.md`](docs/ASSETS.md)

Content rule: no invented testimonials, results, clients or prices. Empty fields render nothing.

## Contact form (Brevo)

The form on `/contact` posts to `/api/contact` (`server/contact.mjs`), which:

1. emails each enquiry to `CONTACT_TO_EMAIL` through Brevo (Reply-To is the visitor),
2. saves the visitor as a Brevo contact (optionally in a list, with mapped attributes),
3. optionally sends the visitor an acknowledgement email.

Validation rules are shared by the browser and the server (`app/lib/contact-form.ts`).
Spam protection: honeypot field, minimum fill time, same-origin check and rate limits.

**Setup:** copy `.env.example` to `.env`, add your Brevo API key, a verified sender address and
the inbox for enquiries, then run `docker compose up -d`. `.env` is never committed or copied into
the image.

**Testing without Brevo:** `CONTACT_DRY_RUN=true` accepts submissions and only logs them
(`docker compose logs api`).

### Google Sheet

Every enquiry can also be added as a row in a Google Sheet (via a small Google
Apps Script web app). Setup: [integrations/google-sheets/README.md](integrations/google-sheets/README.md).
It is off until `GOOGLE_SHEETS_WEBHOOK_URL` and `GOOGLE_SHEETS_SECRET` are set in `.env`.

## Admin (`/admin`)

A private admin for running the site day to day:

- **Overview:** enquiries awaiting reply, 30-day trend, weekly chart, topic breakdown, latest
  enquiries and launch readiness. Warns when an enquiry was not emailed or dry run is on.
- **Enquiries:** every contact-form submission, filterable by status and topic, searchable,
  with status tracking (new, in progress, replied, archived), reply-by-email, internal notes,
  delete and CSV export.
- **Content:** edit site details (contact, founder, social links, domain), service wording,
  the rate card (add, remove, reorder packages and prices) and project text. Edits are saved as
  a draft and go live on **Publish**, which rebuilds the site (about 10 seconds). Every publish is
  kept in History for one-click restore. Layouts, images, new projects and long page copy are
  still changed in code.
- **System:** Brevo, security and storage configuration checks (secret values are never shown).

**Setup:** set `ADMIN_PASSWORD` (and ideally `ADMIN_SESSION_SECRET`) in `.env`, then
`docker compose up -d`. Without a password the admin stays disabled.

How it works: `server/store.mjs` saves every valid enquiry to `DATA_DIR/enquiries.json`
(Docker: the `enquiries` volume) before emailing it, so none is lost if Brevo fails; the visitor
sees success and the admin flags the failed email. `server/admin.mjs` serves `/api/admin/*`
behind a signed, HttpOnly, SameSite=Strict session cookie (12 hours), with failed sign-ins
rate-limited per IP and same-origin checks on every change. Admin pages are `noindex`.

How content editing works: code holds the defaults; the admin stores only what differs
(`app/lib/content-overrides.ts`, validated by the same rules in the browser and on the server).
Publishing (`server/content.mjs`) builds the site with those edits into a scratch folder, then
switches the live release in one step: a failed build never changes the live site. In Docker,
nginx serves the `site` volume and the api container rebuilds with the published edits on every
start, so code updates keep them. Drafts reject stale saves, so two editors cannot silently
overwrite each other.

Local development: run `node server/index.mjs` (with `ADMIN_PASSWORD` set) beside `pnpm dev`;
Vite proxies `/api` to it.

## Docker

```bash
docker compose up --build -d     # http://localhost:8080
docker compose logs -f api       # contact form logs
docker compose down
```

Two containers: `web` (nginx serving the prerendered site, proxying `/api/` with a rate limit)
and `api` (Node contact and admin service, no dependencies; enquiries persist in the
`enquiries` volume).

## Vercel

The site's pages deploy to Vercel as-is. The contact form runs as a Vercel
Function (`api/contact.mjs`, configured in `vercel.json`) using the same code
as the Docker API. Add these in Vercel → Project → Settings → Environment
Variables, then redeploy: `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`,
`CONTACT_TO_EMAIL`, `GOOGLE_SHEETS_WEBHOOK_URL`, `GOOGLE_SHEETS_SECRET`
(and any optional ones from `.env.example`).

On Vercel there is no writable disk, so the local enquiry store and the
`/admin` inbox are not available there; enquiries go to Brevo and the
Google Sheet.
