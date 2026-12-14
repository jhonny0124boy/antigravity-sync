# Professional Slide Design Guidelines

## 1. Canvas & Grid
- **16:9 Widescreen (Default)**: `13.333 × 7.5 in` (`LAYOUT_WIDE`).
  - Safe margins: Left/Right `0.6 in`, Top `0.45 in`, Bottom `0.55 in` (reserving footer/page-number band).
  - Content zone: `x = 0.6..12.73 in`, `y = 1.25..6.85 in`.
- **4:3 Standard**: `10.0 × 7.5 in` (`LAYOUT_4x3`).
  - Safe margins: Left/Right `0.5 in`, Top `0.45 in`, Bottom `0.55 in`.

## 2. Five Reusable Design Systems (`templates/design-tokens.json`)
| Theme ID | Best For | Palette Mood |
|---|---|---|
| `professional-academic` | Thesis defense, seminar, university course | Deep Navy + Slate + Burnt Orange accent on crisp white |
| `minimal-modern` | Product demo, engineering review, startup | Charcoal + Electric Cobalt on clean white |
| `corporate-business` | Executive summary, quarterly KPI, strategy | Executive Teal + Warm Gold on light neutral |
| `visual-storytelling` | Keynote, pitch deck, narrative showcase | Obsidian Dark + Coral accent with high-contrast light text |
| `research-presentation` | Conference paper, ML/AI architecture, ablations | Oxford Blue + Emerald highlight on structured white |

## 3. Typography & CJK + Latin Harmony
- **Primary CJK Font (Windows)**: `Microsoft JhengHei` (微軟正黑體) or `Noto Sans TC`.
- **Secondary / Code Font**: `Consolas` for equations, identifiers, and code snippets.
- **Type Scale**:
  - Cover Title: `34–40 pt` Bold
  - Slide Title: `24–28 pt` Bold (single line preferred, max 2 lines)
  - Section / Card Header: `16–18 pt` Bold
  - Body Text: `14–16 pt` Regular (never below `13 pt` for body)
  - Table Cells: `12–14 pt`
  - Captions / Citations / Footers: `10–12 pt` Muted
- **CJK Spacing**: Leave slightly more line spacing (`lineSpacingMultiple: 1.2–1.3`) when mixing Traditional Chinese and English so ascenders/descenders and full-width glyphs breathe cleanly.

## 4. Anti-Clutter & Visual Hierarchy
- **One Core Idea per Slide**: Title states the takeaway; body supports it with at most 3–5 concise points or 2–3 visual cards.
- **No Wall of Text**: Keep bullets ≤ 18 words (or ≤ 35 CJK characters) per line.
- **Whitespace**: Maintain at least 25–30% open breathing room on every slide.
- **Visual Anchors**: Pair text with native charts, structured tables, architectural block diagrams, or high-contrast KPI callouts. Avoid decorative clip-art or random gradients.
