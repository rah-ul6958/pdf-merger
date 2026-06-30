import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

export interface TextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontName: string;
}

export interface TextLine {
  items: TextItem[];
  y: number;
  xMin: number;
  xMax: number;
}

export interface TableCell {
  text: string;
  x: number;
  y: number;
  colSpan: number;
}

export interface TableRegion {
  rows: TextLine[];
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

export interface PageContent {
  page: number;
  lines: TextLine[];
  tables: TableRegion[];
  freeText: TextLine[];
  width: number;
  height: number;
}

export async function extractPdfText(pdfBytes: Uint8Array): Promise<{ text: string; numPages: number }> {
  const doc = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
  let text = '';

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => item.str)
      .join(' ');
    text += pageText + '\n';
  }

  return { text: text.trim(), numPages: doc.numPages };
}

export async function extractPdfContent(pdfBytes: Uint8Array): Promise<{ pages: PageContent[]; numPages: number }> {
  const doc = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
  const pages: PageContent[] = [];

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 1.0 });
    const content = await page.getTextContent();

    const items: TextItem[] = [];
    for (const item of content.items as any[]) {
      if (!item.str || !item.str.trim()) continue;

      const tx = item.transform;
      const x = tx[4];
      const y = tx[5];
      const fontSize = Math.abs(tx[0]) || Math.abs(tx[3]) || 12;

      items.push({
        str: item.str,
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(item.width),
        height: Math.round(item.height),
        fontSize: Math.round(fontSize),
        fontName: item.fontName || '',
      });
    }

    items.sort((a, b) => b.y - a.y || a.x - b.x);

    const lines = groupIntoLines(items);
    const { tables, freeText } = detectTables(lines, viewport.width);

    pages.push({
      page: i,
      lines,
      tables,
      freeText,
      width: viewport.width,
      height: viewport.height,
    });
  }

  return { pages, numPages: doc.numPages };
}

function groupIntoLines(items: TextItem[]): TextLine[] {
  if (items.length === 0) return [];

  const lines: TextLine[] = [];
  let currentLine: TextItem[] = [items[0]];
  let currentY = items[0].y;

  for (let i = 1; i < items.length; i++) {
    const item = items[i];
    if (Math.abs(item.y - currentY) <= 4) {
      currentLine.push(item);
    } else {
      currentLine.sort((a, b) => a.x - b.x);
      lines.push({
        items: currentLine,
        y: currentY,
        xMin: Math.min(...currentLine.map(it => it.x)),
        xMax: Math.max(...currentLine.map(it => it.x + it.width)),
      });
      currentLine = [item];
      currentY = item.y;
    }
  }

  if (currentLine.length > 0) {
    currentLine.sort((a, b) => a.x - b.x);
    lines.push({
      items: currentLine,
      y: currentY,
      xMin: Math.min(...currentLine.map(it => it.x)),
      xMax: Math.max(...currentLine.map(it => it.x + it.width)),
    });
  }

  return lines;
}

function detectTables(lines: TextLine[], pageWidth: number): { tables: TableRegion[]; freeText: TextLine[] } {
  const tables: TableRegion[] = [];
  const freeText: TextLine[] = [];
  const usedLines = new Set<number>();

  if (lines.length < 2) {
    return { tables, freeText: lines };
  }

  const columnGaps = findColumnGaps(lines, pageWidth);

  for (let i = 0; i < lines.length - 1; i++) {
    if (usedLines.has(i)) continue;

    const tableLines: TextLine[] = [lines[i]];
    usedLines.add(i);

    for (let j = i + 1; j < lines.length; j++) {
      if (usedLines.has(j)) continue;

      if (Math.abs(lines[j].y - lines[tableLines.length - 1].y) > 20) break;

      const hasOverlappingColumns = columnGaps.some(gap => {
        const line1 = tableLines[tableLines.length - 1];
        const line2 = lines[j];
        const line1HasGap = line1.items.some(item => Math.abs(item.x - gap) < 10);
        const line2HasGap = line2.items.some(item => Math.abs(item.x - gap) < 10);
        return line1HasGap && line2HasGap;
      });

      if (hasOverlappingColumns || hasSimilarColumnAlignment(tableLines[tableLines.length - 1], lines[j])) {
        tableLines.push(lines[j]);
        usedLines.add(j);
      }
    }

    if (tableLines.length >= 2) {
      const allItems = tableLines.flatMap(l => l.items);
      tables.push({
        rows: tableLines,
        xMin: Math.min(...allItems.map(it => it.x)),
        xMax: Math.max(...allItems.map(it => it.x + it.width)),
        yMin: Math.min(...tableLines.map(l => l.y)),
        yMax: Math.max(...tableLines.map(l => l.y)),
      });
    } else {
      freeText.push(lines[i]);
    }
  }

  for (let i = 0; i < lines.length; i++) {
    if (!usedLines.has(i)) {
      freeText.push(lines[i]);
    }
  }

  return { tables, freeText };
}

function findColumnGaps(lines: TextLine[], pageWidth: number): number[] {
  const xPositions: number[] = [];
  for (const line of lines) {
    for (const item of line.items) {
      xPositions.push(item.x);
    }
  }

  if (xPositions.length < 4) return [];

  xPositions.sort((a, b) => a - b);

  const gaps: number[] = [];
  for (let i = 1; i < xPositions.length; i++) {
    const diff = xPositions[i] - xPositions[i - 1];
    if (diff > 20 && diff < pageWidth * 0.5) {
      const midpoint = (xPositions[i] + xPositions[i - 1]) / 2;
      const existingGap = gaps.find(g => Math.abs(g - midpoint) < 15);
      if (!existingGap) {
        gaps.push(midpoint);
      }
    }
  }

  return gaps;
}

function hasSimilarColumnAlignment(line1: TextLine, line2: TextLine): boolean {
  if (line1.items.length < 2 || line2.items.length < 2) return false;

  const line1Positions = line1.items.map(it => it.x).sort((a, b) => a - b);
  const line2Positions = line2.items.map(it => it.x).sort((a, b) => a - b);

  let matches = 0;
  for (const pos1 of line1Positions) {
    for (const pos2 of line2Positions) {
      if (Math.abs(pos1 - pos2) < 10) {
        matches++;
        break;
      }
    }
  }

  return matches >= Math.min(line1Positions.length, line2Positions.length) * 0.5;
}
