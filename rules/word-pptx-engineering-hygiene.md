---
description: Engineering hygiene for Microsoft Word COM editing, TOC/figure-list integrity, and visual-first PowerPoint generation.
---

# Word & PowerPoint Engineering Hygiene

1. **Word COM Lock-Free & Loop-Safe Editing**:
   - Always copy the target `.docx` to a scratch path (`work_copy.docx`), run Word COM edits on the scratch copy, verify completion, and copy back — preventing hidden "File in Use" modal stalls and orphaned `~$` lock files.
   - Never modify `$p.Range.Text` inside a `foreach ($p in $doc.Paragraphs)` loop without an indexed `for` loop and boolean guard flags (prevents infinite re-enumeration).

2. **Preserve Paragraph Styles & Always Verify TOC / Figure List**:
   - When replacing body paragraph text via Word COM, trim the trailing paragraph mark (`$r.End = $r.End - 1`) before setting `$r.Text` so adjacent Heading styles never leak onto body paragraphs.
   - After any Word edit that changes text length, headings, or figures:
     1. Verify no body paragraph accidentally inherited `Heading` / `標題` style.
     2. Refresh `TablesOfContents` and `Fields`.
     3. Sync manual `圖目錄` / `表目錄` page numbers against actual Arabic body page numbers (`Information(1)`).
     4. Verify `.docx` ZIP integrity (`testzip() is None`).

3. **Visual-First Slides & Linear Navigation**:
   - Prefer diagrams, flowcharts, funnels, and structured visual cards over bullet-point text walls.
   - Any top progress/navigation bar must advance strictly left-to-right without skipping or jumping back.
   - Check text contrast on dark-filled shapes (never place dark red text on dark navy/teal/blue fills).
   - After re-rendering any diagram PNG (e.g., Chrome headless), verify the file's `LastWriteTime` and visually inspect the rendered slide via PowerPoint COM before reporting completion.
   - For academic paper-reading decks: use plain-language explanations with concrete examples (no unexplained jargon), explicitly label **Training vs. Inference stage** and **which components use LLMs vs. non-LLM**, keep terminology consistent across slides, and place the paper source/year/title in subtle gray text at the slide footer.
