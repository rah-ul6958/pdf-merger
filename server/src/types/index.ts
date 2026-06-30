import { Request } from 'express';

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  plan: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface WatermarkOptions {
  fontSize?: number;
  color?: string;
  opacity?: number;
  rotation?: number;
  position?: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FileUploadResponse {
  id: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  path: string;
  url?: string;
  status: string;
  createdAt: Date;
}

export interface ToolResult {
  success: boolean;
  message: string;
  outputFiles?: string[];
  outputFilePath?: string;
}
