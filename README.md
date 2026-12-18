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
