# Presentation Mastery Examples

This directory contains runnable examples demonstrating how to use `presentation-mastery` to generate, render, validate, and visually inspect PowerPoint decks.

## Verification Deck (`generate_test_deck.mjs`)

Generates an 8-slide Traditional Chinese + English academic/technical verification deck covering:
1. Title Slide (標題頁)
2. Structured Text Slide (一般文字頁)
3. Visual / Image Slide (圖片頁)
4. Data Table Slide (表格頁)
5. Native Chart Slide (統計圖表頁)
6. Native Flowchart Slide (流程圖頁)
7. Mathematical Formula Slide (數學公式頁)
8. Conclusion Slide (結論頁)

Run from `scripts/`:
```bash
node ../examples/generate_test_deck.mjs <output.pptx>
```
