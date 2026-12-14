# Existing Presentation Editing & Corruption Repair Guide

## 1. Golden Rule: Never Overwrite the Original
Before inspecting, editing, or repairing any user-supplied `.pptx`:
1. Copy `<input.pptx>` to `<input>.backup.<timestamp>.pptx`.
2. Perform all edits/repairs on a working copy and write to a new output path.

## 2. Diagnosing `"PowerPoint 發現檔案中的內容有問題。PowerPoint 可以嘗試修復簡報。"`
This PowerPoint warning is almost always caused by one of 6 OOXML defects:
1. **Corrupt ZIP structure**: Truncated archive or invalid central directory.
2. **Malformed XML**: Unescaped `&`, `<`, `>`, invalid control characters (`\x00-\x08`, `\x0B`, `\x0C`, `\x0E-\x1F`), or broken tags in `slide*.xml`, `presentation.xml`, or `[Content_Types].xml`.
3. **Dangling Relationships (`.rels`)**: A slide or presentation `.rels` file references a missing `slideLayout`, `image`, `chart`, or `notesSlide`.
4. **Missing `[Content_Types].xml` Overrides**: A slide, chart, or media extension is present in the ZIP but missing from `[Content_Types].xml`.
5. **Broken Slide List (`p:sldIdLst`)**: `ppt/presentation.xml` lists a `r:id` that does not exist in `ppt/_rels/presentation.xml.rels`, or duplicate `id` attributes.
6. **Corrupt Embedded Media / Charts**: Zero-byte image files or mismatched chart XML.

## 3. Automated Repair Workflow (`repair_pptx.mjs`)
```bash
node .agents/skills/presentation-mastery/scripts/repair_pptx.mjs <input.pptx> <output_repaired.pptx>
```
What `repair_pptx.mjs` does:
1. Creates a `.backup.pptx` copy automatically.
2. Runs full ZIP, XML, Content_Types, and Relationships diagnostics.
3. Strips illegal XML control characters (`\x00-\x08`, `\x0B`, `\x0C`, `\x0E-\x1F`).
4. Removes dangling `.rels` entries whose target files do not exist in the archive.
5. Re-packs a clean ZIP archive and runs `validate_pptx.mjs` to confirm integrity.
6. If the archive cannot be safely repaired in-place (e.g., severely truncated ZIP or unrecoverable XML), reports the exact failing parts and extracts all recoverable text so the deck can be cleanly rebuilt with Module 3.
