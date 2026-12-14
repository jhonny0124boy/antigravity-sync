#!/usr/bin/env node
/**
 * detect_fonts.mjs
 * Audits all fonts referenced in a PPTX and checks availability against host OS fonts.
 *
 * Usage: node detect_fonts.mjs <path-to.pptx>
 */
import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: node detect_fonts.mjs <path-to.pptx>");
  process.exit(1);
}

const buf = fs.readFileSync(inputPath);
const zip = await JSZip.loadAsync(buf);

const fontSet = new Set();
const typefaceRegex = /typeface="([^"]+)"/g;

for (const name of Object.keys(zip.files)) {
  if (zip.files[name].dir || !name.endsWith(".xml")) continue;
  const xml = await zip.files[name].async("string");
  let match;
  while ((match = typefaceRegex.exec(xml)) !== null) {
    const f = match[1];
    if (f && !f.startsWith("+")) {
      fontSet.add(f);
    }
  }
}

// Known Windows font filename mappings for common presentation & CJK fonts
const knownWinFonts = {
  "Microsoft JhengHei": ["msjh.ttc", "msjhbd.ttc"],
  "Microsoft YaHei": ["msyh.ttc"],
  "Noto Sans TC": ["NotoSansTC-VF.ttf", "NotoSansTC-Regular.otf"],
  "Noto Serif TC": ["NotoSerifTC-VF.ttf"],
  "DFKai-SB": ["kaiu.ttf"],
  "PMingLiU": ["mingliu.ttc"],
  "Arial": ["arial.ttf"],
  "Calibri": ["calibri.ttf"],
  "Segoe UI": ["segoeui.ttf"],
  "Consolas": ["consola.ttf"],
  "Cambria Math": ["cambria.ttc"],
  "Times New Roman": ["times.ttf"],
  "Verdana": ["verdana.ttf"]
};

let installedFiles = new Set();
const winFontsDir = "C:\\Windows\\Fonts";
if (process.platform === "win32" && fs.existsSync(winFontsDir)) {
  for (const f of fs.readdirSync(winFontsDir)) {
    installedFiles.add(f.toLowerCase());
  }
}

const fonts = [...fontSet].sort().map((font) => {
  if (process.platform !== "win32" || installedFiles.size === 0) {
    return { font, status: "unchecked_non_windows" };
  }
  const candidates = knownWinFonts[font];
  if (candidates) {
    const found = candidates.some((c) => installedFiles.has(c.toLowerCase()));
    return { font, status: found ? "installed" : "missing" };
  }
  const normalized = font.toLowerCase().replace(/\s+/g, "");
  const fuzzy = [...installedFiles].some((f) => f.includes(normalized));
  return { font, status: fuzzy ? "installed" : "unknown_verify_manually" };
});

const missing = fonts.filter((f) => f.status === "missing");
const report = {
  file: path.resolve(inputPath),
  totalFonts: fonts.length,
  missingCount: missing.length,
  passed: missing.length === 0,
  fonts
};

console.log(JSON.stringify(report, null, 2));
process.exit(report.passed ? 0 : 1);
