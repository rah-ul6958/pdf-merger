import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { validate, updateProfileSchema, updateSettingsSchema } from '../middleware/validation';

const router = Router();
const userController = new UserController();

router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, validate(updateProfileSchema), userController.updateProfile);
router.put('/settings', authenticate, validate(updateSettingsSchema), userController.updateSettings);
router.get('/stats', authenticate, userController.getStats);

export default router;
