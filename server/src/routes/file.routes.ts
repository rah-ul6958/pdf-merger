import { Router } from 'express';
import { FileController } from '../controllers/file.controller';
import { authenticate } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';

const router = Router();
const fileController = new FileController();

router.post('/upload', authenticate, uploadSingle, fileController.upload);
router.get('/', authenticate, fileController.listFiles);
router.get('/:id', authenticate, fileController.getById);
router.delete('/:id', authenticate, fileController.delete);
router.get('/:id/download', authenticate, fileController.download);

export default router;
