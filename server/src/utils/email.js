import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import AppError from './app-error.js';

let transporter;

function getTransporter() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass || !env.smtpFrom) {
    throw new AppError(503, 'Email delivery is not configured. Check the SMTP settings.');
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      requireTLS: !env.smtpSecure,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }

  return transporter;
}

export async function sendEmailOtp({ email, code, purpose }) {
  const isRegistration = purpose === 'registration';
  const subject = isRegistration ? 'Xác minh email PulseChat' : 'Mã đặt lại mật khẩu PulseChat';
  const action = isRegistration ? 'xác minh email' : 'đặt lại mật khẩu';
  const expiresIn = env.otpTtlMinutes;
  const text = [
    `Mã OTP để ${action} của bạn là: ${code}`,
    `Mã có hiệu lực trong ${expiresIn} phút và chỉ sử dụng được một lần.`,
    'Nếu bạn không yêu cầu mã này, hãy bỏ qua email.',
  ].join('\n\n');
  const html = `<p>Mã OTP để ${action} của bạn là:</p><p style="font-size:24px;font-weight:bold;letter-spacing:6px">${code}</p><p>Mã có hiệu lực trong ${expiresIn} phút và chỉ sử dụng được một lần.</p><p>Nếu bạn không yêu cầu mã này, hãy bỏ qua email.</p>`;

  try {
    const result = await getTransporter().sendMail({
      from: env.smtpFrom,
      to: email,
      subject,
      text,
      html,
    });
    if (!result.accepted?.length) {
      throw new Error('SMTP server did not accept the recipient.');
    }
  } catch (error) {
    console.error('SMTP email delivery failed.', {
      code: error.code,
      command: error.command,
    });
    if (error instanceof AppError) throw error;
    throw new AppError(503, 'Không thể gửi email lúc này. Vui lòng kiểm tra cấu hình SMTP rồi thử lại.');
  }
}
