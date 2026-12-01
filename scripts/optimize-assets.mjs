#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ASSETS_ROOT = path.resolve(process.cwd(), 'public', 'assets');
const MAX_BYTES = 100 * 1024; // 100 KB strict ceiling
const TARGET_BYTES = 96 * 1024; // Safe headroom under 100 KB
const RASTER_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

async function walkFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

async function compressToWebpUnderLimit(inputPath, outputPath) {
  const inputBuffer = await fs.readFile(inputPath);
  const meta = await sharp(inputBuffer).metadata();
  const origWidth = meta.width || 1280;
  const widthSteps = [origWidth, 1440, 1280, 1080, 960, 800]
    .filter((w) => w <= origWidth)
    .filter((w, i, arr) => arr.indexOf(w) === i);
  const qualitySteps = [86, 82, 76, 70, 62];

  let bestBuffer = null;

  for (const width of widthSteps) {
    for (const quality of qualitySteps) {
      const candidate = await sharp(inputBuffer)
        .resize({ width, withoutEnlargement: true })
        .webp({
          quality,
          alphaQuality: Math.min(95, quality + 8),
          effort: 6,
          smartSubsample: true,
        })
        .toBuffer();

      bestBuffer = candidate;
      if (candidate.length <= TARGET_BYTES) {
        await fs.writeFile(outputPath, candidate);
        return candidate.length;
      }
    }
  }

  if (bestBuffer && bestBuffer.length < MAX_BYTES) {
    await fs.writeFile(outputPath, bestBuffer);
    return bestBuffer.length;
  }

  throw new Error(
    `Could not compress ${path.relative(process.cwd(), inputPath)} below 100 KB`
  );
}

async function main() {
  const allFiles = await walkFiles(ASSETS_ROOT);
  const results = [];

  for (const filePath of allFiles) {
    const ext = path.extname(filePath).toLowerCase();
    if (!RASTER_EXTS.has(ext)) continue;

    const stat = await fs.stat(filePath);
    const isWebp = ext === '.webp';
    const webpPath = isWebp
      ? filePath
      : path.join(path.dirname(filePath), `${path.basename(filePath, ext)}.webp`);

    if (!isWebp || stat.size >= MAX_BYTES) {
      const finalBytes = await compressToWebpUnderLimit(filePath, webpPath);
      if (!isWebp && filePath !== webpPath) {
        await fs.unlink(filePath);
      }
      results.push({
        file: path.relative(process.cwd(), webpPath),
        kb: (finalBytes / 1024).toFixed(1),
        action: isWebp ? 'recompressed' : 'converted->webp',
      });
    } else {
      results.push({
        file: path.relative(process.cwd(), filePath),
        kb: (stat.size / 1024).toFixed(1),
        action: 'ok (<100kb webp)',
      });
    }
  }

  results.sort((a, b) => Number(b.kb) - Number(a.kb));
  console.log(`Processed ${results.length} assets under public/assets:`);
  for (const row of results) {
    console.log(`  ${row.kb.padStart(6)} KB  [${row.action}]  ${row.file}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
