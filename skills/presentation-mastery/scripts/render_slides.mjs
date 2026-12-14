#!/usr/bin/env node
/**
 * render_slides.mjs
 * Renders every slide of a PPTX into PNG images.
 * - Windows: Uses Microsoft PowerPoint COM automation (also verifies real PowerPoint compatibility).
 * - Cross-platform fallback: Uses LibreOffice (soffice) + pdftoppm.
 *
 * Usage: node render_slides.mjs <input.pptx> <output-dir>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const inputPath = process.argv[2];
const outputDir = process.argv[3];

if (!inputPath || !outputDir) {
  console.error("Usage: node render_slides.mjs <input.pptx> <output-dir>");
  process.exit(1);
}

const absInput = path.resolve(inputPath);
const absOut = path.resolve(outputDir);
fs.mkdirSync(absOut, { recursive: true });

// Clean previous slide PNGs
for (const f of fs.readdirSync(absOut)) {
  if (f.toLowerCase().endsWith(".png")) {
    fs.unlinkSync(path.join(absOut, f));
  }
}

const report = {
  file: absInput,
  outputDir: absOut,
  engine: null,
  powerpointVerified: false,
  slideImages: [],
  success: false,
  error: null
};

function renderWithPowerPointCOM() {
  const psScript = `
$ErrorActionPreference = 'Stop'
$ppt = New-Object -ComObject PowerPoint.Application
try {
  $pres = $ppt.Presentations.Open('${absInput.replace(/'/g, "''")}', $true, $false, $false)
  try {
    $i = 1
    foreach ($slide in $pres.Slides) {
      $outFile = Join-Path '${absOut.replace(/'/g, "''")}' ("slide_{0:D2}.png" -f $i)
      $slide.Export($outFile, "PNG", 1920, 1080)
      $i++
    }
  } finally {
    $pres.Close()
  }
} finally {
  $ppt.Quit()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
}
`;
  execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", psScript], {
    stdio: "pipe",
    timeout: 120000
  });
}

function renderWithLibreOffice() {
  const pdfDir = path.join(absOut, "_tmp_pdf");
  fs.mkdirSync(pdfDir, { recursive: true });
  execFileSync("soffice", ["--headless", "--convert-to", "pdf", "--outdir", pdfDir, absInput], {
    stdio: "pipe",
    timeout: 120000
  });
  const pdfFile = fs.readdirSync(pdfDir).find((f) => f.endsWith(".pdf"));
  if (!pdfFile) throw new Error("LibreOffice did not produce a PDF.");
  execFileSync("pdftoppm", ["-png", "-r", "150", path.join(pdfDir, pdfFile), path.join(absOut, "slide")], {
    stdio: "pipe",
    timeout: 120000
  });
}

try {
  if (process.platform === "win32") {
    try {
      renderWithPowerPointCOM();
      report.engine = "Microsoft PowerPoint COM";
      report.powerpointVerified = true;
    } catch (comErr) {
      // Fallback to LibreOffice
      renderWithLibreOffice();
      report.engine = "LibreOffice + pdftoppm";
      report.powerpointVerified = false;
    }
  } else {
    renderWithLibreOffice();
    report.engine = "LibreOffice + pdftoppm";
    report.powerpointVerified = false;
  }

  report.slideImages = fs
    .readdirSync(absOut)
    .filter((f) => f.toLowerCase().endsWith(".png"))
    .sort()
    .map((f) => path.join(absOut, f));

  report.success = report.slideImages.length > 0;
  if (!report.success) {
    report.error = "Renderer completed but no PNG files were generated.";
  }
} catch (err) {
  report.error = err.message;
}

console.log(JSON.stringify(report, null, 2));
process.exit(report.success ? 0 : 1);
