#!/usr/bin/env node
/**
 * repair_pptx.mjs
 * Safely backs up a potentially corrupted PPTX, diagnoses ZIP/XML/relationship defects,
 * strips illegal XML control characters, removes dangling relationship targets,
 * and writes a clean repaired PPTX without overwriting the original.
 *
 * Usage: node repair_pptx.mjs <input.pptx> <output-repaired.pptx>
 */
import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import { XMLValidator } from "fast-xml-parser";

const inputPath = process.argv[2];
const outputPath = process.argv[3];

if (!inputPath || !outputPath) {
  console.error("Usage: node repair_pptx.mjs <input.pptx> <output-repaired.pptx>");
  process.exit(1);
}

const absIn = path.resolve(inputPath);
const absOut = path.resolve(outputPath);

if (absIn === absOut) {
  console.error("Error: Output path must differ from input path to protect the original file.");
  process.exit(1);
}

// 1. Mandatory backup
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupPath = absIn.replace(/\.pptx$/i, `.backup.${stamp}.pptx`);
fs.copyFileSync(absIn, backupPath);

const report = {
  input: absIn,
  backup: backupPath,
  output: absOut,
  actions: [],
  unfixableErrors: [],
  repaired: false
};

function resolveRelTarget(relsFilePath, target) {
  if (target.startsWith("/")) return target.slice(1);
  const relsDir = path.posix.dirname(relsFilePath);
  const ownerDir = relsDir === "_rels" ? "" : path.posix.dirname(relsDir);
  return path.posix.normalize(path.posix.join(ownerDir, target));
}

try {
  const buf = fs.readFileSync(absIn);
  const zip = await JSZip.loadAsync(buf);
  const entries = new Set(Object.keys(zip.files));

  // 2. Sanitize illegal XML control characters in .xml and .rels
  // eslint-disable-next-line no-control-regex
  const illegalXmlChars = /[\x00-\x08\x0B\x0C\x0E-\x1F]/g;

  for (const name of entries) {
    if (zip.files[name].dir) continue;
    if (!name.endsWith(".xml") && !name.endsWith(".rels")) continue;

    let xml = await zip.files[name].async("string");
    if (illegalXmlChars.test(xml)) {
      xml = xml.replace(illegalXmlChars, "");
      zip.file(name, xml);
      report.actions.push(`Stripped illegal XML control characters from ${name}`);
    }

    // 3. Prune dangling relationship targets in .rels
    if (name.endsWith(".rels")) {
      const cleaned = xml.replace(/<Relationship\b[^>]*\/>/g, (tag) => {
        if (/TargetMode="External"/i.test(tag)) return tag;
        const m = tag.match(/Target="([^"]+)"/);
        if (!m) return tag;
        const target = m[1];
        if (/^https?:\/\//i.test(target) || /^mailto:/i.test(target)) return tag;
        const resolved = resolveRelTarget(name, target);
        if (!entries.has(resolved)) {
          report.actions.push(`Removed dangling relationship in ${name} -> ${target}`);
          return "";
        }
        return tag;
      });
      if (cleaned !== xml) {
        xml = cleaned;
        zip.file(name, xml);
      }
    }

    const valid = XMLValidator.validate(xml);
    if (valid !== true) {
      report.unfixableErrors.push(`Malformed XML in ${name}: ${valid.err?.msg} (line ${valid.err?.line})`);
    }
  }

  if (report.unfixableErrors.length === 0) {
    const outBuf = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, outBuf);
    report.repaired = true;
  }
} catch (err) {
  report.unfixableErrors.push(`ZIP/Read failure: ${err.message}`);
}

console.log(JSON.stringify(report, null, 2));
process.exit(report.repaired ? 0 : 1);
