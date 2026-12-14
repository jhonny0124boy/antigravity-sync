# Academic Diagram Design Workflow & Specification

A rigorous, publication-grade engineering workflow for designing and generating **editable academic architecture diagrams** in Microsoft PowerPoint (`.pptx`) suitable for top-tier conferences (ACL, NeurIPS, SIGIR, KDD, CVPR), research proposals, and MS/PhD thesis defenses.

---

## 1. Supported Diagram Types

| Diagram Type | Typical Layout | Primary Focus |
|---|---|---|
| **Model Architecture Diagram** | Left-to-Right (L→R) or Bottom-to-Top | Layers, encoders/decoders, attention, fusion, loss heads, tensor flow |
| **Research Framework Diagram** | Top-to-Bottom (T→B) or Phased L→R | Research phases, hypotheses, data sources, validation loop |
| **System Architecture Diagram** | Layered / Modular Containers | Subsystems, APIs, databases, external services, runtime boundaries |
| **Data Flow Diagram (DFD)** | L→R Pipeline | Raw input → preprocessing → feature/index stores → inference → output |
| **Methodology Flowchart** | T→B or L→R with Decision/Loop | Stepwise algorithm, branching conditions, iterative refinement |
| **Conceptual Framework Diagram** | Structured Matrix / Hub-and-Spoke | Constructs, latent relationships, theoretical dimensions |
| **LLM / RAG / Agent Architecture** | L→R + Tool/Memory Loops | Prompt/Query → Retriever/KB → LLM Planner/Reasoner → Tools/Memory → Verifier → Response |
| **Recommendation System Architecture** | Multi-Stage Funnel / Dual-Tower | User/Item inputs → Candidate Generation → Graph/LLM Encoding → Ranking/Re-ranking → Output |

---

## 2. Tool Hierarchy & Editability Policy

1. **Mermaid (`.mmd`)**: Rapid structural drafting in Phase 2 to validate node count, layering, grouping, and edge directions before writing layout code.
2. **draw.io (`.drawio` / XML)**: Optional visual planning & manual refinement for highly complex multi-layer architectures.
3. **PptxGenJS (Primary Generator)**: Produces **native, fully editable PowerPoint objects** (`roundRect`, `rect`, `line` connectors with arrowheads, grouped containers, native text boxes).
4. **PowerPoint (`.pptx`)**: Final integration, rendering, and presenter-ready editing.

> **Strict Rule**: Do **NOT** rely on AI-generated raster images as architecture diagrams. All core nodes, group containers, labels, and arrows MUST be native editable PowerPoint shapes/connectors/text boxes. If an SVG icon or formula is needed, keep all surrounding text and structural nodes natively editable.

---

## 3. Professional Design Standards

### A. Layout & Grid
- **Direction**: Prefer **Left-to-Right (L→R)** on `16:9` widescreen slides (`13.333 × 7.5 in`), or **Top-to-Bottom (T→B)** for layered stacks.
- **Safe Canvas**: Reserve `x: 0.45..12.88 in`, `y: 1.15..6.85 in` for the diagram body (header above `1.05 in`, footer/legend below `6.95 in`).
- **Grid Alignment**: Snap all nodes and containers to a consistent grid (`0.05 in` or `0.10 in` increments). Maintain uniform gaps (`≥ 0.25 in` between sibling nodes, `≥ 0.35 in` between major stages).
- **Zero Overlaps & Crossings**:
  - Never overlap text with shapes or borders.
  - Avoid crossing arrows; route feedback/loop arrows cleanly along the top or bottom gutter.
  - Keep arrows out of text bounding boxes.

### B. Visual Design
- **Academic Restraint**: Flat, crisp vector aesthetic. No heavy drop shadows, no flashy gradients, no decorative clip-art.
- **Typography**:
  - Consistent font family (`Microsoft JhengHei` / `Segoe UI` / `Arial`, monospace `Consolas` for symbols/dimensions).
  - Slide Title: `22–26 pt Bold`; Group Header: `12–13 pt Bold`; Node Title: `11–13 pt Bold`; Node Subtitle / Details: `10–11 pt Regular`; Edge Label: `9.5–10.5 pt`. **Never use text smaller than 9.5 pt.**
- **Semantic Color Palette** (loaded from `templates/diagram-tokens.json`):
  - Use a restrained, purposeful palette where color encodes **functional role**, not decoration.

