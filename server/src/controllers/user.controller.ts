import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../types';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export class UserController {
  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        role: true,
        plan: true,
        provider: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: { user },
    });
  }

  async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const { name, email } = req.body;

    if (email && email !== req.user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new AppError('Email is already in use', 400);
      }
    }

    const user = await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        ...(name && { name }),
        ...(email && { email }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        role: true,
        plan: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  }

  async updateSettings(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const { notifications, theme } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: {
        settings: {
          notifications: notifications ?? true,
          theme: theme ?? 'light',
        },
      },
    });
  }

  async getStats(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const userId = req.user.userId;

    const [fileCount, totalSize, recentFiles, jobCount] = await Promise.all([
      prisma.file.count({
        where: { userId },
      }),
      prisma.file.aggregate({
        where: { userId },
        _sum: { size: true },
      }),
      prisma.file.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          originalName: true,
          size: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.processingJob.count({
        where: { userId },
      }),
    ]);

    const formatBytes = (bytes: number): string => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    res.json({
      success: true,
      message: 'Stats retrieved successfully',
      data: {
        fileCount,
        totalSize: totalSize._sum.size || 0,
        totalSizeFormatted: formatBytes(totalSize._sum.size || 0),
        jobCount,
        recentFiles,
      },
    });
  }
}
