import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EmailService {
  async sendOtp(email: string, type: string): Promise<string> {
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    // Invalidate old OTPs
    await prisma.otp.updateMany({
      where: { email, type, used: false },
      data: { used: true },
    });

    // Save new OTP
    await prisma.otp.create({
      data: {
        email,
        code,
        type,
        expiresAt,
      },
    });

    // Log OTP to console (in production, send email here)
    console.log('\n============================================');
    console.log(`  OTP for ${email} (${type}): ${code}`);
    console.log('============================================\n');

    return code;
  }

  async verifyOtp(email: string, code: string, type: string): Promise<boolean> {
    const otp = await prisma.otp.findFirst({
      where: {
        email,
        code,
        type,
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) {
      return false;
    }

    await prisma.otp.update({
      where: { id: otp.id },
      data: { used: true },
    });

    return true;
  }
}

export const emailService = new EmailService();
