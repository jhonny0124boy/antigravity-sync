#!/usr/bin/env node
/**
 * detect_overflow.mjs
 * Heuristic check for out-of-bounds shapes, text overflow (CJK + Latin aware),
 * and unexpected overlaps between content shapes.
 *
 * Usage: node detect_overflow.mjs <path-to.pptx>
 */
import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import { XMLParser } from "fast-xml-parser";

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: node detect_overflow.mjs <path-to.pptx>");
  process.exit(1);
}

const EMU_PER_INCH = 914400;
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

function asArray(v) {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

function estimateTextHeightInches(paragraphs, boxWIn, defaultFontPt = 16) {
  if (boxWIn <= 0.1) return 0;
  const usableW = Math.max(0.2, boxWIn - 0.16);
  let totalHeightPt = 0;

  for (const p of paragraphs) {
    const runs = asArray(p["a:r"]);
    let lineCharsEm = 0;
    let maxPt = defaultFontPt;

    for (const r of runs) {
      const text = typeof r["a:t"] === "string" ? r["a:t"] : String(r["a:t"] ?? "");
      const szAttr = r["a:rPr"]?.["@_sz"];
      const pt = szAttr ? Number(szAttr) / 100 : defaultFontPt;
      if (pt > maxPt) maxPt = pt;
      for (const ch of text) {
        // CJK / full-width ~1.0em, Latin ~0.55em
        const code = ch.codePointAt(0);
        const isWide = code > 0x2e7f;
        lineCharsEm += isWide ? 1.0 : 0.55;
      }
    }

    const charsPerLine = Math.max(1, (usableW * 72) / maxPt);
    const wrappedLines = Math.max(1, Math.ceil(lineCharsEm / charsPerLine));
    totalHeightPt += wrappedLines * (maxPt * 1.28) + 4;
  }

  return totalHeightPt / 72;
}

const buf = fs.readFileSync(inputPath);
const zip = await JSZip.loadAsync(buf);

// Read slide dimensions
let slideWIn = 13.333;
let slideHIn = 7.5;
if (zip.files["ppt/presentation.xml"]) {
  const presXml = await zip.files["ppt/presentation.xml"].async("string");
  const pres = parser.parse(presXml);
  const sldSz = pres?.["p:presentation"]?.["p:sldSz"];
  if (sldSz?.["@_cx"] && sldSz?.["@_cy"]) {
    slideWIn = Number(sldSz["@_cx"]) / EMU_PER_INCH;
    slideHIn = Number(sldSz["@_cy"]) / EMU_PER_INCH;
  }
}

const slideFiles = Object.keys(zip.files)
  .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
  .sort((a, b) => Number(a.match(/slide(\d+)/)[1]) - Number(b.match(/slide(\d+)/)[1]));

const issues = [];

for (const sf of slideFiles) {
  const slideNum = Number(sf.match(/slide(\d+)/)[1]);
  const xml = await zip.files[sf].async("string");
  const parsed = parser.parse(xml);
  const spTree = parsed?.["p:sld"]?.["p:cSld"]?.["p:spTree"];
  if (!spTree) continue;

  const shapes = asArray(spTree["p:sp"]);
  const textBoxes = [];

  for (const sp of shapes) {
    const xfrm = sp["p:spPr"]?.["a:xfrm"];
    if (!xfrm?.["a:off"] || !xfrm?.["a:ext"]) continue;

    const x = Number(xfrm["a:off"]["@_x"]) / EMU_PER_INCH;
    const y = Number(xfrm["a:off"]["@_y"]) / EMU_PER_INCH;
    const w = Number(xfrm["a:ext"]["@_cx"]) / EMU_PER_INCH;
    const h = Number(xfrm["a:ext"]["@_cy"]) / EMU_PER_INCH;
    const name = sp["p:nvSpPr"]?.["p:cNvPr"]?.["@_name"] || "Shape";

    // Out of bounds check (allow 0.05 in tolerance)
    if (x < -0.05 || y < -0.05 || x + w > slideWIn + 0.05 || y + h > slideHIn + 0.05) {
      issues.push({
        slide: slideNum,
        type: "out_of_bounds",
        element: name,
        box: { x: +x.toFixed(2), y: +y.toFixed(2), w: +w.toFixed(2), h: +h.toFixed(2) },
        detail: `Exceeds slide bounds (${slideWIn.toFixed(2)} x ${slideHIn.toFixed(2)} in)`
      });
    }

    // Text overflow check
    const txBody = sp["p:txBody"];
    if (txBody) {
      const paragraphs = asArray(txBody["a:p"]);
      const fullText = paragraphs
        .flatMap((p) => asArray(p["a:r"]).map((r) => String(r["a:t"] ?? "")))
        .join("")
        .trim();

      if (fullText.length > 0) {
        const estH = estimateTextHeightInches(paragraphs, w);
        if (estH > h * 1.18 && estH - h > 0.2) {
          issues.push({
            slide: slideNum,
            type: "text_overflow",
            element: name,
            box: { x: +x.toFixed(2), y: +y.toFixed(2), w: +w.toFixed(2), h: +h.toFixed(2) },
            detail: `Estimated text height (${estH.toFixed(2)} in) exceeds box height (${h.toFixed(2)} in). Preview: "${fullText.slice(0, 40)}..."`
          });
        }
        textBoxes.push({ name, x, y, w, h, text: fullText.slice(0, 30) });
      }
    }
  }

  // Pairwise overlap check among text-bearing shapes
  for (let i = 0; i < textBoxes.length; i++) {
    for (let j = i + 1; j < textBoxes.length; j++) {
      const a = textBoxes[i];
      const b = textBoxes[j];
      const overlapX = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
      const overlapY = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      const area = overlapX * overlapY;
      const minArea = Math.min(a.w * a.h, b.w * b.h);
      if (area > 0.15 && area / minArea > 0.15) {
        issues.push({
          slide: slideNum,
          type: "text_overlap",
          element: `${a.name} <-> ${b.name}`,
          detail: `Overlap area ${area.toFixed(2)} sq in ("${a.text}" vs "${b.text}")`
        });
      }
    }
  }
}

const report = {
  file: path.resolve(inputPath),
  slideSizeInches: { w: +slideWIn.toFixed(3), h: +slideHIn.toFixed(3) },
  slidesChecked: slideFiles.length,
  issueCount: issues.length,
  passed: issues.length === 0,
  issues
};

console.log(JSON.stringify(report, null, 2));
process.exit(report.passed ? 0 : 1);
