---
name: presentation-mastery
description: A professional end-to-end presentation engineering skill for planning, generating, editing, rendering, validating, and repairing PowerPoint presentations.
---

# Presentation Mastery

End-to-end engineering workflow for **planning, designing, generating, editing, rendering, validating, and repairing** editable Microsoft PowerPoint (`.pptx`) presentations.

> **Core Rule**: Never deliver a `.pptx` file solely because the generator script exited with code 0. Every generated or modified presentation MUST pass **File Integrity Validation**, **Slide Rendering**, **Visual QA (Montage + Overflow + Font Check)**, and **Content Verification**, with an explicit status breakdown distinguishing each verification tier.

---

## Auto-Routing: Select Modules by User Intent

| User Request Pattern | Active Modules |
|---|---|
| Create a new deck from topic, brief, PDF, Word, or notes | Module 1 (Planning) → Module 2 (Design) → Module 3 (Generation) → Module 5 (QA) |
| Turn an academic paper / thesis into a presentation | Module 1 → Module 4 (Academic) → Module 7 (Academic Diagrams) → Module 2 → Module 3 → Module 5 |
| Design a standalone academic architecture / framework / pipeline diagram | Module 7 (Academic Diagram Design) → Module 5 (QA) |
| Restyle, beautify, add/remove slides in an existing `.pptx` | Module 6 (Edit & Repair) → Module 2 → Module 5 |
| Check if a `.pptx` is corrupted or has layout/font issues | Module 5 (QA) |
| Fix `"PowerPoint 發現檔案中的內容有問題"` / repair `.pptx` | Module 6 (Repair Diagnostics) → Module 5 |
| Convert PDF into an editable `.pptx` | Module 1 (Extract & Structure) → Module 2 → Module 3 → Module 5 |

---

## Module 1: Presentation Planning

Before writing any slide-generation code:
1. **Analyze Sources**: Read all provided PDFs, Word docs, PPTX files, papers, or notes. Extract exact facts, metrics, citations, and terminology. **Never fabricate numbers, citations, or experimental results.**
2. **Define Purpose & Audience**: Identify goal (defense, seminar, pitch, executive review), target audience expertise, and speaking duration.
3. **Structure & Slide Budget**: Recommend an appropriate slide count (typically 1–1.5 min per slide) with a clear narrative arc (Context → Problem → Method/Solution → Evidence → Takeaways).
4. **Slide-by-Slide Outline**: For every slide, specify:
   - Action-oriented title (conclusion or key takeaway, not a generic label).
   - 3–5 concise bullet points or structured visual blocks (no wall-of-text paragraphs).
   - Visual element plan (chart, table, diagram, image, or equation).
   - Primary vs. supplementary info (move deep notes to speaker notes or appendix).

---

## Module 2: Professional Slide Design

Read [references/design-guidelines.md](./references/design-guidelines.md) for full typography, spacing, and layout rules.

1. **Aspect Ratio**: Support `16:9` (default, `13.333 × 7.5 in`) and `4:3` (`10 × 7.5 in`).
2. **Design Systems** (tokens in `templates/design-tokens.json`):
   - `professional-academic`: Thesis defenses, seminars, university lectures.
   - `minimal-modern`: Tech demos, product walkthroughs, engineering reviews.
   - `corporate-business`: Executive briefings, KPI reviews, strategy decks.
   - `visual-storytelling`: Keynotes, dark-theme narratives, pitch decks.
   - `research-presentation`: Conference papers, model architectures, ablation studies.
   Auto-select the best fit for the topic unless the user specifies one.
3. **CJK + Latin Typography**:
   - Windows default: `Microsoft JhengHei` (Traditional Chinese) or `Noto Sans TC` paired with `Segoe UI` / `Arial`, monospace `Consolas`.
   - Minimum body font size: **14 pt** (prefer 15–18 pt); captions/footnotes **11–12 pt**; slide titles **24–28 pt**.
4. **Visual Discipline**: High contrast (≥ 4.5:1), consistent margins (`≥ 0.5 in`), generous whitespace, zero decorative clutter, no raw text dumps.

---

## Module 3: PowerPoint Generation

Read [references/pptx-generation.md](./references/pptx-generation.md) before writing generator scripts.

1. **Technology**: Use **PptxGenJS** (Node.js, installed in `scripts/node_modules`) as the primary generator.
2. **Native Editable Objects First**:
   - Use native PowerPoint text boxes, shapes, connectors, tables, and native charts (`slide.addChart`).
   - **Never** rasterize an entire slide into a single flat image.
   - Only use high-DPI PNG/SVG-rendered PNGs for photographs, external figures, or complex LaTeX equations that PowerPoint cannot render natively.
3. **Structural Cleanliness**:
   - Use consistent slide masters (`defineSlideMaster`) for headers, footers, and slide numbers.
   - Keep all coordinates strictly within slide bounds (`x + w ≤ slideWidth - margin`, `y + h ≤ slideHeight - footerHeight`).
   - Preserve proper media relationships and clean UTF-8 XML.

---

## Module 4: Academic Presentation

Read [references/academic-presentation.md](./references/academic-presentation.md) when building paper, thesis, or research decks.

1. **Supported Sections**: Research Background, Motivation, Problem Definition, Research Questions, Literature Review, Related Work Comparison, Methodology, Model/System Architecture, Mathematical Formulas, Loss Functions, Dataset, Experimental Setup, Evaluation Metrics, Experimental Results, Ablation Study, Discussion, Limitations, Conclusion, Future Work.
2. **Academic Rigor**:
   - Preserve exact model names, symbols, variables, equations, and technical terminology.
   - Translate complex model architectures into clean, layered block diagrams using native shapes & arrows.
   - Present comparative literature and experimental results in structured tables or faithful native charts.
   - **Zero fabrication**: Never invent citations, baselines, metrics, or results. Always cite the source paper/table/figure.
   - Explain complex equations in plain language (define key symbols + intuition) so the presenter can explain them clearly.

