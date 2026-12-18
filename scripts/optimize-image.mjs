#!/usr/bin/env node
/**
 * Turns an original image into responsive WebP files for /public.
 *
 *   node scripts/optimize-image.mjs <input> <output-base> [options]
 *
 *   <output-base>   path under public/ without extension,
 *                   e.g. public/images/team/founder
 *   --region=x,y,w,h       optional first crop in source pixels (e.g. to
 *                          remove browser scrollbars or overlays)
 *   --widths=480,720,944   output widths (never upscaled)
 *   --aspect=3/4           optional crop to this width/height ratio
 *   --focus=0.25           vertical crop focus, 0 = top … 1 = bottom
 *   --quality=82           WebP quality
 *   --full                 also write <output-base>-full.webp at the cropped
 *                          native size (quality 90), for expanded viewing
 *
 * Prints an ImageAsset snippet (src, srcSet, width, height) to paste into
 * app/config/site.ts or app/content/projects.ts.
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { dirname, relative } from "node:path";

const [input, outBase, ...flags] = process.argv.slice(2);
if (!input || !outBase) {
  console.error("Usage: node scripts/optimize-image.mjs <input> <output-base> [--widths=…] [--aspect=w/h] [--focus=0..1] [--quality=n]");
  process.exit(1);
}
const opt = Object.fromEntries(flags.map((f) => f.replace(/^--/, "").split("=")));
const quality = Number(opt.quality ?? 82);
const focus = Math.min(1, Math.max(0, Number(opt.focus ?? 0.5)));

const meta = await sharp(input).metadata();
let { width: w, height: h } = meta;
let base = { left: 0, top: 0, width: w, height: h };

// Optional first crop to a source region.
if (opt.region) {
  const [x, y, rw, rh] = opt.region.split(",").map(Number);
  base = { left: x, top: y, width: Math.min(rw, w - x), height: Math.min(rh, h - y) };
  w = base.width; h = base.height;
}
let pipeline = () => sharp(input).rotate().extract(base); // rotate: respect EXIF orientation

// Optional crop to a target aspect ratio, with a vertical focus point.
if (opt.aspect) {
  const [aw, ah] = opt.aspect.split("/").map(Number);
  const target = aw / ah;
  let cw = w, ch = h, left = 0, top = 0;
  if (w / h > target) { cw = Math.round(h * target); left = Math.round((w - cw) / 2); }
  else { ch = Math.round(w / target); top = Math.round((h - ch) * focus); }
  const region = { left: base.left + left, top: base.top + top, width: cw, height: ch };
  pipeline = () => sharp(input).rotate().extract(region);
  w = cw; h = ch;
}

const widths = (opt.widths ?? "480,960,1440").split(",").map(Number).filter((n) => n <= w);
if (widths.length === 0) widths.push(w);

mkdirSync(dirname(outBase), { recursive: true });
const publicPath = (file) => "/" + relative("public", file).replaceAll("\\", "/");
const outputs = [];
for (const width of widths) {
  const file = `${outBase}-${width}.webp`;
  const info = await pipeline().resize({ width }).webp({ quality, effort: 6 }).toFile(file);
  outputs.push({ file, width: info.width, height: info.height, kb: Math.round(info.size / 1024) });
}

let full;
if ("full" in opt) {
  const file = `${outBase}-full.webp`;
  const info = await pipeline().webp({ quality: 90, effort: 6, smartSubsample: true }).toFile(file);
  full = { file, width: info.width, height: info.height, kb: Math.round(info.size / 1024) };
  outputs.push(full);
}

const largest = outputs.filter((o) => o !== full).at(-1);
console.log(outputs.map((o) => `  ${o.file}  ${o.width}×${o.height}  ${o.kb} KB`).join("\n"));
console.log(`\nImageAsset:\n${JSON.stringify({
  src: publicPath(largest.file),
  srcSet: outputs.filter((o) => o !== full).map((o) => `${publicPath(o.file)} ${o.width}w`).join(", "),
  width: largest.width,
  height: largest.height,
  ...(full && { fullSrc: publicPath(full.file) }),
}, null, 2)}`);
