import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../../config/env.js';
import { User } from '../../models/user.model.js';
import AppError from '../../utils/app-error.js';

const PASSWORD_SALT_ROUNDS = 12;
const googleClient = new OAuth2Client();

function getDisplayName(profile, email) {
  const name = profile.name?.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
  if (name && name.length >= 2) return name;

  const emailName = email.split('@')[0].replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return emailName.length >= 2 ? emailName.slice(0, 80) : 'Google User';
}

function assertAccountCanSignIn(account) {
  if (account.isSystemAdmin) {
    throw new AppError(403, 'Tài khoản quản trị viên không thể đăng nhập bằng Google.');
  }
  if (account.status !== 'active') {
    throw new AppError(403, 'Tài khoản này hiện không thể đăng nhập.');
  }
}

export async function authenticateGoogleCredential(credential) {
  if (!env.googleClientId) {
    throw new AppError(503, 'Đăng nhập Google chưa được cấu hình trên máy chủ.');
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });
    payload = ticket.getPayload();
  } catch (error) {
    if (
      ['ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED'].includes(
        error?.code
      )
    ) {
      throw new AppError(503, 'Không thể kết nối dịch vụ xác minh Google. Vui lòng thử lại.');
    }
    throw new AppError(401, 'Không thể xác minh thông tin đăng nhập Google.');
  }

  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new AppError(401, 'Tài khoản Google cần có email đã được xác minh.');
  }

  const email = payload.email.trim().toLowerCase();
  let account = await User.findOne({ googleSub: payload.sub });
  if (account) {
    assertAccountCanSignIn(account);
    return { account, created: false };
  }

  if (email === env.adminEmail) {
    throw new AppError(403, 'Tài khoản quản trị viên không thể đăng nhập bằng Google.');
  }
  if (await User.exists({ email })) {
    throw new AppError(
      409,
      'Email này đã có tài khoản. Hãy đăng nhập bằng email và mật khẩu; Google không tự liên kết tài khoản.'
    );
  }

  const passwordHash = await bcrypt.hash(randomBytes(32).toString('base64url'), PASSWORD_SALT_ROUNDS);
  try {
    account = await User.create({
      fullName: getDisplayName(payload, email),
      email,
      googleSub: payload.sub,
      passwordHash,
    });
    return { account, created: true };
  } catch (error) {
    if (error?.code !== 11000) throw error;

    account = await User.findOne({ googleSub: payload.sub });
    if (account) {
      assertAccountCanSignIn(account);
      return { account, created: false };
    }

    throw new AppError(
      409,
      'Email này đã có tài khoản. Hãy đăng nhập bằng email và mật khẩu; Google không tự liên kết tài khoản.'
    );
  }
}