---

## Module 5: Presentation Quality Assurance (Mandatory Gate)

Read [references/quality-assurance.md](./references/quality-assurance.md) for the full QA checklist and thresholds.

Run all automated QA scripts in `scripts/` after generating or editing a `.pptx`:

```bash
# 1. File Integrity (ZIP, XML, Relationships, Media)
node .agents/skills/presentation-mastery/scripts/validate_pptx.mjs <deck.pptx>

# 2. Text Overflow & Overlap Heuristic Check
node .agents/skills/presentation-mastery/scripts/detect_overflow.mjs <deck.pptx>

# 3. Font Audit (CJK & System Font Availability)
node .agents/skills/presentation-mastery/scripts/detect_fonts.mjs <deck.pptx>

# 4. Render Every Slide to PNG (PowerPoint COM on Windows, LibreOffice fallback)
node .agents/skills/presentation-mastery/scripts/render_slides.mjs <deck.pptx> <out_dir/slides>

# 5. Generate Visual QA Montage
node .agents/skills/presentation-mastery/scripts/create_montage.mjs <out_dir/slides> <out_dir/montage.png>
```

### Visual & Content Inspection
- Inspect `montage.png` and individual slide PNGs using `read_file` to verify layout balance, CJK rendering, contrast, image aspect ratios, and absence of overlaps or clipping.
- Verify content accuracy: no typos, title-content alignment, logical slide flow, no duplicate content, faithful numbers and citations.

### Automatic Repair Loop
If any check fails:
1. Diagnose root cause (XML/relationship error, overflow, overlap, missing font, or visual defect).
2. Fix the generator script or `.pptx` XML.
3. Regenerate and re-run the **full** QA pipeline (up to 3 iterations).
4. Report verification status **honestly**, explicitly separating:
   - **PPTX Structure Validation** (`validate_pptx.mjs`)
   - **Slide Rendering** (`render_slides.mjs`)
   - **Visual QA Inspection** (Montage + `detect_overflow.mjs` + `detect_fonts.mjs`)
   - **Microsoft PowerPoint Compatibility** (verified via PowerPoint COM open/export, or explicitly marked `NOT VERIFIED` if PowerPoint is unavailable)

---

## Module 6: Existing Presentation Editing & Repair

Read [references/pptx-repair.md](./references/pptx-repair.md) before modifying or repairing any user-supplied `.pptx`.

1. **Never Overwrite Original**: Always create a timestamped backup (`<name>.backup.pptx`) before any modification.
2. **Diagnostic & Repair Script**:
   ```bash
   node .agents/skills/presentation-mastery/scripts/repair_pptx.mjs <input.pptx> <output_repaired.pptx>
   ```
3. **Corruption Diagnosis** (`"PowerPoint 發現檔案中的內容有問題。PowerPoint 可以嘗試修復簡報。"`):
   - Inspect ZIP integrity, `[Content_Types].xml`, `_rels/.rels`, `ppt/presentation.xml`, slide XML well-formedness, dangling relationship targets, missing media files, and broken chart/embedded object references.
   - If safe in-place XML repair is possible, repair and re-validate via Module 5.
   - If corruption is too severe for safe in-place repair, report the exact root cause and offer to rebuild a clean, editable `.pptx` from the recoverable text/media content.

---

## Module 7: Academic Diagram Design

Read [references/academic-diagram-design.md](./references/academic-diagram-design.md) and load `templates/diagram-tokens.json` whenever designing or generating academic diagrams (standalone or inside a research deck).

1. **Supported Diagram Types**:
   - Model Architecture, Research Framework, System Architecture, Data Flow Diagram (DFD), Methodology Flowchart, Conceptual Framework, LLM / RAG / Agent Architecture, Recommendation System Architecture.
2. **Tool Hierarchy**:
   - **Mermaid (`.mmd`)** / **draw.io** for Phase 2 structural planning.
   - **PptxGenJS** + `scripts/diagram_helpers.mjs` for native editable PowerPoint shapes, containers, text boxes, and directional connectors.
   - **Never** rely on AI-generated raster images as architecture diagrams.
3. **Six-Phase Workflow**:
   - **Phase 1 (Content Analysis)**: Extract exact nodes, responsibilities, I/O, module relationships, data flows, and dependencies. Ask the user if any relationship is ambiguous.
   - **Phase 2 (Structure Planning)**: Draft Mermaid (`.mmd`) to verify node count, layering, grouping, arrow direction, and 16:9 balance.
   - **Phase 3 (Visual Design)**: Apply semantic role tokens (`Input`, `Processing`, `Core Module`, `Output`, `External Component`, `Module Group`) from `templates/diagram-tokens.json`.
   - **Phase 4 (PowerPoint Generation)**: Generate editable `.pptx` using `scripts/diagram_helpers.mjs` (containers → connectors → nodes → legend).
   - **Phase 5 (Rendering & Inspection)**: Run `validate_pptx.mjs`, `validate_diagram.mjs`, `detect_overflow.mjs`, `detect_fonts.mjs`, and `render_slides.mjs`, then inspect the rendered PNG via `read_file`.
   - **Phase 6 (Revision)**: Fix any layout, overflow, overlap, or arrow-routing defects and re-verify before reporting completion.
4. **Strict Academic Fidelity**: Never invent modules, never alter technical logic, never sacrifice accuracy for aesthetics, and never use unreadable text sizes.
5. **Deliverables**: Editable `.pptx`, generator `.mjs` code, rendered PNG preview, Mermaid/draw.io draft, design spec summary, and automated QA report.
