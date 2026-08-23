#!/usr/bin/env node
/**
 * Turns landing-page masters into the sized WebP the site actually serves.
 *
 *   node scripts/build-landing-images.mjs <masters-dir>
 *
 * The masters are not in the repository — they are 1.3–1.6 MB photographs and
 * nothing renders them. Keep them wherever the originals live and point this at
 * that directory when a picture changes; the outputs are what gets committed.
 *
 * Widths come from what the page draws, measured in a browser rather than
 * guessed. The `w` descriptor in a `srcSet` is the file's *width*, so these are
 * resized by width — scaling by the longer side gives portrait photographs a
 * width that does not match what the markup promises, and the browser then
 * picks the wrong file.
 */
import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "../public/landing");

/** name in the masters directory → widths to emit, and the output basename. */
const RECIPES = [
  { master: "hero", out: (w) => `hero-${w}`, widths: [1200, 2000, 3200], quality: 80 },
  ...[1, 2, 3, 4].map((n) => ({
    master: `member-${n}`,
    out: (w) => `member-${n}-${w}`,
    widths: [400, 800],
    quality: 80,
  })),
  ...[1, 2, 3].map((n) => ({
    // Drawn at 28px. 112 still covers a 4× display.
    master: `voice-${n}`,
    out: () => `voice-${n}`,
    widths: [112],
    quality: 82,
  })),
];

const mastersDir = process.argv[2];
if (!mastersDir || !existsSync(mastersDir)) {
  console.error("Usage: node scripts/build-landing-images.mjs <masters-dir>");
  process.exit(1);
}

const available = await readdir(mastersDir);
const findMaster = (name) =>
  available.find((f) => path.parse(f).name === name && /\.(png|jpe?g|webp|tiff?)$/i.test(f));

await mkdir(OUT, { recursive: true });

let written = 0;
let bytes = 0;

for (const recipe of RECIPES) {
  const file = findMaster(recipe.master);
  if (!file) {
    console.warn(`  skipped ${recipe.master} — no master in ${mastersDir}`);
    continue;
  }

  const source = path.join(mastersDir, file);
  const { width: sourceWidth } = await sharp(source).metadata();

  for (const width of recipe.widths) {
    // Enlarging a photograph adds bytes and no detail; better a smaller file
    // than a blurry one pretending to be big.
    if (sourceWidth && width > sourceWidth) {
      console.warn(`  skipped ${recipe.out(width)} — master is only ${sourceWidth}px wide`);
      continue;
    }

    const target = path.join(OUT, `${recipe.out(width)}.webp`);
    await sharp(source)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: recipe.quality })
      .toFile(target);

    const size = statSync(target).size;
    written += 1;
    bytes += size;
    console.log(`  ${path.basename(target).padEnd(22)} ${String(width).padStart(4)}px  ${(size / 1024).toFixed(0)} KB`);
  }
}

console.log(`\n  ${written} files, ${(bytes / 1024 / 1024).toFixed(2)} MB total`);
