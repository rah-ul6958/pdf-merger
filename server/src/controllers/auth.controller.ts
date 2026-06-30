import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { config } from '../config';
import { AuthRequest, JwtPayload } from '../types';
import { AppError } from '../middleware/errorHandler';
import { emailService } from '../services/email.service';

const prisma = new PrismaClient();

export class AuthController {
  // Direct register (no OTP)
  async register(req: Request, res: Response): Promise<void> {
    const { email, password, name } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) throw new AppError('User with this email already exists', 400);

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || email.split('@')[0],
        provider: 'local',
      },
    });

    const tokenPayload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
    };

    const token = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          plan: user.plan,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  }

  // Direct login (no OTP)
  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError('Invalid email or password', 401);

    if (!user.password) {
      throw new AppError('This account uses social login. Please login with Google.', 400);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) throw new AppError('Invalid email or password', 401);

    const tokenPayload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
    };

    const token = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          plan: user.plan,
          avatar: user.avatar,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  }

  // Send OTP for registration
  async sendRegisterOtp(req: Request, res: Response): Promise<void> {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      throw new AppError('Email, password, and name are required', 400);
    }

    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters', 400);
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    const code = await emailService.sendOtp(email, 'register');

    res.json({
      success: true,
      message: `OTP sent to ${email}. Check server console for the code.`,
      data: { email, otp: code }, // Include OTP in response for dev convenience
    });
  }

  // Verify OTP and complete registration
  async verifyRegisterOtp(req: Request, res: Response): Promise<void> {
    const { email, code, name, password } = req.body;

    if (!email || !code || !name || !password) {
      throw new AppError('All fields are required', 400);
    }

    const isValid = await emailService.verifyOtp(email, code, 'register');
    if (!isValid) {
      throw new AppError('Invalid or expired OTP', 400);
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || email.split('@')[0],
        provider: 'local',
      },
    });

    const tokenPayload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
    };

    const token = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          plan: user.plan,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  }

  // Send OTP for login
  async sendLoginOtp(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.password) {
      throw new AppError('This account uses social login. Please login with Google.', 400);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const code = await emailService.sendOtp(email, 'login');

    res.json({
      success: true,
      message: `OTP sent to ${email}. Check server console for the code.`,
      data: { email, otp: code }, // Include OTP in response for dev convenience
    });
  }

  // Verify OTP and complete login
  async verifyLoginOtp(req: Request, res: Response): Promise<void> {
    const { email, code } = req.body;

    if (!email || !code) {
      throw new AppError('Email and OTP code are required', 400);
    }

    const isValid = await emailService.verifyOtp(email, code, 'login');
    if (!isValid) {
      throw new AppError('Invalid or expired OTP', 400);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const tokenPayload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
    };

    const token = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          plan: user.plan,
          avatar: user.avatar,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  }

  // Google OAuth login
  async googleLogin(req: Request, res: Response): Promise<void> {
    const { credential } = req.body;

    if (!credential) throw new AppError('Google credential is required', 400);

    let googleData: { email: string; name: string; picture?: string; sub: string };

    try {
      // Google Identity Services returns a JWT ID token
      // Decode it to get user info (no need to verify with Google API in dev)
      const parts = credential.split('.');
      if (parts.length !== 3) throw new Error('Invalid token format');

      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());

      googleData = {
        email: payload.email,
        name: payload.name || payload.email.split('@')[0],
        picture: payload.picture,
        sub: payload.sub,
      };

      if (!googleData.email) throw new Error('No email in token');
    } catch (error) {
      throw new AppError('Invalid Google credential', 401);
    }

    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: googleData.email },
          { googleId: googleData.sub },
        ],
      },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: googleData.email,
          name: googleData.name,
          avatar: googleData.picture,
          provider: 'google',
          googleId: googleData.sub,
        },
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: googleData.sub,
          provider: 'google',
          avatar: googleData.picture || user.avatar,
        },
      });
    }

    const tokenPayload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
    };

    const token = jwt.sign(tokenPayload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });

    res.json({
      success: true,
      message: 'Google login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          plan: user.plan,
          avatar: user.avatar,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  }

  // Get current user
  async getMe(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) throw new AppError('Not authenticated', 401);

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true, email: true, name: true, avatar: true,
        role: true, plan: true, provider: true, createdAt: true, updatedAt: true,
      },
    });

    if (!user) throw new AppError('User not found', 404);

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: { user },
    });
  }
}
