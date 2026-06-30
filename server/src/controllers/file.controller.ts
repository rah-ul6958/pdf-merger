import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../types';
import { AppError } from '../middleware/errorHandler';
import fs from 'fs/promises';
import path from 'path';

const prisma = new PrismaClient();

export class FileController {
  async upload(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    if (!req.file) {
      throw new AppError('No file uploaded', 400);
    }

    const file = await prisma.file.create({
      data: {
        originalName: req.file.originalname,
        fileName: req.file.filename,
        mimeType: req.file.mimetype,
        size: req.file.size,
        path: req.file.path,
        userId: req.user.userId,
        status: 'COMPLETED',
      },
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        id: file.id,
        originalName: file.originalName,
        fileName: file.fileName,
        mimeType: file.mimeType,
        size: file.size,
        path: file.path,
        status: file.status,
        createdAt: file.createdAt,
      },
    });
  }

  async listFiles(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const skip = (page - 1) * limit;

    const where: any = { userId: req.user.userId };

    if (search) {
      where.originalName = { contains: search, mode: 'insensitive' };
    }

    const [files, total] = await Promise.all([
      prisma.file.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          originalName: true,
          fileName: true,
          mimeType: true,
          size: true,
          path: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.file.count({ where }),
    ]);

    res.json({
      success: true,
      message: 'Files retrieved successfully',
      data: {
        files,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  }

  async getById(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const { id } = req.params;

    const file = await prisma.file.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
      select: {
        id: true,
        originalName: true,
        fileName: true,
        mimeType: true,
        size: true,
        path: true,
        status: true,
        createdAt: true,
      },
    });

    if (!file) {
      throw new AppError('File not found', 404);
    }

    res.json({
      success: true,
      message: 'File retrieved successfully',
      data: { file },
    });
  }

  async delete(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const { id } = req.params;

    const file = await prisma.file.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!file) {
      throw new AppError('File not found', 404);
    }

    try {
      await fs.unlink(file.path);
    } catch (error) {
      console.error('Failed to delete physical file:', error);
    }

    await prisma.file.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'File deleted successfully',
    });
  }

  async download(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const { id } = req.params;

    const file = await prisma.file.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!file) {
      throw new AppError('File not found', 404);
    }

    const filePath = file.path;

    try {
      await fs.access(filePath);
    } catch {
      throw new AppError('File not found on disk', 404);
    }

    res.download(filePath, file.originalName);
  }
}
