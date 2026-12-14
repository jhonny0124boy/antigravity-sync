#!/usr/bin/env node
/**
 * generate_test_deck.mjs
 * Generates an 8-slide verification deck covering:
 * 1. Title Slide (標題頁)
 * 2. Structured Text Slide (一般文字頁)
 * 3. Image Slide (圖片頁)
 * 4. Data Table Slide (表格頁)
 * 5. Native Chart Slide (統計圖表頁)
 * 6. Native Flowchart Slide (流程圖頁)
 * 7. Mathematical Formula Slide (數學公式頁)
 * 8. Conclusion Slide (結論頁)
 *
 * Usage: node generate_test_deck.mjs <output.pptx>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dirname, "../scripts/package.json"));
const PptxGenJS = require("pptxgenjs");
const sharp = require("sharp");

const outputPath = process.argv[2] || path.resolve("presentation-mastery-output/test_deck.pptx");
fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });

const tokens = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../templates/design-tokens.json"), "utf-8")
);
const theme = tokens["research-presentation"];

// Generate a clean sample visual PNG for Slide 3 (System Architecture Illustration)
const sampleImgPath = path.join(path.dirname(path.resolve(outputPath)), "sample_figure.png");
const sampleSvg = `<svg width="960" height="540" xmlns="http://www.w3.org/2000/svg">
  <rect width="960" height="540" rx="16" fill="#F1F5F9"/>
  <rect x="40" y="40" width="880" height="70" rx="10" fill="#0F2942"/>
  <text x="480" y="84" text-anchor="middle" font-family="Segoe UI, Arial" font-size="26" font-weight="bold" fill="#FFFFFF">End-to-End Presentation Verification Pipeline</text>
  <rect x="60" y="150" width="240" height="150" rx="12" fill="#FFFFFF" stroke="#0F2942" stroke-width="3"/>
  <text x="180" y="210" text-anchor="middle" font-family="Segoe UI, Arial" font-size="22" font-weight="bold" fill="#0F2942">1. OOXML Build</text>
  <text x="180" y="248" text-anchor="middle" font-family="Segoe UI, Arial" font-size="16" fill="#475569">Editable Shapes &amp; Charts</text>
  <rect x="360" y="150" width="240" height="150" rx="12" fill="#FFFFFF" stroke="#059669" stroke-width="3"/>
  <text x="480" y="210" text-anchor="middle" font-family="Segoe UI, Arial" font-size="22" font-weight="bold" fill="#059669">2. Structural QA</text>
  <text x="480" y="248" text-anchor="middle" font-family="Segoe UI, Arial" font-size="16" fill="#475569">ZIP / XML / Rels / Fonts</text>
  <rect x="660" y="150" width="240" height="150" rx="12" fill="#FFFFFF" stroke="#0F2942" stroke-width="3"/>
  <text x="780" y="210" text-anchor="middle" font-family="Segoe UI, Arial" font-size="22" font-weight="bold" fill="#0F2942">3. Visual QA</text>
  <text x="780" y="248" text-anchor="middle" font-family="Segoe UI, Arial" font-size="16" fill="#475569">Render PNG + Montage</text>
  <line x1="300" y1="225" x2="352" y2="225" stroke="#059669" stroke-width="5"/>
  <polygon points="358,225 344,215 344,235" fill="#059669"/>
  <line x1="600" y1="225" x2="652" y2="225" stroke="#059669" stroke-width="5"/>
  <polygon points="658,225 644,215 644,235" fill="#059669"/>
  <rect x="60" y="350" width="840" height="130" rx="12" fill="#0F2942"/>
  <text x="480" y="405" text-anchor="middle" font-family="Segoe UI, Arial" font-size="22" font-weight="bold" fill="#FFFFFF">Automated Repair Loop: Diagnose -&gt; Fix -&gt; Re-verify</text>
  <text x="480" y="445" text-anchor="middle" font-family="Segoe UI, Arial" font-size="16" fill="#CBD5E1">Zero silent failures | 100% native PowerPoint editability</text>
</svg>`;
await sharp(Buffer.from(sampleSvg)).png().toFile(sampleImgPath);

// Generate a crisp mathematical formula PNG for Slide 7
const formulaImgPath = path.join(path.dirname(path.resolve(outputPath)), "formula_loss.png");
const formulaSvg = `<svg width="1050" height="150" xmlns="http://www.w3.org/2000/svg">
  <rect width="1050" height="150" rx="12" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2"/>
  <text x="525" y="88" text-anchor="middle" font-family="Cambria Math, Georgia, serif" font-size="30" fill="#0F2942">
    L_total = L_CE(y, ŷ) + λ₁ · L_KL(q(z|x) ‖ p(z)) + λ₂ · ‖θ‖₂²
  </text>
</svg>`;
await sharp(Buffer.from(formulaSvg)).png().toFile(formulaImgPath);

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pptx.author = "Presentation Mastery Skill";
pptx.title = "Presentation Mastery 驗證簡報";
pptx.subject = "End-to-End PowerPoint Automation & QA Verification";

pptx.defineSlideMaster({
  title: "CONTENT_MASTER",
  background: { color: theme.bg },
  objects: [
    { rect: { x: 0, y: 0, w: 13.333, h: 0.09, fill: { color: theme.primary } } },
    { rect: { x: 0, y: 0.09, w: 3.2, h: 0.04, fill: { color: theme.accent } } },
    { line: { x: 0.6, y: 7.02, w: 12.133, h: 0, line: { color: theme.border, width: 0.75 } } },
    {
      text: {
        text: "Presentation Mastery Skill | Automated Verification Deck",
        options: { x: 0.6, y: 7.08, w: 9.0, h: 0.3, fontSize: 10, color: theme.muted, fontFace: theme.fontBody }
      }
    }
  ],
  slideNumber: { x: 11.8, y: 7.08, w: 0.93, h: 0.3, fontSize: 10, color: theme.muted, fontFace: theme.fontBody, align: "right" }
});

function addHeader(slide, title, subtitle) {
  slide.addText(title, {
    x: 0.6, y: 0.32, w: 12.1, h: 0.55,
    fontSize: 25, bold: true, color: theme.primary, fontFace: theme.fontTitle
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.6, y: 0.85, w: 12.1, h: 0.32,
      fontSize: 13, color: theme.muted, fontFace: theme.fontBody
    });
  }
}

// ============================================================
// Slide 1: 標題頁 (Title Slide)
// ============================================================
const s1 = pptx.addSlide();
s1.background = { color: theme.primary };
s1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.25, h: 7.5, fill: { color: theme.accent } });
s1.addText("PRESENTATION MASTERY SKILL", {
  x: 1.0, y: 1.5, w: 11.0, h: 0.45,
  fontSize: 14, bold: true, color: "34D399", fontFace: theme.fontBody, charSpacing: 3
});
s1.addText("專業簡報自動化與品質驗證系統", {
  x: 1.0, y: 2.1, w: 11.2, h: 1.1,
  fontSize: 38, bold: true, color: "FFFFFF", fontFace: theme.fontTitle
});
s1.addText("End-to-End Planning, Native PPTX Generation, Visual QA & Repair", {
  x: 1.0, y: 3.3, w: 11.0, h: 0.6,
  fontSize: 18, color: "CBD5E1", fontFace: theme.fontBody
});
s1.addShape(pptx.ShapeType.line, { x: 1.0, y: 4.3, w: 4.5, h: 0, line: { color: theme.accent, width: 2.5 } });
s1.addText("Antigravity Agent Skill Verification Suite\nTheme: Research Presentation (16:9)  |  2026", {
  x: 1.0, y: 4.7, w: 10.0, h: 0.9,
  fontSize: 14, color: "94A3B8", fontFace: theme.fontBody, lineSpacingMultiple: 1.4
});

// ============================================================
// Slide 2: 一般文字頁 (Structured Text Slide)
// ============================================================
const s2 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
addHeader(s2, "核心設計原則與中英混排規範", "Core Principles for Readable, Editable Academic & Technical Presentations");

const cards = [
  {
    title: "01. 原生可編輯物件優先",
    body: "全面採用 PowerPoint 原生文字框、幾何圖形、表格與圖表，避免將整頁簡報轉為不可編輯的點陣圖。"
  },
  {
    title: "02. 清晰視覺層級與留白",
    body: "每頁聚焦單一核心結論，維持 25% 以上留白，字級嚴格控管（標題 24–28pt、內文 14–16pt）。"
  },
  {
    title: "03. 四層自動化品質閘門",
    body: "依序執行 ZIP/XML 結構驗證、溢出與字型檢查、逐頁渲染 Montage 視覺審查與相容性確認。"
  }
];

cards.forEach((c, i) => {
  const x = 0.6 + i * 4.15;
  s2.addShape(pptx.ShapeType.roundRect, {
    x, y: 1.45, w: 3.85, h: 4.9,
    fill: { color: theme.surface }, line: { color: theme.border, width: 1 }, rectRadius: 0.08
  });
  s2.addShape(pptx.ShapeType.rect, { x, y: 1.45, w: 3.85, h: 0.12, fill: { color: i === 1 ? theme.accent : theme.primary } });
  s2.addText(c.title, {
    x: x + 0.25, y: 1.85, w: 3.35, h: 0.55,
    fontSize: 17, bold: true, color: theme.primary, fontFace: theme.fontTitle
  });
  s2.addText(c.body, {
    x: x + 0.25, y: 2.55, w: 3.35, h: 3.3,
    fontSize: 15, color: theme.text, fontFace: theme.fontBody, lineSpacingMultiple: 1.35, valign: "top"
  });
});

// ============================================================
// Slide 3: 圖片頁 (Image Slide)
// ============================================================
const s3 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
addHeader(s3, "系統驗證管線示意圖", "Embedded High-DPI Figure with Aspect-Ratio Preservation");
s3.addImage({ path: sampleImgPath, x: 0.7, y: 1.4, w: 8.2, h: 4.61 });
s3.addShape(pptx.ShapeType.roundRect, {
  x: 9.2, y: 1.4, w: 3.5, h: 4.61,
  fill: { color: theme.surface }, line: { color: theme.border, width: 1 }, rectRadius: 0.08
});
s3.addText("圖片整合規範", {
  x: 9.45, y: 1.65, w: 3.0, h: 0.45,
  fontSize: 17, bold: true, color: theme.primary, fontFace: theme.fontTitle
});
s3.addText(
  "• 嚴格鎖定原始長寬比，避免圖片拉伸變形。\n\n• 高解析度 PNG 嵌入，確保投影與匯出清晰。\n\n• 右側搭配重點解說，協助報告者引導聽眾視線。",
  {
    x: 9.45, y: 2.2, w: 3.0, h: 3.5,
    fontSize: 14, color: theme.text, fontFace: theme.fontBody, lineSpacingMultiple: 1.3, valign: "top"
  }
);

// ============================================================
// Slide 4: 表格頁 (Data Table Slide)
// ============================================================
const s4 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
addHeader(s4, "相關技術工具比較表", "Technology Selection Matrix for PPTX Generation & Verification");

const tableRows = [
  [
    { text: "工具 / 方案", options: { bold: true, fill: theme.primary, color: "FFFFFF" } },
    { text: "核心角色", options: { bold: true, fill: theme.primary, color: "FFFFFF" } },
    { text: "可編輯性", options: { bold: true, fill: theme.primary, color: "FFFFFF" } },
    { text: "本機環境狀態", options: { bold: true, fill: theme.primary, color: "FFFFFF" } }
  ],
  ["PptxGenJS (Node.js)", "原生 PPTX 生成引擎", "100% 原生可編輯", "已安裝 (Node v22.11)"],
  ["JSZip + fast-xml-parser", "ZIP / XML 驗證與修復", "直接操作 OOXML", "已安裝 (scripts/)"],
  ["Microsoft PowerPoint COM", "逐頁渲染與相容性驗證", "官方引擎最高保真", "已安裝 (Office16)"],
  ["Sharp (Node.js)", "Montage 拼圖與公式轉圖", "高解析度 PNG 輸出", "已安裝 (scripts/)"],
  ["LibreOffice (備援)", "跨平台 PDF / 圖片轉換", "無 Office 時自動備援", "視環境選用"]
];

s4.addTable(tableRows, {
  x: 0.6, y: 1.45, w: 12.13, h: 4.5,
  fontFace: theme.fontBody, fontSize: 14, color: theme.text,
  border: { type: "solid", color: theme.border, pt: 1 },
  fill: { color: "FFFFFF" },
  valign: "middle",
  colW: [3.2, 3.2, 2.8, 2.93]
});

// ============================================================
// Slide 5: 統計圖表頁 (Native Chart Slide)
// ============================================================
const s5 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
addHeader(s5, "模型效能基準比較（原生可編輯圖表）", "Native PowerPoint Bar Chart — Values Editable Directly in PowerPoint");

const chartData = [
  { name: "Baseline A", labels: ["Recall@10", "NDCG@10", "MRR", "F1-Score"], values: [68.2, 54.5, 51.0, 62.4] },
  { name: "Proposed Method", labels: ["Recall@10", "NDCG@10", "MRR", "F1-Score"], values: [79.6, 66.8, 63.2, 74.1] }
];

s5.addChart(pptx.ChartType.bar, chartData, {
  x: 0.6, y: 1.4, w: 8.3, h: 5.2,
  barDir: "col",
  barGrouping: "clustered",
  chartColors: [theme.secondary, theme.accent],
  showLegend: true,
  legendPos: "t",
  showValue: true,
  dataLabelFontSize: 11,
  valAxisMaxVal: 100,
  catAxisLabelFontFace: theme.fontBody,
  valAxisLabelFontFace: theme.fontBody
});

s5.addShape(pptx.ShapeType.roundRect, {
  x: 9.2, y: 1.4, w: 3.53, h: 5.2,
  fill: { color: theme.surface }, line: { color: theme.border, width: 1 }, rectRadius: 0.08
});
s5.addText("關鍵數據解讀", {
  x: 9.45, y: 1.7, w: 3.0, h: 0.45,
  fontSize: 17, bold: true, color: theme.primary, fontFace: theme.fontTitle
});
s5.addText(
  "• Recall@10 提升 +11.4%\n\n• NDCG@10 提升 +12.3%\n\n• 圖表為 PowerPoint 原生 Chart 物件，可於投影片內直接點擊「編輯資料」修改數值。\n\n• 資料註記：此頁為 Skill 測試用合成示範數據。",
  {
    x: 9.45, y: 2.25, w: 3.0, h: 4.0,
    fontSize: 14, color: theme.text, fontFace: theme.fontBody, lineSpacingMultiple: 1.3, valign: "top"
  }
);

// ============================================================
// Slide 6: 流程圖頁 (Native Flowchart Slide)
// ============================================================
const s6 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
addHeader(s6, "簡報自動化製作與修復流程圖", "Native Editable Flowchart Built with PowerPoint Shapes & Arrows");

const steps = [
  { num: "STEP 1", title: "內容規劃", desc: "解析論文/文件\n建立敘事大綱" },
  { num: "STEP 2", title: "設計系統", desc: "套用主題配色\n與中英字型規範" },
  { num: "STEP 3", title: "原生生成", desc: "PptxGenJS 產出\n可編輯 PPTX" },
  { num: "STEP 4", title: "結構與溢出", desc: "ZIP/XML/Rels\n與版面溢出檢查" },
  { num: "STEP 5", title: "視覺驗證", desc: "PowerPoint 渲染\nMontage 審查" }
];

steps.forEach((st, i) => {
  const x = 0.55 + i * 2.52;
  s6.addShape(pptx.ShapeType.roundRect, {
    x, y: 2.2, w: 2.15, h: 2.6,
    fill: { color: i === 4 ? theme.accent : theme.primary },
    rectRadius: 0.1
  });
  s6.addText(st.num, {
    x, y: 2.38, w: 2.15, h: 0.35,
    fontSize: 11, bold: true, color: "CBD5E1", fontFace: theme.fontBody, align: "center"
  });
  s6.addText(st.title, {
    x, y: 2.8, w: 2.15, h: 0.45,
    fontSize: 17, bold: true, color: "FFFFFF", fontFace: theme.fontTitle, align: "center"
  });
  s6.addText(st.desc, {
    x: x + 0.1, y: 3.4, w: 1.95, h: 1.1,
    fontSize: 13, color: "F1F5F9", fontFace: theme.fontBody, align: "center", lineSpacingMultiple: 1.3
  });
  if (i < steps.length - 1) {
    s6.addShape(pptx.ShapeType.rightArrow, {
      x: x + 2.2, y: 3.3, w: 0.28, h: 0.35,
      fill: { color: theme.secondary }
    });
  }
});

s6.addText("所有流程方塊與箭頭皆為 PowerPoint 原生幾何物件，可自由拖曳、改色與重新排列。", {
  x: 0.6, y: 5.5, w: 12.1, h: 0.5,
  fontSize: 14, italic: true, color: theme.muted, fontFace: theme.fontBody, align: "center"
});

// ============================================================
// Slide 7: 數學公式頁 (Mathematical Formula Slide)
// ============================================================
const s7 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
addHeader(s7, "多目標聯合損失函數（Mathematical Formulation）", "High-DPI Display Equation Paired with Editable Symbol Definitions");

s7.addImage({ path: formulaImgPath, x: 1.4, y: 1.45, w: 10.5, h: 1.75 });

const symRows = [
  [
    { text: "符號 (Symbol)", options: { bold: true, fill: theme.primary, color: "FFFFFF" } },
    { text: "數學意義", options: { bold: true, fill: theme.primary, color: "FFFFFF" } },
    { text: "口頭報告直覺說明", options: { bold: true, fill: theme.primary, color: "FFFFFF" } }
  ],
  ["L_CE(y, ŷ)", "交叉熵分類損失 (Cross-Entropy)", "衡量模型預測機率與真實標籤的誤差"],
  ["L_KL(q ‖ p)", "KL 散度正則項 (KL Divergence)", "約束潛在表徵分佈接近先驗分佈，防止過擬合"],
  ["λ₁, λ₂ · ‖θ‖₂²", "權重係數與 L2 權重衰減", "平衡各損失項貢獻並控制模型參數複雜度"]
];

s7.addTable(symRows, {
  x: 0.8, y: 3.55, w: 11.73, h: 2.9,
  fontFace: theme.fontBody, fontSize: 14, color: theme.text,
  border: { type: "solid", color: theme.border, pt: 1 },
  valign: "middle",
  colW: [2.4, 4.1, 5.23]
});

// ============================================================
// Slide 8: 結論頁 (Conclusion Slide)
// ============================================================
const s8 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
addHeader(s8, "結論與後續應用方向", "Summary & Ready-to-Use Workflows for Future Presentations");

s8.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 1.45, w: 12.13, h: 3.6,
  fill: { color: theme.surface }, line: { color: theme.border, width: 1 }, rectRadius: 0.08
});

s8.addText(
  "1. 完整可重複使用：六大模組涵蓋規劃、設計、原生生成、學術簡報、四層品質檢查與損壞修復。\n\n" +
  "2. 高度可編輯與中英相容：採用 PptxGenJS 產出原生物件，搭配微軟正黑體確保繁中排版清晰。\n\n" +
  "3. 實證品質保證：整合 Microsoft PowerPoint COM 逐頁渲染與 Montage 視覺檢查，拒絕盲目交付。",
  {
    x: 0.95, y: 1.75, w: 11.4, h: 3.0,
    fontSize: 16, color: theme.text, fontFace: theme.fontBody, lineSpacingMultiple: 1.4, valign: "top"
  }
);

s8.addShape(pptx.ShapeType.roundRect, {
  x: 0.6, y: 5.35, w: 12.13, h: 1.2,
  fill: { color: theme.primary }, rectRadius: 0.08
});
s8.addText("立即呼叫範例：「使用 presentation-mastery 將這篇論文整理成 15 頁簡報」", {
  x: 0.8, y: 5.65, w: 11.73, h: 0.6,
  fontSize: 18, bold: true, color: "FFFFFF", fontFace: theme.fontTitle, align: "center"
});

await pptx.writeFile({ fileName: outputPath });
console.log(JSON.stringify({ generated: path.resolve(outputPath), slides: 8 }, null, 2));
