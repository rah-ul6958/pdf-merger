import { PDFDocument, degrees, rgb } from 'pdf-lib';
import fs from 'fs/promises';
import path from 'path';
import { execSync } from 'child_process';
import { v4 as uuidv4 } from 'uuid';
import { WatermarkOptions } from '../types';
import { config } from '../config';
import { ensureDirectory } from '../utils/helpers';
import { extractPdfText } from '../utils/pdfHelper';

export interface CompressionResult {
  outputPath: string;
  originalSize: number;
  compressedSize: number;
  method: string;
}

const GS_PATHS = [
  'gswin64c',
  'gswin32c',
  'gs',
  'C:\\Program Files\\gs\\gs10.04.0\\bin\\gswin64c.exe',
  'C:\\Program Files\\gs\\gs10.03.0\\bin\\gswin64c.exe',
  'C:\\Program Files\\gs\\gs10.02.1\\bin\\gswin64c.exe',
  'C:\\Program Files\\gs\\gs9.56.1\\bin\\gswin64c.exe',
  '/usr/bin/gs',
  '/usr/local/bin/gs',
];

function findGhostscript(): string | null {
  for (const gsPath of GS_PATHS) {
    try {
      execSync(`"${gsPath}" --version`, { stdio: 'pipe', timeout: 5000 });
      return gsPath;
    } catch {}
  }
  return null;
}

const QUALITY_SETTINGS: Record<string, string> = {
  low: '/screen',
  medium: '/ebook',
  high: '/printer',
};

async function compressWithGhostscript(
  inputPath: string,
  outputPath: string,
  quality: string,
  gsPath: string
): Promise<void> {
  const pdfSetting = QUALITY_SETTINGS[quality] || '/ebook';
  const cmd = `"${gsPath}" -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=${pdfSetting} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" "${inputPath}"`;
  execSync(cmd, { stdio: 'pipe', timeout: 60000 });
}

async function compressWithPdfLib(
  file: Express.Multer.File,
  outputPath: string,
  quality: string
): Promise<void> {
  const pdfBytes = await fs.readFile(file.path);
  const pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });

  pdf.setTitle('');
  pdf.setAuthor('');
  pdf.setSubject('');
  pdf.setKeywords([]);
  pdf.setProducer('');
  pdf.setCreator('');

  const compressedBytes = await pdf.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });

  await fs.writeFile(outputPath, compressedBytes);
}

export class PdfService {
  async compressPdf(
    file: Express.Multer.File,
    quality: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<CompressionResult> {
    const pdfBytes = await fs.readFile(file.path);
    const originalSize = pdfBytes.length;

    const outputFileName = `compressed_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const gsPath = findGhostscript();

    if (gsPath) {
      console.log(`Using Ghostscript for compression: ${gsPath}`);
      try {
        await compressWithGhostscript(file.path, outputPath, quality, gsPath);
        const stat = await fs.stat(outputPath);
        return {
          outputPath,
          originalSize,
          compressedSize: stat.size,
          method: 'ghostscript',
        };
      } catch (err) {
        console.error('Ghostscript compression failed, falling back to pdf-lib:', err);
      }
    }

    console.log('Using pdf-lib compression (Ghostscript not found)');
    await compressWithPdfLib(file, outputPath, quality);
    const stat = await fs.stat(outputPath);
    return {
      outputPath,
      originalSize,
      compressedSize: stat.size,
      method: 'pdf-lib',
    };
  }

  async mergePdfs(files: Express.Multer.File[]): Promise<string> {
    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      const pdfBytes = await fs.readFile(file.path);
      const pdf = await PDFDocument.load(pdfBytes);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const outputFileName = `merged_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const mergedPdfBytes = await mergedPdf.save();
    await fs.writeFile(outputPath, mergedPdfBytes);

    return outputPath;
  }

  async splitPdf(file: Express.Multer.File, pages: string): Promise<string[]> {
    const pdfBytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    const pageCount = pdf.getPageCount();
    const outputPaths: string[] = [];

    const pageRanges = this.parsePageRanges(pages, pageCount);

    for (const range of pageRanges) {
      const newPdf = await PDFDocument.create();
      const pageIndices = this.getPageIndicesFromRange(range, pageCount);
      const copiedPages = await newPdf.copyPages(pdf, pageIndices);
      copiedPages.forEach((page) => newPdf.addPage(page));

      const outputFileName = `split_${range.replace(/,/g, '_')}_${uuidv4()}.pdf`;
      const outputPath = path.join(config.outputDir, outputFileName);
      await ensureDirectory(config.outputDir);

      const newPdfBytes = await newPdf.save();
      await fs.writeFile(outputPath, newPdfBytes);
      outputPaths.push(outputPath);
    }

    return outputPaths;
  }

  async rotatePdf(file: Express.Multer.File, degreesToRotate: number): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    const pages = pdf.getPages();

    pages.forEach((page) => {
      const currentRotation = page.getRotation().angle;
      page.setRotation(degrees((currentRotation + degreesToRotate) % 360));
    });

    const outputFileName = `rotated_${degreesToRotate}_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const rotatedBytes = await pdf.save();
    await fs.writeFile(outputPath, rotatedBytes);

    return outputPath;
  }

  async protectPdf(file: Express.Multer.File, password: string): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(pdfBytes);

    const outputFileName = `protected_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const protectedBytes = await pdf.save({
      userPassword: password,
      ownerPassword: password,
    } as any);
    await fs.writeFile(outputPath, protectedBytes);

    return outputPath;
  }

