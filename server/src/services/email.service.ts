import { PrismaClient } from '@prisma/client';
import nodemailer from 'nodemailer';
import { config } from '../config';

const prisma = new PrismaClient();

const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  secure: config.email.port === 465,
  auth: {
    user: config.email.user,
    pass: config.email.pass,
  },
});

function getOtpEmailHtml(code: string, type: string): string {
  const action = type === 'register' ? 'register' : 'log in';
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
      <div style="max-width:480px;margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
        <div style="background:linear-gradient(135deg,#7c3aed,#6d28d9);padding:32px 24px;text-align:center;">
          <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">PDFTools Pro</h1>
          <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Verification Code</p>
        </div>
        <div style="padding:32px 24px;text-align:center;">
          <p style="color:#3f3f46;font-size:16px;margin:0 0 8px;">Use the following code to ${action}:</p>
          <div style="background:#f4f4f5;border-radius:8px;padding:20px;margin:20px 0;">
            <span style="font-size:36px;font-weight:700;letter-spacing:8px;color:#7c3aed;font-family:monospace;">${code}</span>
          </div>
          <p style="color:#a1a1aa;font-size:13px;margin:0;">This code expires in <strong>10 minutes</strong>.</p>
          <p style="color:#a1a1aa;font-size:13px;margin:16px 0 0;">If you didn't request this, you can safely ignore this email.</p>
        </div>
        <div style="background:#f9fafb;padding:16px 24px;text-align:center;border-top:1px solid #e4e4e7;">
          <p style="color:#a1a1aa;font-size:12px;margin:0;">PDFTools Pro &mdash; Your PDF toolkit</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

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

    // Send email if SMTP is configured, otherwise log to console
    if (config.email.user && config.email.pass) {
      try {
        const action = type === 'register' ? 'register' : 'log in';
        await transporter.sendMail({
          from: `"PDFTools Pro" <${config.email.from}>`,
          to: email,
          subject: `Your verification code for ${action}`,
          html: getOtpEmailHtml(code, type),
          text: `Your verification code is: ${code}. It expires in 10 minutes.`,
        });
        console.log(`OTP sent to ${email} (${type})`);
      } catch (error) {
        console.error(`Failed to send OTP email to ${email}:`, error);
        // Still return the code so the user can see it in console as fallback
        console.log(`\n============================================`);
        console.log(`  OTP for ${email} (${type}): ${code}`);
        console.log(`============================================\n`);
      }
    } else {
      console.log('\n============================================');
      console.log(`  OTP for ${email} (${type}): ${code}`);
      console.log('  (SMTP not configured — configure .env to send emails)');
      console.log('============================================\n');
    }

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
