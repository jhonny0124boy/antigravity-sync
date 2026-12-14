# Presentation Mastery Skill

A complete, reusable Antigravity Agent Skill for planning, designing, generating, editing, rendering, validating, and repairing Microsoft PowerPoint (`.pptx`) presentations.

## Directory Structure

```text
.agents/skills/presentation-mastery/
├── SKILL.md                          # Core skill instructions & auto-routing
├── README.md                         # Overview, setup, and usage guide
├── references/
│   ├── design-guidelines.md          # 5 design systems, CJK typography, layout rules
│   ├── academic-presentation.md      # Research/thesis slide structure & rigor rules
│   ├── pptx-generation.md            # PptxGenJS patterns & native object guidelines
│   ├── quality-assurance.md          # 4-tier QA gate & visual inspection checklist
│   └── pptx-repair.md                # Corruption diagnosis & safe repair workflow
├── scripts/
│   ├── package.json                  # Node.js dependencies (pptxgenjs, jszip, fast-xml-parser, sharp)
│   ├── validate_pptx.mjs             # ZIP, XML, Content_Types, Relationships, Media validator
│   ├── detect_overflow.mjs           # Text overflow, out-of-bounds & overlap detector
│   ├── detect_fonts.mjs              # Font inventory & OS font availability checker
│   ├── render_slides.mjs             # Per-slide PNG renderer (PowerPoint COM + LibreOffice fallback)
│   ├── create_montage.mjs            # Visual QA contact-sheet montage generator
│   └── repair_pptx.mjs               # Safe backup, diagnostics & XML/relationship repair tool
├── templates/
│   ├── README.md                     # Design system overview
│   └── design-tokens.json            # Reusable color & typography tokens (5 themes)
└── examples/
    ├── README.md                     # Example usage
    └── generate_test_deck.mjs        # 8-slide end-to-end verification deck generator
```

## Dependencies & Setup

Requires **Node.js 18+** (tested on Node.js v22.11.0).

```bash
npm install --prefix .agents/skills/presentation-mastery/scripts
```

For slide rendering:
- **Windows**: Uses installed **Microsoft PowerPoint** via COM automation (no extra install required).
- **macOS / Linux (or Windows without Office)**: Uses **LibreOffice** (`soffice`) + `pdftoppm`.

## Example Prompts

- 「使用 presentation-mastery 製作一份學術簡報。」
- 「使用 presentation-mastery 將這篇論文整理成 15 頁簡報。」
- 「使用 presentation-mastery 美化現有 PowerPoint。」
- 「使用 presentation-mastery 檢查 PPTX 是否損壞。」
- 「使用 presentation-mastery 修復 PowerPoint。」
- 「使用 presentation-mastery 將 PDF 轉換成可編輯簡報。」
