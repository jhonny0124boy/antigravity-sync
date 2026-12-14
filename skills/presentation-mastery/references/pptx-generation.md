# PowerPoint Generation Reference (PptxGenJS)

## 1. Why PptxGenJS
- Runs natively on Node.js (zero Python requirement).
- Produces clean, standards-compliant OOXML (`.pptx`) with **100% editable native PowerPoint objects** (text boxes, shapes, connectors, tables, native charts).
- Full UTF-8 support for Traditional Chinese, Simplified Chinese, Japanese, and Latin mixed text.

## 2. Essential Patterns

### Slide Master & Consistent Chrome
```javascript
import PptxGenJS from "pptxgenjs";

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pptx.author = "Presentation Mastery";
pptx.title = "Deck Title";

pptx.defineSlideMaster({
  title: "CONTENT_MASTER",
  background: { color: theme.bg },
  objects: [
    { rect: { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: theme.primary } } },
    { line: { x: 0.6, y: 7.05, w: 12.133, h: 0, line: { color: theme.border, width: 0.75 } } },
    {
      text: {
        text: "Footer Text | Source",
        options: { x: 0.6, y: 7.1, w: 9.0, h: 0.3, fontSize: 10, color: theme.muted, fontFace: theme.fontBody }
      }
    }
  ],
  slideNumber: { x: 12.0, y: 7.1, w: 0.73, h: 0.3, fontSize: 10, color: theme.muted, align: "right" }
});
```

### Native Charts (`slide.addChart`)
- Use `pptx.ChartType.bar`, `pptx.ChartType.line`, `pptx.ChartType.pie`, `pptx.ChartType.scatter`.
- Always set `showValue: true` (for small series), `chartColors`, `catAxisLabelFontFace`, `valAxisLabelFontFace`, and clear legend placement so PowerPoint renders crisp editable charts.

### Native Flowcharts & Architecture Diagrams
- Build blocks with `pptx.ShapeType.roundRect` or `pptx.ShapeType.rect` + centered text.
- Connect blocks with `pptx.ShapeType.rightArrow`, `downArrow`, or `line` with `endArrowType: "triangle"`.
- Never flatten diagrams into screenshots unless they are external figures from a paper.

### Mathematical Formulas
- For clean inline/display equations: render crisp high-DPI SVG → PNG via `sharp` (transparent background, exact theme color) OR use structured Unicode math in a styled callout card with `Consolas` / `Cambria Math` so the text remains editable.

### Safe Bounds Rule
- Never place any object with `x < 0.3`, `y < 0.2`, `x + w > 13.03`, or `y + h > 7.35` (for `LAYOUT_WIDE`).
- Always set `shrinkText: false` during QA so `detect_overflow.mjs` catches genuine text overflow instead of hiding it silently.
