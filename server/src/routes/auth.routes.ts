import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate, registerSchema, loginSchema } from '../middleware/validation';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
const authController = new AuthController();

router.post('/register', validate(registerSchema), asyncHandler(authController.register));
router.post('/login', validate(loginSchema), asyncHandler(authController.login));

router.post('/send-register-otp', asyncHandler(authController.sendRegisterOtp));
router.post('/verify-register-otp', asyncHandler(authController.verifyRegisterOtp));
router.post('/send-login-otp', asyncHandler(authController.sendLoginOtp));
router.post('/verify-login-otp', asyncHandler(authController.verifyLoginOtp));

router.post('/google', asyncHandler(authController.googleLogin));

router.get('/me', authenticate, asyncHandler(authController.getMe));

export default router;
