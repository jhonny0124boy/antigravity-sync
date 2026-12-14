#!/usr/bin/env node
/**
 * create_montage.mjs
 * Stitches rendered slide PNGs into a single labeled QA contact sheet (montage.png).
 *
 * Usage: node create_montage.mjs <slides-png-dir> <output-montage.png> [cols]
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const slidesDir = process.argv[2];
const outputPath = process.argv[3];
const cols = Number(process.argv[4] || 2);

if (!slidesDir || !outputPath) {
  console.error("Usage: node create_montage.mjs <slides-png-dir> <output-montage.png> [cols]");
  process.exit(1);
}

const files = fs
  .readdirSync(slidesDir)
  .filter((f) => f.toLowerCase().endsWith(".png"))
  .sort()
  .map((f) => path.join(slidesDir, f));

if (files.length === 0) {
  console.error(`No PNG slides found in ${slidesDir}`);
  process.exit(1);
}

const thumbW = 640;
const thumbH = 360;
const pad = 24;
const labelH = 28;
const rows = Math.ceil(files.length / cols);

const canvasW = pad + cols * (thumbW + pad);
const canvasH = pad + rows * (thumbH + labelH + pad);

const composites = [];

for (let idx = 0; idx < files.length; idx++) {
  const r = Math.floor(idx / cols);
  const c = idx % cols;
  const left = pad + c * (thumbW + pad);
  const top = pad + r * (thumbH + labelH + pad);

  const resized = await sharp(files[idx])
    .resize(thumbW, thumbH, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toBuffer();

  // Thin border + label SVG
  const labelSvg = Buffer.from(
    `<svg width="${thumbW}" height="${labelH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#1E293B"/>
      <text x="10" y="19" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="bold" fill="#F8FAFC">Slide ${idx + 1} (${path.basename(files[idx])})</text>
    </svg>`
  );

  composites.push({ input: labelSvg, left, top });
  composites.push({ input: resized, left, top: top + labelH });
}

fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });

await sharp({
  create: {
    width: canvasW,
    height: canvasH,
    channels: 4,
    background: { r: 226, g: 232, b: 240, alpha: 1 }
  }
})
  .composite(composites)
  .png()
  .toFile(outputPath);

console.log(
  JSON.stringify(
    {
      montage: path.resolve(outputPath),
      slideCount: files.length,
      grid: `${cols}x${rows}`,
      dimensions: `${canvasW}x${canvasH}`
    },
    null,
    2
  )
);
