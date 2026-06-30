import { PDFDocument, StandardFonts, rgb, PDFFont } from 'pdf-lib';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, TableLayoutType,
  VerticalAlign, ShadingType, PageBreak,
} from 'docx';
import { config } from '../config';
import { ensureDirectory } from '../utils/helpers';
import { extractPdfText, extractPdfContent, TextLine, TableRegion } from '../utils/pdfHelper';
import { execSync } from 'child_process';

interface DocxParagraph {
  runs: { text: string; bold: boolean; italic: boolean; underline: boolean }[];
  isHeading: boolean;
  headingLevel: number;
  alignment: 'left' | 'center' | 'right' | 'both';
  fontSize: number | null;
  pageBreakBefore: boolean;
}

interface DocxContent {
  paragraphs: DocxParagraph[];
  pageWidth: number;
  pageHeight: number;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
}

function mergeClosePositions(positions: number[], threshold: number): number[] {
  if (positions.length === 0) return [];
  const merged: number[] = [positions[0]];
  for (let i = 1; i < positions.length; i++) {
    if (positions[i] - merged[merged.length - 1] < threshold) {
      merged[merged.length - 1] = Math.round((merged[merged.length - 1] + positions[i]) / 2);
    } else {
      merged.push(positions[i]);
    }
  }
  return merged;
}

function detectInlineGap(line: TextLine): boolean {
  const sorted = [...line.items].sort((a, b) => a.x - b.x);
  if (sorted.length < 2) return false;
  for (let i = 1; i < sorted.length; i++) {
    const gap = sorted[i].x - (sorted[i - 1].x + sorted[i - 1].width);
    if (gap > 40) return true;
  }
  return false;
}

function buildSpacedRuns(line: TextLine): TextRun[] {
  const sorted = [...line.items].sort((a, b) => a.x - b.x);
  const runs: TextRun[] = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0) {
      const gap = sorted[i].x - (sorted[i - 1].x + sorted[i - 1].width);
      if (gap > 40) {
        runs.push(new TextRun({ text: '\t', size: 20 }));
      } else {
        runs.push(new TextRun({ text: ' ', size: 20 }));
      }
    }
    runs.push(new TextRun({ text: sorted[i].str, size: 20 }));
  }
  return runs;
}

function buildTable(table: TableRegion): Table {
  const allXPositions = new Set<number>();
  for (const row of table.rows) {
    for (const item of row.items) {
      allXPositions.add(item.x);
    }
  }
  const colPositions = Array.from(allXPositions).sort((a, b) => a - b);
  const mergedCols = mergeClosePositions(colPositions, 15);
  const numCols = mergedCols.length;

  const tableRows: TableRow[] = [];
  for (const row of table.rows) {
    const cells: TableCell[] = [];
    const sortedItems = [...row.items].sort((a, b) => a.x - b.x);

    for (let c = 0; c < mergedCols.length; c++) {
      const colStart = mergedCols[c];
      const colEnd = c < mergedCols.length - 1 ? mergedCols[c + 1] : colStart + 200;

      const cellItems = sortedItems.filter(item =>
        item.x >= colStart - 5 && item.x < colEnd
      );

      const text = cellItems.map(it => it.str).join(' ');
      cells.push(
        new TableCell({
          children: [
            new Paragraph({
              children: [new TextRun({ text, size: 20 })],
              spacing: { before: 40, after: 40 },
            }),
          ],
          verticalAlign: VerticalAlign.CENTER,
          shading: { type: ShadingType.CLEAR, fill: 'FFFFFF' },
        })
      );
    }

    while (cells.length < numCols) {
      cells.push(
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: '', size: 20 })] })],
          verticalAlign: VerticalAlign.CENTER,
        })
      );
    }

    tableRows.push(new TableRow({ children: cells }));
  }

  return new Table({
    rows: tableRows,
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
  });
}

export class ConversionService {
  async pdfToWord(file: Express.Multer.File): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const content = await extractPdfContent(new Uint8Array(pdfBytes));

    const children: (Paragraph | Table)[] = [];

    children.push(
      new Paragraph({
        children: [new TextRun({ text: file.originalname.replace(/\.pdf$/i, ''), bold: true, size: 32 })],
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
      })
    );

    for (let p = 0; p < content.pages.length; p++) {
      const page = content.pages[p];

      if (p > 0) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
      }

