import { env } from '../config/env';
import { transporter } from '../config/mailer';
import { logger } from './logger';

interface MailOptions {
  to: string;
  subject: string;
  html: string;
}

const sendMail = async (options: MailOptions): Promise<void> => {
  try {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    logger.info(`Email sent to ${options.to}: ${options.subject}`);
  } catch (error) {
    logger.error('Failed to send email:', error);
    throw error;
  }
};

export const sendVerificationEmail = async (
  email: string,
  name: string,
  token: string,
): Promise<void> => {
  const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${token}`;
  await sendMail({
    to: email,
    subject: 'Verify your Peblo Notes account',
    html: `
      <!DOCTYPE html>
      <html>
        <head><meta charset="utf-8"/></head>
        <body style="font-family: Arial, sans-serif; background: #f4f4f4; padding: 40px;">
          <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;padding:40px;">
            <h1 style="color:#6366f1;">Welcome to Peblo Notes 👋</h1>
            <p>Hi ${name},</p>
            <p>Thanks for signing up! Please verify your email to get started:</p>
            <a href="${verifyUrl}" style="display:inline-block;background:#6366f1;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;margin:20px 0;">
              Verify Email
            </a>
            <p style="color:#888;font-size:12px;">Link expires in 24 hours. If you didn't sign up, ignore this email.</p>
          </div>
        </body>
      </html>
    `,
  });
};

export const sendPasswordResetEmail = async (
  email: string,
  name: string,
  token: string,
): Promise<void> => {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${token}`;
  await sendMail({
    to: email,
    subject: 'Reset your Peblo Notes password',
    html: `
      <!DOCTYPE html>
      <html>
        <head><meta charset="utf-8"/></head>
        <body style="font-family: Arial, sans-serif; background: #f4f4f4; padding: 40px;">
          <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;padding:40px;">
            <h1 style="color:#6366f1;">Password Reset Request 🔑</h1>
            <p>Hi ${name},</p>
            <p>Click the button below to reset your password:</p>
            <a href="${resetUrl}" style="display:inline-block;background:#ef4444;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;margin:20px 0;">
              Reset Password
            </a>
            <p style="color:#888;font-size:12px;">Link expires in 1 hour. If you didn't request this, please ignore this email.</p>
          </div>
        </body>
      </html>
    `,
  });
};
