/**
 * Reusable PptxGenJS helpers for publication-grade Academic Architecture Diagrams.
 * All primitives generate native, editable PowerPoint shapes, connectors, and text boxes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function loadDiagramTokens(themeName = 'academic-conference') {
  const tokenPath = path.resolve(__dirname, '../templates/diagram-tokens.json');
  const allTokens = JSON.parse(fs.readFileSync(tokenPath, 'utf-8'));
  const tokens = allTokens[themeName];
  if (!tokens) {
    throw new Error(`Unknown diagram theme: ${themeName}`);
  }
  return tokens;
}

export function addDiagramHeader(slide, tokens, { title, subtitle, tag }) {
  const { typography, canvas } = tokens;
  if (tag) {
    slide.addText(tag, {
      x: canvas.marginX,
      y: 0.18,
      w: 3.2,
      h: 0.24,
      fontFace: typography.fontBody,
      fontSize: 9.5,
      bold: true,
      color: '1D4ED8',
      margin: 0,
    });
  }
  slide.addText(title, {
    x: canvas.marginX,
    y: tag ? 0.38 : 0.22,
    w: canvas.width - canvas.marginX * 2,
    h: 0.42,
    fontFace: typography.fontTitle,
    fontSize: typography.slideTitlePt,
    bold: true,
    color: '0F172A',
    margin: 0,
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: canvas.marginX,
      y: tag ? 0.78 : 0.66,
      w: canvas.width - canvas.marginX * 2,
      h: 0.26,
      fontFace: typography.fontBody,
      fontSize: typography.slideSubtitlePt,
      color: '475569',
      margin: 0,
    });
  }
  // Subtle divider line
  slide.addShape('line', {
    x: canvas.marginX,
    y: canvas.headerBottom,
    w: canvas.width - canvas.marginX * 2,
    h: 0,
    line: { color: 'E2E8F0', width: 1.0 },
  });
}

export function addGroupContainer(slide, tokens, { x, y, w, h, title, badge, role = 'container' }) {
  const style = tokens.roles[role] || tokens.roles.container;
  const { typography, spacing } = tokens;

  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: spacing.cornerRadius,
    fill: { color: style.fill },
    line: {
      color: style.border,
      width: style.borderWidth || 1.0,
      dashType: style.dashType || 'solid',
    },
  });

  if (title) {
    const labelText = badge ? `${badge}  ${title}` : title;
    slide.addText(labelText, {
      x: x + 0.12,
      y: y + 0.08,
      w: w - 0.24,
      h: 0.28,
      fontFace: typography.fontTitle,
      fontSize: typography.groupTitlePt,
      bold: true,
      color: style.titleColor,
      margin: 0,
      valign: 'middle',
    });
  }
}

export function addNode(slide, tokens, {
  x,
  y,
  w,
  h,
  title,
  subtitle = '',
  role = 'processing',
  align = 'center',
}) {
  const style = tokens.roles[role] || tokens.roles.processing;
  const { typography, spacing } = tokens;

  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: spacing.cornerRadius,
    fill: { color: style.fill },
    line: {
      color: style.border,
      width: style.borderWidth || 1.25,
      dashType: style.dashType || 'solid',
    },
  });

  const runs = [
    {
      text: title,
      options: {
        fontFace: typography.fontTitle,
        fontSize: typography.nodeTitlePt,
        bold: true,
        color: style.titleColor,
        breakLine: Boolean(subtitle),
      },
    },
  ];

  if (subtitle) {
    runs.push({
      text: subtitle,
      options: {
        fontFace: typography.fontBody,
        fontSize: typography.nodeBodyPt,
        bold: false,
        color: style.bodyColor,
      },
    });
  }

  slide.addText(runs, {
    x: x + 0.08,
    y: y + 0.05,
    w: w - 0.16,
    h: h - 0.10,
    align,
    valign: 'middle',
    margin: 0,
    lineSpacingMultiple: 1.12,
  });

  return {
    x,
    y,
    w,
    h,
    left: { x, y: y + h / 2 },
    right: { x: x + w, y: y + h / 2 },
    top: { x: x + w / 2, y },
    bottom: { x: x + w / 2, y: y + h },
  };
}

/**
 * Draw a straight directional connector between two points (x1, y1) -> (x2, y2).
 * Handles negative deltas cleanly via flipH / flipV.
 */