      if (page.tables.length > 0) {
        const sortedFreeText = [...page.freeText].sort((a, b) => b.y - a.y);
        for (const line of sortedFreeText) {
          const text = line.items.map(it => it.str).join(' ').trim();
          if (!text) continue;
          children.push(
            new Paragraph({
              children: [new TextRun({ text, size: 24 })],
              spacing: { after: 120, line: 360 },
            })
          );
        }

        const sortedTables = [...page.tables].sort((a, b) => b.yMin - a.yMin);
        for (const table of sortedTables) {
          children.push(buildTable(table));
          children.push(new Paragraph({ children: [new TextRun({ text: '' })], spacing: { after: 200 } }));
        }
      } else {
        const sortedLines = [...page.lines].sort((a, b) => b.y - a.y);
        for (const line of sortedLines) {
          const text = line.items.map(it => it.str).join(' ').trim();
          if (!text) continue;

          if (detectInlineGap(line)) {
            const tabRuns = buildSpacedRuns(line);
            children.push(new Paragraph({ children: tabRuns, spacing: { after: 120, line: 360 } }));
          } else {
            children.push(
              new Paragraph({
                children: [new TextRun({ text, size: 24 })],
                spacing: { after: 120, line: 360 },
              })
            );
          }
        }
      }
    }

    const doc = new Document({
      sections: [{
        properties: {
          page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } },
        },
        children: children,
      }],
    });

    const buffer = await Packer.toBuffer(doc);

    const outputFileName = `converted_${uuidv4()}.docx`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);
    await fs.writeFile(outputPath, buffer);

    return outputPath;
  }

  async wordToPdf(file: Express.Multer.File): Promise<string> {
    const content = await this.extractDocxContent(file.path);
    const pdf = await PDFDocument.create();

    const font = await pdf.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdf.embedFont(StandardFonts.TimesRomanBold);
    const italicFont = await pdf.embedFont(StandardFonts.TimesRomanItalic);
    const boldItalicFont = await pdf.embedFont(StandardFonts.TimesRomanBoldItalic);

    const MARGIN_TOP = content.marginTop;
    const MARGIN_BOTTOM = content.marginBottom;
    const MARGIN_LEFT = content.marginLeft;
    const MARGIN_RIGHT = content.marginRight;
    const PAGE_WIDTH = content.pageWidth;
    const PAGE_HEIGHT = content.pageHeight;
    const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

    let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    let y = PAGE_HEIGHT - MARGIN_TOP;

    for (const para of content.paragraphs) {
      const fullText = para.runs.map(r => r.text).join('');
      if (!fullText.trim() && !para.pageBreakBefore) continue;

      const fontSize = para.fontSize || 11;
      const lineHeight = fontSize * 1.5;

      let spaceBefore = fontSize * 0.3;
      let spaceAfter = fontSize * 0.5;
      if (para.isHeading) {
        spaceBefore = fontSize * 1.0;
        spaceAfter = fontSize * 0.5;
      }

      if (para.pageBreakBefore || (y - lineHeight - spaceBefore) < MARGIN_BOTTOM) {
        page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
        y = PAGE_HEIGHT - MARGIN_TOP;
      }

      y -= spaceBefore;

      const isBold = para.runs.some(r => r.bold);
      const measureFont = isBold ? boldFont : font;
      const wrappedLines = this.wrapTextWithWidth(fullText, CONTENT_WIDTH, fontSize, measureFont, boldFont);

      for (let li = 0; li < wrappedLines.length; li++) {
        const line = wrappedLines[li];
        if (y - lineHeight < MARGIN_BOTTOM) {
          page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
          y = PAGE_HEIGHT - MARGIN_TOP;
        }

        const isLastLine = li === wrappedLines.length - 1;
        const isJustified = para.alignment === 'both' && !isLastLine && wrappedLines.length > 1;

        if (isJustified) {
          this.drawJustifiedText(page, line, MARGIN_LEFT, CONTENT_WIDTH, y, fontSize, para.runs, font, boldFont, italicFont, boldItalicFont);
        } else {
          const textWidth = this.measureTextWidth(line, fontSize, font, boldFont);
          let x = MARGIN_LEFT;
          if (para.alignment === 'center') {
            x = MARGIN_LEFT + (CONTENT_WIDTH - textWidth) / 2;
          } else if (para.alignment === 'right') {
            x = PAGE_WIDTH - MARGIN_RIGHT - textWidth;
          }
          this.drawFormattedText(page, line, x, y, fontSize, para.runs, font, boldFont, italicFont, boldItalicFont);
        }
        y -= lineHeight;
      }

      y -= spaceAfter;
    }

    const outputFileName = `converted_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const pdfBytes = await pdf.save();
    await fs.writeFile(outputPath, pdfBytes);

    return outputPath;
  }

  private getHeadingSize(level: number): number {
    switch (level) {
      case 1: return 24;
      case 2: return 20;
      case 3: return 16;
      default: return 14;
    }
  }

  private measureTextWidth(text: string, size: number, font: PDFFont, boldFont: PDFFont): number {
    let width = 0;
    for (const char of text) {
      const charWidth = font.widthOfTextAtSize(char, size);
      width += charWidth;
    }
    return width;
  }

  private wrapTextWithWidth(text: string, maxWidth: number, size: number, font: PDFFont, boldFont: PDFFont): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = this.measureTextWidth(testLine, size, font, boldFont);

      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines.length > 0 ? lines : [''];
  }

  private drawFormattedText(
    page: any, text: string, x: number, y: number, size: number,
    runs: { text: string; bold: boolean; italic: boolean; underline: boolean }[],
    font: PDFFont, boldFont: PDFFont, italicFont: PDFFont, boldItalicFont: PDFFont
  ): void {
    let currentX = x;
    for (const run of runs) {
      let selectedFont = font;
      if (run.bold && run.italic) {
        selectedFont = boldItalicFont;
      } else if (run.bold) {
        selectedFont = boldFont;
      } else if (run.italic) {
        selectedFont = italicFont;
      }

      page.drawText(run.text, {
        x: currentX,
        y,
        size,
        font: selectedFont,
        color: rgb(0, 0, 0),
      });

      if (run.underline) {
        const textWidth = selectedFont.widthOfTextAtSize(run.text, size);
        const underlineY = y - 2;
        page.drawLine({
          start: { x: currentX, y: underlineY },
          end: { x: currentX + textWidth, y: underlineY },
          thickness: 0.5,
          color: rgb(0, 0, 0),
        });
      }

      currentX += selectedFont.widthOfTextAtSize(run.text, size);
    }
  }

  private drawJustifiedText(
    page: any, text: string, startX: number, totalWidth: number, y: number, size: number,
    runs: { text: string; bold: boolean; italic: boolean; underline: boolean }[],
    font: PDFFont, boldFont: PDFFont, italicFont: PDFFont, boldItalicFont: PDFFont
  ): void {
    const words = text.split(' ');
    if (words.length <= 1) {
      this.drawFormattedText(page, text, startX, y, size, runs, font, boldFont, italicFont, boldItalicFont);
      return;
    }

    const totalTextWidth = this.measureTextWidth(text, size, font, boldFont);
    const extraSpace = totalWidth - totalTextWidth;
    const spaceCount = words.length - 1;
    const spaceWidth = spaceCount > 0 ? extraSpace / spaceCount : 0;

    let currentX = startX;
    for (let wi = 0; wi < words.length; wi++) {
      const word = words[wi];
      const matchingRuns = this.findRunsForText(word, runs);
      for (const run of matchingRuns) {
        let selectedFont = font;
        if (run.bold && run.italic) selectedFont = boldItalicFont;
        else if (run.bold) selectedFont = boldFont;
        else if (run.italic) selectedFont = italicFont;

        page.drawText(run.text, {
          x: currentX,
          y,
          size,
          font: selectedFont,
          color: rgb(0, 0, 0),
        });
        currentX += selectedFont.widthOfTextAtSize(run.text, size);
      }
      if (wi < words.length - 1) {
        currentX += spaceWidth;
      }
    }
  }

  private findRunsForText(word: string, runs: { text: string; bold: boolean; italic: boolean; underline: boolean }[]): { text: string; bold: boolean; italic: boolean }[] {
    const result: { text: string; bold: boolean; italic: boolean }[] = [];
    let remaining = word;
    for (const run of runs) {
      if (remaining.length === 0) break;
      if (run.text.includes(remaining)) {
        result.push({ text: remaining, bold: run.bold, italic: run.italic });
        remaining = '';
      } else if (remaining.startsWith(run.text)) {
        result.push({ text: run.text, bold: run.bold, italic: run.italic });
        remaining = remaining.substring(run.text.length);
      }
    }
    if (remaining.length > 0) {
      result.push({ text: remaining, bold: false, italic: false });
    }
    return result;
  }

  private decodeXmlEntities(text: string): string {
    return text
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(parseInt(num)))
      .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }

  async jpgToPdf(files: Express.Multer.File[]): Promise<string> {
    const pdf = await PDFDocument.create();

    for (const file of files) {
      const imageBytes = await fs.readFile(file.path);
      const isPng = file.mimetype === 'image/png';

      let image;
      if (isPng) {
        image = await pdf.embedPng(imageBytes);
      } else {
        image = await pdf.embedJpg(imageBytes);
      }

      const imageWidth = image.width;
      const imageHeight = image.height;
      const page = pdf.addPage([imageWidth, imageHeight]);
      page.drawImage(image, { x: 0, y: 0, width: imageWidth, height: imageHeight });
    }

    const outputFileName = `images_to_pdf_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const pdfBytes = await pdf.save();
    await fs.writeFile(outputPath, pdfBytes);

    return outputPath;
  }

  async pdfToJpg(file: Express.Multer.File): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const data = await extractPdfText(new Uint8Array(pdfBytes));

    const outputFileName = `page_1_${uuidv4()}.jpg`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const pageWidth = 595;
    const pageHeight = 842;

    const svgText = `
      <svg width="${pageWidth}" height="${pageHeight}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="white"/>
        <text x="20" y="30" font-family="Arial" font-size="14" fill="black">
          ${this.escapeXml(data.text.substring(0, 2000))}
        </text>
      </svg>
    `;

    await sharp(Buffer.from(svgText)).jpeg({ quality: 90 }).toFile(outputPath);

    return outputPath;
  }

  private async extractDocxContent(filePath: string): Promise<DocxContent> {
    const tempDir = path.join(config.tempDir, `docx_${uuidv4()}`);
    const zipCopy = path.join(config.tempDir, `docx_${uuidv4()}.zip`);
    await ensureDirectory(tempDir);

    try {
      await fs.copyFile(filePath, zipCopy);
      execSync(`powershell -Command "Expand-Archive -Path '${zipCopy}' -DestinationPath '${tempDir}' -Force"`, { stdio: 'pipe' });

      const documentXmlPath = path.join(tempDir, 'word', 'document.xml');
      const xmlContent = await fs.readFile(documentXmlPath, 'utf-8');

      let pageWidth = 595.28;
      let pageHeight = 841.89;
      let marginTop = 67;
      let marginBottom = 67;
      let marginLeft = 67;
      let marginRight = 67;

      const pgSzTag = xmlContent.match(/<w:pgSz[^>]*>/);
      if (pgSzTag) {
        const wMatch = pgSzTag[0].match(/w:w="(\d+)"/);
        const hMatch = pgSzTag[0].match(/w:h="(\d+)"/);
        if (wMatch) pageWidth = parseInt(wMatch[1], 10) / 20;
        if (hMatch) pageHeight = parseInt(hMatch[1], 10) / 20;
      }

      const pgMarTag = xmlContent.match(/<w:pgMar[^>]*>/);
      if (pgMarTag) {
        const topM = pgMarTag[0].match(/w:top="(\d+)"/);
        const botM = pgMarTag[0].match(/w:bottom="(\d+)"/);
        const leftM = pgMarTag[0].match(/w:left="(\d+)"/);
        const rightM = pgMarTag[0].match(/w:right="(\d+)"/);
        if (topM) marginTop = parseInt(topM[1], 10) / 20;
        if (botM) marginBottom = parseInt(botM[1], 10) / 20;
        if (leftM) marginLeft = parseInt(leftM[1], 10) / 20;
        if (rightM) marginRight = parseInt(rightM[1], 10) / 20;
      }

      const paragraphs: DocxParagraph[] = [];
      const paraChunks = xmlContent.split(/<\/w:p>/);

      for (const chunk of paraChunks) {
        const runs: { text: string; bold: boolean; italic: boolean; underline: boolean }[] = [];
        let isHeading = false;
        let headingLevel = 0;
        let alignment: 'left' | 'center' | 'right' | 'both' = 'left';
        let fontSize: number | null = null;
        let pageBreakBefore = false;

        const pStyleMatch = chunk.match(/<w:pStyle[^>]*w:val="(Heading\d+)"/);
        if (pStyleMatch) {
          isHeading = true;
          headingLevel = parseInt(pStyleMatch[1].replace('Heading', ''), 10);
        }

        const jcMatch = chunk.match(/<w:jc[^>]*w:val="(left|center|right|both)"/);
        if (jcMatch) {
          alignment = jcMatch[1] as 'left' | 'center' | 'right' | 'both';
        }

        if (/<w:pageBreakBefore/.test(chunk)) {
          const pbbVal = chunk.match(/<w:pageBreakBefore[^>]*w:val="(\d+)"/);
          pageBreakBefore = pbbVal ? pbbVal[1] !== '0' : true;
        }

        const szMatch = chunk.match(/<w:sz[^>]*w:val="(\d+)"/);
        if (szMatch) {
          fontSize = parseInt(szMatch[1], 10) / 2;
        }

        const runChunks = chunk.split(/<\/w:r>/);
        for (const runChunk of runChunks) {
          const textMatch = runChunk.match(/<w:t[^>]*>([^<]*)<\/w:t>/);
          if (!textMatch) continue;

          const text = this.decodeXmlEntities(textMatch[1]);
          const bold = /<w:b[\s/>]/.test(runChunk) && !/<w:b\s+w:val="false"/.test(runChunk);
          const italic = /<w:i[\s/>]/.test(runChunk) && !/<w:i\s+w:val="false"/.test(runChunk);
          const underline = /<w:u[\s/>]/.test(runChunk) && !/<w:u\s+w:val="none"/.test(runChunk);

          runs.push({ text, bold, italic, underline });
        }

        const hasPageBreak = /<w:br[\s>]/.test(chunk) && /w:type="page"/.test(chunk);
        if (runs.length > 0 || hasPageBreak) {
          paragraphs.push({ runs, isHeading, headingLevel, alignment, fontSize, pageBreakBefore });
        }
      }

      return {
        paragraphs,
        pageWidth,
        pageHeight,
        marginTop,
        marginBottom,
        marginLeft,
        marginRight,
      };
    } catch (error) {
      console.error('DOCX content extraction error:', error);
      throw new Error('Failed to extract content from DOCX file');
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
      await fs.rm(zipCopy, { force: true }).catch(() => {});
    }
  }

  private async extractDocxText(filePath: string): Promise<string> {
    const tempDir = path.join(config.tempDir, `docx_${uuidv4()}`);
    const zipCopy = path.join(config.tempDir, `docx_${uuidv4()}.zip`);
    await ensureDirectory(tempDir);

    try {
      await fs.copyFile(filePath, zipCopy);
      execSync(`powershell -Command "Expand-Archive -Path '${zipCopy}' -DestinationPath '${tempDir}' -Force"`, { stdio: 'pipe' });

      const documentXmlPath = path.join(tempDir, 'word', 'document.xml');
      const xmlContent = await fs.readFile(documentXmlPath, 'utf-8');

      const paras = xmlContent.split(/<\/w:p>/);
      const result: string[] = [];
      for (const para of paras) {
        const paraText: string[] = [];
        const tRegex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
        let m;
        while ((m = tRegex.exec(para)) !== null) {
          paraText.push(m[1]);
        }
        if (paraText.length > 0) {
          result.push(paraText.join(''));
        }
      }

      return result.join('\n');
    } catch (error) {
      console.error('DOCX extraction error:', error);
      throw new Error('Failed to extract text from DOCX file');
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
      await fs.rm(zipCopy, { force: true }).catch(() => {});
    }
  }

  private sanitizeText(text: string): string {
    return text.replace(/[^\x20-\x7E\n\r\t]/g, '');
  }

  private wrapText(text: string, maxWidth: number): string[] {
    const lines: string[] = [];
    const paras = text.split('\n');

    for (const paragraph of paras) {
      if (paragraph.length === 0) {
        lines.push('');
        continue;
      }

      const words = paragraph.split(' ');
      let currentLine = '';

      for (const word of words) {
        if ((currentLine + ' ' + word).trim().length > maxWidth) {
          lines.push(currentLine.trim());
          currentLine = word;
        } else {
          currentLine += ' ' + word;
        }
      }

      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
    }

    return lines;
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}