  async unlockPdf(file: Express.Multer.File, password: string): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(pdfBytes, {
      password,
    } as any);

    const outputFileName = `unlocked_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const unlockedBytes = await pdf.save();
    await fs.writeFile(outputPath, unlockedBytes);

    return outputPath;
  }

  async addWatermark(
    file: Express.Multer.File,
    text: string,
    options?: WatermarkOptions
  ): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    const pages = pdf.getPages();

    const fontSize = options?.fontSize || 50;
    const color = options?.color || '#cccccc';
    const opacity = options?.opacity || 0.5;
    const rotation = options?.rotation || -45;

    const colorValues = this.hexToRgb(color);
    const pageColor = rgb(colorValues.red, colorValues.green, colorValues.blue);

    for (const page of pages) {
      const { width, height } = page.getSize();
      const textWidth = text.length * fontSize * 0.6;
      const textHeight = fontSize;

      let x = width / 2 - textWidth / 2;
      let y = height / 2 - textHeight / 2;

      if (options?.position === 'top-left') {
        x = 50;
        y = height - 100;
      } else if (options?.position === 'top-right') {
        x = width - textWidth - 50;
        y = height - 100;
      } else if (options?.position === 'bottom-left') {
        x = 50;
        y = 50;
      } else if (options?.position === 'bottom-right') {
        x = width - textWidth - 50;
        y = 50;
      }

      page.drawText(text, {
        x,
        y,
        size: fontSize,
        color: pageColor,
        opacity,
        rotate: degrees(rotation),
      });
    }

    const outputFileName = `watermarked_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const watermarkedBytes = await pdf.save();
    await fs.writeFile(outputPath, watermarkedBytes);

    return outputPath;
  }

  async extractText(file: Express.Multer.File): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const result = await extractPdfText(new Uint8Array(pdfBytes));
    return result.text;
  }

  async deletePages(file: Express.Multer.File, pagesToDelete: number[]): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    const pageCount = pdf.getPageCount();

    const validPages = pagesToDelete.filter((p) => p >= 1 && p <= pageCount);
    const pageIndices = validPages.map((p) => p - 1);

    const newPdf = await PDFDocument.create();
    const pagesToKeep = pdf.getPageIndices().filter((i) => !pageIndices.includes(i));
    const copiedPages = await newPdf.copyPages(pdf, pagesToKeep);
    copiedPages.forEach((page) => newPdf.addPage(page));

    const outputFileName = `deleted_pages_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const newPdfBytes = await newPdf.save();
    await fs.writeFile(outputPath, newPdfBytes);

    return outputPath;
  }

  async rearrangePages(file: Express.Multer.File, order: number[]): Promise<string> {
    const pdfBytes = await fs.readFile(file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    const pageCount = pdf.getPageCount();

    const validOrder = order.filter((p) => p >= 1 && p <= pageCount);
    const pageIndices = validOrder.map((p) => p - 1);

    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdf, pageIndices);
    copiedPages.forEach((page) => newPdf.addPage(page));

    const outputFileName = `rearranged_${uuidv4()}.pdf`;
    const outputPath = path.join(config.outputDir, outputFileName);
    await ensureDirectory(config.outputDir);

    const newPdfBytes = await newPdf.save();
    await fs.writeFile(outputPath, newPdfBytes);

    return outputPath;
  }

  private parsePageRanges(pages: string, pageCount: number): string[] {
    const ranges: string[] = [];
    const parts = pages.split(',');

    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.includes('-')) {
        const [start, end] = trimmed.split('-').map((n) => parseInt(n.trim(), 10));
        if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= pageCount && start <= end) {
          ranges.push(trimmed);
        }
      } else {
        const pageNum = parseInt(trimmed, 10);
        if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= pageCount) {
          ranges.push(trimmed);
        }
      }
    }

    return ranges.length > 0 ? ranges : [`1-${pageCount}`];
  }

  private getPageIndicesFromRange(range: string, pageCount: number): number[] {
    const indices: number[] = [];

    if (range.includes('-')) {
      const [start, end] = range.split('-').map((n) => parseInt(n.trim(), 10));
      for (let i = start; i <= end; i++) {
        if (i >= 1 && i <= pageCount) {
          indices.push(i - 1);
        }
      }
    } else {
      const pageNum = parseInt(range.trim(), 10);
      if (pageNum >= 1 && pageNum <= pageCount) {
        indices.push(pageNum - 1);
      }
    }

    return indices;
  }

  private hexToRgb(hex: string): { red: number; green: number; blue: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (result) {
      return {
        red: parseInt(result[1], 16) / 255,
        green: parseInt(result[2], 16) / 255,
        blue: parseInt(result[3], 16) / 255,
      };
    }
    return { red: 0.8, green: 0.8, blue: 0.8 };
  }
}
