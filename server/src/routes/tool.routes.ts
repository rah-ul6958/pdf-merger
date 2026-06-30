import { Router } from 'express';
import { ToolController } from '../controllers/tool.controller';
import { uploadSingle, uploadMultiple } from '../middleware/upload';

const router = Router();
const controller = new ToolController();

router.post('/merge', uploadMultiple('files', 10), controller.mergePdfs);
router.post('/split', uploadSingle('file'), controller.splitPdf);
router.post('/compress', uploadSingle('file'), controller.compressPdf);
router.post('/pdf-to-word', uploadSingle('file'), controller.pdfToWord);
router.post('/word-to-pdf', uploadSingle('file'), controller.wordToPdf);
router.post('/jpg-to-pdf', uploadMultiple('files', 10), controller.jpgToPdf);
router.post('/pdf-to-jpg', uploadSingle('file'), controller.pdfToJpg);
router.post('/rotate', uploadSingle('file'), controller.rotatePdf);
router.post('/protect', uploadSingle('file'), controller.protectPdf);
router.post('/unlock', uploadSingle('file'), controller.unlockPdf);
router.post('/watermark', uploadSingle('file'), controller.addWatermark);
router.post('/extract-text', uploadSingle('file'), controller.extractText);
router.post('/delete-pages', uploadSingle('file'), controller.deletePages);
router.post('/rearrange', uploadSingle('file'), controller.rearrangePages);

export default router;
