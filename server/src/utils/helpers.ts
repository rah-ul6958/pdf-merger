import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';

export function generateFileName(originalName: string): string {
  const ext = path.extname(originalName);
  const uniqueName = `${uuidv4()}${ext}`;
  return uniqueName;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes: { [key: string]: string } = {
    '.pdf': 'application/pdf',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.txt': 'text/plain',
    '.json': 'application/json',
    '.csv': 'text/csv',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

export function validatePdf(buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  const header = buffer.toString('utf8', 0, 4);
  return header === '%PDF';
}

export async function cleanupFiles(...paths: string[]): Promise<void> {
  for (const filePath of paths) {
    try {
      await fs.access(filePath);
      await fs.unlink(filePath);
    } catch (error) {
      console.error(`Failed to delete file ${filePath}:`, error);
    }
  }
}

export async function ensureDirectory(dirPath: string): Promise<void> {
  try {
    await fs.access(dirPath);
  } catch {
    await fs.mkdir(dirPath, { recursive: true });
  }
}
