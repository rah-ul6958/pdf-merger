import path from 'path';

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/pdftools?schema=public',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '52428800', 10),
  uploadsDir: path.join(__dirname, '..', '..', 'uploads'),
  tempDir: path.join(__dirname, '..', '..', 'uploads', 'temp'),
  outputDir: path.join(__dirname, '..', '..', 'uploads', 'output'),
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'noreply@pdftoolspro.com',
  },
};