### C. Information Hierarchy (Mandatory Semantic Roles)
Every diagram must visually distinguish these roles rather than putting all text into identical boxes:
1. **Input**: Soft slate/sky tint, subtle border — raw queries, user history, documents, datasets.
2. **Processing**: Clean white/light-gray card with neutral border — preprocessing, tokenization, parsing, filtering.
3. **Core Modules**: Primary academic accent tint + stronger border — proposed model components, encoders, reasoning engines, loss functions.
4. **Data Flow**: Directional solid arrows (`primary` flow) vs. dashed arrows (`feedback` / `auxiliary` / `training-only` flow), with concise edge labels.
5. **Output**: Distinct emerald/teal tint + crisp border — predictions, ranked lists, generated responses, evaluation metrics.
6. **External Components**: Dashed container or warm amber/neutral tint — external KB, vector DB, LLM APIs, tool sandboxes, human-in-the-loop.

---

## 4. Six-Phase Academic Diagram Workflow

### Phase 1: Content Analysis
Analyze the source paper, thesis, or specification and extract a structured inventory:
- Node names (exact terminology, no renaming)
- Node responsibilities (1 short phrase each)
- Inputs and outputs (including data/tensor shapes if provided)
- Inter-module relationships & dependencies
- Primary data flow vs. feedback/training loops
- **Clarification Gate**: If module relationships or boundaries are ambiguous, **ask the user before drawing**.

### Phase 2: Structure Planning
Create a **Mermaid (`.mmd`)** (or draw.io) draft first to verify:
- Total node count (aim for 6–14 core nodes per slide; split into overview + zoom-in if larger)
- Layering / stage grouping (3–5 horizontal stages on 16:9)
- Arrow directionality and feedback routing
- Aspect ratio fit (`16:9` widescreen balance)

### Phase 3: Visual Design
Define the exact visual specification using `templates/diagram-tokens.json`:
- Color palette & role mapping (Input / Processing / Core / Output / External / Container)
- Typography scale (Title, Group, Node, Detail, Edge Label)
- Grid coordinates (`x, y, w, h`), margins, padding, and arrow anchor points

### Phase 4: PowerPoint Generation
Generate the `.pptx` using **PptxGenJS** and `scripts/diagram_helpers.mjs`:
- Draw group containers first (back layer)
- Draw connectors/arrows second (middle layer, anchored to exact box edges)
- Draw nodes and edge labels on top (front layer) so lines never cut across text
- Include a compact bottom **Legend** explaining color roles and solid vs. dashed arrows

### Phase 5: Rendering & Inspection (Mandatory)
Run the full automated + visual QA pipeline:
```bash
node .agents/skills/presentation-mastery/scripts/validate_pptx.mjs <diagram.pptx>
node .agents/skills/presentation-mastery/scripts/validate_diagram.mjs <diagram.pptx>
node .agents/skills/presentation-mastery/scripts/detect_overflow.mjs <diagram.pptx>
node .agents/skills/presentation-mastery/scripts/detect_fonts.mjs <diagram.pptx>
node .agents/skills/presentation-mastery/scripts/render_slides.mjs <diagram.pptx> <out_dir/slides>
```
Then visually inspect the rendered PNG with `read_file` to verify:
- No text overflow or clipping
- No node-node overlap
- Correct arrow directions and clean routing (no arrows crossing text)
- Balanced whitespace and readability at projection size

### Phase 6: Revision Loop
If any automated check or visual inspection reveals an issue:
1. Diagnose exact coordinate, font-size, or routing defect.
2. Update the generator script.
3. Re-run generation, automated QA, and PNG rendering, then re-inspect.
Never claim completion merely because the script exited with code 0.

---

## 5. Strict Academic Integrity Constraints

- **No Hallucinated Modules**: Never add models, layers, losses, or components not present in the source research.
- **Preserve Technical Logic**: Never alter data flow direction, training vs. inference boundaries, or dependency order.
- **Accuracy Over Aesthetics**: Never oversimplify a complex architecture to the point of losing key technical information.
- **Readability Floor**: Never shrink text below readable projection thresholds (`≥ 9.5 pt` for edge labels, `≥ 10.5 pt` for node details, `≥ 12 pt` for node titles).

---

## 6. Standard Deliverables Package

When delivering an academic diagram, organize outputs cleanly and provide:
1. Editable PowerPoint (`.pptx`)
2. Generator source code (`.mjs`)
3. Rendered PNG preview (`slide_01.png` / `preview.png`)
4. Architecture draft (`diagram.mmd` Mermaid and/or `.drawio`)
5. Visual design specification summary (palette, typography, layout grid)
6. Automated QA & visual inspection report (`validate_pptx`, `validate_diagram`, `detect_overflow`, `detect_fonts`, visual review)