export function addArrow(slide, tokens, {
  from,
  to,
  type = 'primary',
  label = '',
  labelOffset = { dx: 0, dy: -0.22 },
  labelW = 1.1,
}) {
  const conn = tokens.connectors[type] || tokens.connectors.primary;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const x = Math.min(from.x, to.x);
  const y = Math.min(from.y, to.y);
  const w = Math.abs(dx);
  const h = Math.abs(dy);

  slide.addShape('line', {
    x,
    y,
    w: w < 0.001 ? 0 : w,
    h: h < 0.001 ? 0 : h,
    flipH: dx < 0,
    flipV: dy < 0,
    line: {
      color: conn.color,
      width: conn.width,
      dashType: conn.dashType,
      endArrowType: 'triangle',
    },
  });

  if (label) {
    const midX = (from.x + to.x) / 2 - labelW / 2 + (labelOffset.dx || 0);
    const midY = (from.y + to.y) / 2 - 0.11 + (labelOffset.dy || 0);
    slide.addText(label, {
      x: midX,
      y: midY,
      w: labelW,
      h: 0.22,
      fontFace: tokens.typography.fontBody,
      fontSize: tokens.typography.edgeLabelPt,
      color: conn.color,
      align: 'center',
      valign: 'middle',
      fill: { color: 'FFFFFF' },
      margin: 0,
    });
  }
}

/**
 * Draw an orthogonal polyline (array of {x, y} points) with an arrowhead on the final segment.
 * Ideal for clean feedback loops routed through top/bottom gutters without crossing nodes.
 */
export function addOrthogonalArrow(slide, tokens, {
  points,
  type = 'feedback',
  label = '',
  labelPos = null,
  labelW = 1.8,
}) {
  if (!points || points.length < 2) return;
  const conn = tokens.connectors[type] || tokens.connectors.feedback;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const isLast = i === points.length - 2;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const x = Math.min(p1.x, p2.x);
    const y = Math.min(p1.y, p2.y);
    const w = Math.abs(dx);
    const h = Math.abs(dy);

    slide.addShape('line', {
      x,
      y,
      w: w < 0.001 ? 0 : w,
      h: h < 0.001 ? 0 : h,
      flipH: dx < 0,
      flipV: dy < 0,
      line: {
        color: conn.color,
        width: conn.width,
        dashType: conn.dashType,
        ...(isLast ? { endArrowType: 'triangle' } : {}),
      },
    });
  }

  if (label && labelPos) {
    slide.addText(label, {
      x: labelPos.x - labelW / 2,
      y: labelPos.y - 0.12,
      w: labelW,
      h: 0.24,
      fontFace: tokens.typography.fontBody,
      fontSize: tokens.typography.edgeLabelPt,
      bold: false,
      color: conn.color,
      align: 'center',
      valign: 'middle',
      fill: { color: 'FFFFFF' },
      margin: 0,
    });
  }
}

export function addDiagramLegend(slide, tokens, { roles = ['input', 'processing', 'core', 'output', 'external'], showConnectors = true, footerNote = '' }) {
  const { canvas, typography } = tokens;
  const y = canvas.footerTop + 0.08;
  let cursorX = canvas.marginX;

  for (const roleKey of roles) {
    const style = tokens.roles[roleKey];
    if (!style) continue;
    slide.addShape('roundRect', {
      x: cursorX,
      y: y + 0.04,
      w: 0.22,
      h: 0.16,
      rectRadius: 0.04,
      fill: { color: style.fill },
      line: { color: style.border, width: 1.0, dashType: style.dashType || 'solid' },
    });
    const labelW = Math.max(0.55, style.label.length * 0.068 + 0.14);
    slide.addText(style.label, {
      x: cursorX + 0.25,
      y,
      w: labelW,
      h: 0.24,
      fontFace: typography.fontBody,
      fontSize: typography.legendPt,
      color: '475569',
      valign: 'middle',
      margin: 0,
    });
    cursorX += 0.25 + labelW + 0.06;
  }

  if (showConnectors) {
    // Primary solid arrow
    slide.addShape('line', {
      x: cursorX,
      y: y + 0.12,
      w: 0.28,
      h: 0,
      line: { color: tokens.connectors.primary.color, width: 1.5, endArrowType: 'triangle' },
    });
    slide.addText('Data Flow', {
      x: cursorX + 0.32,
      y,
      w: 0.72,
      h: 0.24,
      fontFace: typography.fontBody,
      fontSize: typography.legendPt,
      color: '475569',
      valign: 'middle',
      margin: 0,
    });
    cursorX += 1.08;

    // Feedback dashed arrow
    slide.addShape('line', {
      x: cursorX,
      y: y + 0.12,
      w: 0.28,
      h: 0,
      line: { color: tokens.connectors.feedback.color, width: 1.25, dashType: 'dash', endArrowType: 'triangle' },
    });
    slide.addText('Feedback', {
      x: cursorX + 0.32,
      y,
      w: 0.75,
      h: 0.24,
      fontFace: typography.fontBody,
      fontSize: typography.legendPt,
      color: '475569',
      valign: 'middle',
      margin: 0,
    });
  }

  if (footerNote) {
    slide.addText(footerNote, {
      x: canvas.width - canvas.marginX - 3.2,
      y,
      w: 3.2,
      h: 0.24,
      fontFace: typography.fontBody,
      fontSize: 9.5,
      color: '64748B',
      align: 'right',
      valign: 'middle',
      margin: 0,
    });
  }
}
