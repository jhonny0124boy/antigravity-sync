#!/usr/bin/env node
/**
 * validate_pptx.mjs
 * Validates PPTX ZIP integrity, required OOXML parts, XML well-formedness,
 * internal relationship targets, and media file integrity.
 *
 * Usage: node validate_pptx.mjs <path-to.pptx>
 */
import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import { XMLParser, XMLValidator } from "fast-xml-parser";

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: node validate_pptx.mjs <path-to.pptx>");
  process.exit(1);
}

const report = {
  file: path.resolve(inputPath),
  valid: false,
  checks: {
    zipReadable: false,
    requiredPartsPresent: false,
    xmlWellFormed: false,
    relationshipsValid: false,
    mediaValid: false
  },
  slideCount: 0,
  mediaCount: 0,
  errors: [],
  warnings: []
};

function resolveRelTarget(relsFilePath, target) {
  // relsFilePath e.g. "ppt/slides/_rels/slide1.xml.rels" -> base dir "ppt/slides"
  if (target.startsWith("/")) return target.slice(1);
  const relsDir = path.posix.dirname(relsFilePath); // e.g. "ppt/slides/_rels" or "_rels"
  const ownerDir = relsDir === "_rels" ? "" : path.posix.dirname(relsDir);
  return path.posix.normalize(path.posix.join(ownerDir, target));
}

try {
  const buf = fs.readFileSync(inputPath);
  const zip = await JSZip.loadAsync(buf);
  report.checks.zipReadable = true;

  const entries = new Set(Object.keys(zip.files));

  // 1. Required OOXML parts
  const required = [
    "[Content_Types].xml",
    "_rels/.rels",
    "ppt/presentation.xml",
    "ppt/_rels/presentation.xml.rels"
  ];
  const missingReq = required.filter((r) => !entries.has(r));
  if (missingReq.length > 0) {
    report.errors.push(`Missing required OOXML parts: ${missingReq.join(", ")}`);
  } else {
    report.checks.requiredPartsPresent = true;
  }

  // 2. XML well-formedness for all .xml and .rels files
  let xmlErrors = 0;
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

  for (const name of entries) {
    if (zip.files[name].dir) continue;
    if (name.endsWith(".xml") || name.endsWith(".rels")) {
      const content = await zip.files[name].async("string");
      const res = XMLValidator.validate(content);
      if (res !== true) {
        xmlErrors++;
        report.errors.push(`Malformed XML in ${name}: ${res.err?.msg || "invalid XML"} (line ${res.err?.line})`);
      }
    }
  }
  if (xmlErrors === 0) {
    report.checks.xmlWellFormed = true;
  }

  // 3. Relationship target resolution
  let relErrors = 0;
  for (const name of entries) {
    if (!name.endsWith(".rels") || zip.files[name].dir) continue;
    const content = await zip.files[name].async("string");
    const parsed = parser.parse(content);
    let rels = parsed?.Relationships?.Relationship;
    if (!rels) continue;
    if (!Array.isArray(rels)) rels = [rels];

    for (const rel of rels) {
      const targetMode = rel["@_TargetMode"];
      const target = rel["@_Target"];
      if (!target || targetMode === "External") continue;
      if (/^https?:\/\//i.test(target) || /^mailto:/i.test(target)) continue;
      const resolved = resolveRelTarget(name, target);
      if (!entries.has(resolved)) {
        relErrors++;
        report.errors.push(`Dangling relationship in ${name}: Target="${target}" -> resolved "${resolved}" not found`);
      }
    }
  }
  if (relErrors === 0) {
    report.checks.relationshipsValid = true;
  }

  // 4. Slide count & Media integrity
  const slides = [...entries].filter((e) => /^ppt\/slides\/slide\d+\.xml$/.test(e));
  report.slideCount = slides.length;
  if (slides.length === 0) {
    report.warnings.push("Presentation contains 0 slides.");
  }

  const media = [...entries].filter((e) => e.startsWith("ppt/media/") && !zip.files[e].dir);
  report.mediaCount = media.length;
  let mediaErrors = 0;
  for (const m of media) {
    const data = await zip.files[m].async("uint8array");
    if (data.length === 0) {
      mediaErrors++;
      report.errors.push(`Empty media file: ${m}`);
    }
  }
  if (mediaErrors === 0) {
    report.checks.mediaValid = true;
  }

  report.valid =
    report.checks.zipReadable &&
    report.checks.requiredPartsPresent &&
    report.checks.xmlWellFormed &&
    report.checks.relationshipsValid &&
    report.checks.mediaValid;
} catch (err) {
  report.errors.push(`Fatal error reading PPTX: ${err.message}`);
}

console.log(JSON.stringify(report, null, 2));
process.exit(report.valid ? 0 : 1);
