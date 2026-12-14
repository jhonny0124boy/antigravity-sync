# Presentation Quality Assurance (4-Tier Gate)

Never claim a presentation is complete just because the generation script succeeded. Every deck MUST pass all 4 tiers and report each tier's exact status.

## Tier 1: File Integrity (`validate_pptx.mjs`)
- Valid ZIP archive (readable by `jszip` with zero corrupt entries).
- Required OOXML parts present: `[Content_Types].xml`, `_rels/.rels`, `ppt/presentation.xml`, `ppt/_rels/presentation.xml.rels`.
- Every `.xml` and `.rels` file parses cleanly with `fast-xml-parser`.
- Every internal relationship target (`Target="..."`) resolves to an existing entry in the ZIP (no dangling slide, layout, master, chart, or media references).
- All embedded media files are non-empty.

## Tier 2: Layout, Overflow & Font Checks (`detect_overflow.mjs` + `detect_fonts.mjs`)
- **Out-of-Bounds**: Flag any shape/text/table/image extending outside the slide canvas (`x < 0`, `y < 0`, `x + w > slideW`, `y + h > slideH`).
- **Text Overflow**: Estimate rendered line count from character width (weighting CJK characters at `1.0em` and Latin at `0.55em`), font size, and box dimensions; flag boxes where estimated text height exceeds box height.
- **Object Overlap**: Flag unexpected bounding-box intersections between sibling content shapes (excluding intentional background cards/containers).
- **Font Audit**: List all fonts referenced in the PPTX and verify they exist on the host OS (`C:\Windows\Fonts` on Windows) so PowerPoint won't silently substitute broken fonts.

## Tier 3: Slide Rendering & Visual QA (`render_slides.mjs` + `create_montage.mjs`)
- Render every slide to PNG (via Microsoft PowerPoint COM on Windows, or LibreOffice `soffice` + `pdftoppm` cross-platform).
- Assemble all slide PNGs into a labeled contact sheet (`montage.png`).
- Visually inspect `montage.png` (and individual slides if needed) for:
  - CJK + Latin readability and line wrapping
  - Contrast, alignment, and visual consistency
  - Image aspect ratio (no stretching)
  - Balanced whitespace (neither cramped nor empty)

## Tier 4: Content & Compatibility Verification
- Verify zero typos, title-content alignment, logical order, no duplicate slides/points, faithful numbers and citations.
- Report **Microsoft PowerPoint Compatibility** explicitly:
  - `VERIFIED`: Opened and exported cleanly via Microsoft PowerPoint (`POWERPNT.EXE` COM).
  - `NOT VERIFIED`: PowerPoint not installed on host (rendered via LibreOffice only).
