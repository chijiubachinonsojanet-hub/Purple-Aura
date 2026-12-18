# Brand & project asset guide

Real assets only: no stock photography stands in for project screenshots or people.
Until an asset is supplied, `MediaFrame` shows a labelled placeholder.

## Folder layout

```
public/images/
├── brand/       logo.svg, logo-inverse.svg, mark.svg, og-default.jpg (1200×630)
├── team/        founder.webp (portrait, 3:4, min 1200×1600)
├── clients/     <client>.svg (client logos, only with permission)
└── projects/
    └── <project-slug>/
        ├── cover.webp        16:10, 1600×1000 minimum (2400×1500 ideal)
        ├── 01-<name>.webp    gallery / section images
        └── 02-<name>.webp
```

## Specifications

| Asset | Format | Size | Notes |
|---|---|---|---|
| Primary logo | SVG | n/a | Plus a light version for the purple footer |
| Favicon / mark | SVG (+ 512×512 PNG) | Square | Replaces `public/favicon.svg` |
| Social share image | JPG | 1200×630 | Default Open Graph image |
| Project screenshots | PNG originals | ≥1600px wide | Browser screenshots; cropped to 16:9 (cards) plus a native-size copy (lightbox) |
| Founder portrait | WebP / JPG | 3:4, ≥1200×1600 | Neutral or light background works best |

## Optimising images

Keep originals in `assets/originals/` (not served). Generate responsive WebP files with:

```bash
pnpm image assets/originals/<file>.png public/images/<folder>/<name> --widths=480,960,1440 [--aspect=16/10] [--focus=0.3]
```

The command prints the `ImageAsset` (src, srcSet, width, height) to paste into the content files.

Founder portrait (done): `public/images/team/founder-{480,720,944}.webp`, 3:4 crop, from
`assets/originals/founder-portrait.png`.

## Adding a project

1. Save the screenshots as `assets/originals/projects/<slug>/01-<name>.png`, `02-<name>.png`, …
   (01 is the cover).
2. Add a job per screenshot to `scripts/build-portfolio-images.mjs` (crop region and ratio), then run
   `node scripts/build-portfolio-images.mjs`. It writes `public/images/projects/<slug>/<name>-{640,960,1440,full}.webp`
   and records the full-size dimensions in `app/content/project-image-sizes.ts`.
3. Add an entry to `app/content/projects.ts`: `category` (Business Websites, E-commerce or
   Blog & Technical SEO filter), `deliverables` (services delivered), overview, objectives,
   work completed, `cover` and `gallery` via the `shot()` helper. Add `liveUrl` only for a confirmed live site.
4. Run `pnpm build`: the project page at `/work/<slug>` is prerendered automatically.

Brightson Clothings originals remain in `assets/originals/projects/brightson-clothings/` but are not
published (removed from the portfolio in Batch 4).

Always fill in `alt` text describing what the image shows, plus real `width`/`height`.
