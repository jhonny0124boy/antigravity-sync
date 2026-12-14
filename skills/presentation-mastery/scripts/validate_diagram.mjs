#!/usr/bin/env node
/**
 * Academic Diagram QA Validator
 * Inspects a generated .pptx diagram for:
 *  1. Slide bounds compliance
 *  2. Minimum font size (>= 9.5 pt)
 *  3. Native editable shapes & connectors count (ensuring not a flat raster image)
 *  4. Node-to-node bounding-box overlap detection (excluding parent group containers)
 */
import fs from 'node:fs';
import JSZip from 'jszip';
import { XMLParser } from 'fast-xml-parser';

const EMU_PER_INCH = 914400;
const MIN_FONT_PT = 9.5;

const pptxPath = process.argv[2];
if (!pptxPath) {
  console.error('Usage: node validate_diagram.mjs <diagram.pptx>');
  process.exit(1);
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) => ['p:sp', 'p:cxnSp', 'p:pic', 'a:p', 'a:r'].includes(name),
});

function toInches(emu) {
  return Number(emu || 0) / EMU_PER_INCH;
}

function isContained(inner, outer, tol = 0.02) {
  return (
    inner.x >= outer.x - tol &&
    inner.y >= outer.y - tol &&
    inner.x + inner.w <= outer.x + outer.w + tol &&
    inner.y + inner.h <= outer.y + outer.h + tol
  );
}

function overlaps(a, b, tol = 0.02) {
  return (
    a.x < b.x + b.w - tol &&
    a.x + a.w > b.x + tol &&
    a.y < b.y + b.h - tol &&
    a.y + a.h > b.y + tol
  );
}

const zip = await JSZip.loadAsync(fs.readFileSync(pptxPath));
const presXml = parser.parse(await zip.file('ppt/presentation.xml').async('string'));
const sldSz = presXml['p:presentation']?.['p:sldSz'];
const slideW = toInches(sldSz?.['@_cx'] || 12192000);
const slideH = toInches(sldSz?.['@_cy'] || 6858000);

const slideFiles = Object.keys(zip.files)
  .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
  .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));

let totalErrors = 0;
let totalWarnings = 0;

for (const file of slideFiles) {
  const xml = parser.parse(await zip.file(file).async('string'));
  const spTree = xml['p:sld']?.['p:cSld']?.['p:spTree'];
  const shapes = spTree?.['p:sp'] || [];
  const cxns = spTree?.['p:cxnSp'] || [];
  const pics = spTree?.['p:pic'] || [];

  const boxes = [];
  let connectorCount = cxns.length;
  let minFontFound = Infinity;
  const slideErrors = [];
  const slideWarnings = [];

  for (const sp of shapes) {
    const xfrm = sp['p:spPr']?.['a:xfrm'];
    const prst = sp['p:spPr']?.['a:prstGeom']?.['@_prst'];
    if (!xfrm?.['a:off'] || !xfrm?.['a:ext']) continue;

    const box = {
      name: sp['p:nvSpPr']?.['p:cNvPr']?.['@_name'] || 'shape',
      prst: prst || 'text',
      x: toInches(xfrm['a:off']['@_x']),
      y: toInches(xfrm['a:off']['@_y']),
      w: toInches(xfrm['a:ext']['@_cx']),
      h: toInches(xfrm['a:ext']['@_cy']),
    };

    if (prst === 'line') {
      connectorCount++;
      continue;
    }

    // Bounds check
    if (box.x < -0.02 || box.y < -0.02 || box.x + box.w > slideW + 0.02 || box.y + box.h > slideH + 0.02) {
      slideErrors.push(`Out of bounds: ${box.name} (${box.x.toFixed(2)}, ${box.y.toFixed(2)}, ${box.w.toFixed(2)}x${box.h.toFixed(2)})`);
    }

    // Check font sizes
    const paras = sp['p:txBody']?.['a:p'] || [];
    for (const p of paras) {
      const runs = p['a:r'] || [];
      for (const r of runs) {
        const sz = r['a:rPr']?.['@_sz'];
        if (sz) {
          const pt = Number(sz) / 100;
          if (pt < minFontFound) minFontFound = pt;
          if (pt < MIN_FONT_PT) {
            slideErrors.push(`Font too small (${pt}pt < ${MIN_FONT_PT}pt) in ${box.name}`);
          }
        }
      }
    }

    // Track actual diagram node boxes (roundRect/rect with non-trivial area, excluding tiny legend swatches)
    if ((prst === 'roundRect' || prst === 'rect') && box.w >= 0.5 && box.h >= 0.3) {
      boxes.push(box);
    }
  }

  // Pairwise overlap check among boxes (ignore parent-child containment)
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      if (isContained(a, b) || isContained(b, a)) continue;
      if (overlaps(a, b)) {
        slideErrors.push(`Node overlap: ${a.name} (${a.x.toFixed(2)},${a.y.toFixed(2)}) overlaps ${b.name} (${b.x.toFixed(2)},${b.y.toFixed(2)})`);
      }
    }
  }

  if (boxes.length < 3) {
    slideWarnings.push(`Low native box count (${boxes.length}); verify diagram is not a flat raster image.`);
  }
  if (connectorCount === 0) {
    slideWarnings.push('No native connectors/arrows detected.');
  }
  if (pics.length > 0 && boxes.length === 0) {
    slideErrors.push('Diagram appears to be a raster image with zero native shapes.');
  }

  totalErrors += slideErrors.length;
  totalWarnings += slideWarnings.length;

  console.log(`\n[Diagram QA] ${file}`);
  console.log(`  Native Boxes: ${boxes.length} | Connectors/Lines: ${connectorCount} | Images: ${pics.length} | Min Font: ${minFontFound === Infinity ? 'N/A' : `${minFontFound}pt`}`);
  if (slideErrors.length === 0 && slideWarnings.length === 0) {
    console.log('  Status: PASS');
  } else {
    for (const e of slideErrors) console.log(`  [ERROR] ${e}`);
    for (const w of slideWarnings) console.log(`  [WARN]  ${w}`);
  }
}

console.log(`\nSummary: ${totalErrors} error(s), ${totalWarnings} warning(s).`);
process.exit(totalErrors > 0 ? 1 : 0);
