import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { AppError } from '../middleware/errorHandler';
import { PdfService } from '../services/pdf.service';
import { ConversionService } from '../services/conversion.service';
import { cleanupFiles } from '../utils/helpers';
import { asyncHandler } from '../utils/asyncHandler';

const pdfService = new PdfService();
const conversionService = new ConversionService();

export class ToolController {
  mergePdfs = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.files || !Array.isArray(req.files) || req.files.length < 2) {
      throw new AppError('At least 2 PDF files are required', 400);
    }

    const pdfFiles = req.files.filter((f) => f.mimetype === 'application/pdf');
    if (pdfFiles.length < 2) {
      throw new AppError('At least 2 PDF files are required', 400);
    }

    const outputPath = await pdfService.mergePdfs(pdfFiles);

    res.download(outputPath, 'merged.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(...pdfFiles.map(f => f.path), outputPath);
    });
  });

  splitPdf = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const pages = (req.body.pages as string) || '1-1';
    const outputPaths = await pdfService.splitPdf(req.file, pages);

    if (outputPaths.length === 1) {
      res.download(outputPaths[0], 'split_page.pdf', (err) => {
        if (err) console.error('Download error:', err);
        cleanupFiles(req.file!.path, ...outputPaths);
      });
    } else {
      res.download(outputPaths[0], 'split_page.pdf', (err) => {
        if (err) console.error('Download error:', err);
        cleanupFiles(req.file!.path, ...outputPaths);
      });
    }
  });

  compressPdf = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const quality = (req.body.quality as string) || 'medium';
    const result = await pdfService.compressPdf(req.file, quality as any);

    res.download(result.outputPath, 'compressed.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, result.outputPath);
    });
  });

  pdfToWord = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const outputPath = await conversionService.pdfToWord(req.file);
    res.download(outputPath, 'converted.docx', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });

  wordToPdf = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('Word file is required', 400);

    const allowedTypes = [
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(req.file.mimetype)) {
      throw new AppError('File must be a Word document (DOC or DOCX)', 400);
    }

    const outputPath = await conversionService.wordToPdf(req.file);
    res.download(outputPath, 'converted.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });

  jpgToPdf = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      throw new AppError('At least 1 image file is required', 400);
    }

    const imageFiles = req.files.filter((f) =>
      ['image/jpeg', 'image/jpg', 'image/png'].includes(f.mimetype)
    );
    if (imageFiles.length === 0) {
      throw new AppError('At least 1 JPG or PNG image is required', 400);
    }

    const outputPath = await conversionService.jpgToPdf(imageFiles);
    res.download(outputPath, 'images.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(...imageFiles.map(f => f.path), outputPath);
    });
  });

  pdfToJpg = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const outputPath = await conversionService.pdfToJpg(req.file);
    res.download(outputPath, 'page.jpg', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });

  rotatePdf = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const degreesValue = parseInt(req.body.degrees as string, 10) || 90;
    if (![90, 180, 270].includes(degreesValue)) {
      throw new AppError('Degrees must be 90, 180, or 270', 400);
    }

    const outputPath = await pdfService.rotatePdf(req.file, degreesValue);
    res.download(outputPath, `rotated_${degreesValue}.pdf`, (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });

  protectPdf = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const password = req.body.password as string;
    if (!password || password.length < 4) {
      throw new AppError('Password must be at least 4 characters', 400);
    }

    const outputPath = await pdfService.protectPdf(req.file, password);
    res.download(outputPath, 'protected.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });

  unlockPdf = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const password = req.body.password as string;
    if (!password) throw new AppError('Password is required to unlock the PDF', 400);

    const outputPath = await pdfService.unlockPdf(req.file, password);
    res.download(outputPath, 'unlocked.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });

  addWatermark = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const text = req.body.text as string;
    if (!text) throw new AppError('Watermark text is required', 400);

    const options = {
      fontSize: parseInt(req.body.fontSize as string, 10) || 50,
      color: (req.body.color as string) || '#cccccc',
      opacity: parseFloat(req.body.opacity as string) || 0.5,
      rotation: parseInt(req.body.rotation as string, 10) || -45,
      position: (req.body.position as any) || 'center',
    };

    const outputPath = await pdfService.addWatermark(req.file, text, options);
    res.download(outputPath, 'watermarked.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });

  extractText = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const text = await pdfService.extractText(req.file);
    res.json({
      success: true,
      message: 'Text extracted successfully',
      data: { text },
    });
    cleanupFiles(req.file.path);
  });

  deletePages = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const pagesStr = req.body.pages as string;
    if (!pagesStr) throw new AppError('Pages to delete are required', 400);

    const pages = pagesStr.split(',').map((p) => parseInt(p.trim(), 10)).filter((n) => !isNaN(n));
    if (pages.length === 0) throw new AppError('Invalid page numbers', 400);

    const outputPath = await pdfService.deletePages(req.file, pages);
    res.download(outputPath, 'deleted_pages.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });

  rearrangePages = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
    if (!req.file) throw new AppError('PDF file is required', 400);
    if (req.file.mimetype !== 'application/pdf') throw new AppError('File must be a PDF', 400);

    const orderStr = req.body.order as string;
    if (!orderStr) throw new AppError('Page order is required', 400);

    const order = orderStr.split(',').map((p) => parseInt(p.trim(), 10)).filter((n) => !isNaN(n));
    if (order.length === 0) throw new AppError('Invalid page order', 400);

    const outputPath = await pdfService.rearrangePages(req.file, order);
    res.download(outputPath, 'rearranged.pdf', (err) => {
      if (err) console.error('Download error:', err);
      cleanupFiles(req.file!.path, outputPath);
    });
  });
}
