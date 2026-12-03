import bcrypt from 'bcryptjs';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { env } from '../../config/env.js';
import { EmailOtp } from '../../models/email-otp.model.js';
import { User } from '../../models/user.model.js';
import AppError from '../../utils/app-error.js';
import { sendEmailOtp } from '../../utils/email.js';
import { toPublicUser } from './auth.service.js';

const PASSWORD_SALT_ROUNDS = 12;
const REGISTRATION = 'registration';
const PASSWORD_RESET = 'password-reset';
const INVALID_CODE_MESSAGE = 'Mã OTP không đúng hoặc đã hết hạn.';

function createOtp() {
  return String(randomInt(100_000, 1_000_000));
}

function hashOtp(email, purpose, code) {
  return createHmac('sha256', env.jwtSecret)
    .update(`${email}:${purpose}:${code}`)
    .digest('hex');
}

function otpMatches(email, purpose, code, codeHash) {
  const expectedHash = Buffer.from(hashOtp(email, purpose, code), 'hex');
  const storedHash = Buffer.from(codeHash, 'hex');
  return expectedHash.length === storedHash.length && timingSafeEqual(expectedHash, storedHash);
}

function cooldownError() {
  return new AppError(429, 'Vui lòng đợi trước khi yêu cầu gửi mã mới.');
}

async function issueOtp({
  email,
  purpose,
  pendingFullName,
  pendingPasswordHash,
  requireExisting = false,
  silentCooldown = false,
}) {
  const now = new Date();
  const cooldownCutoff = new Date(now.getTime() - env.otpResendCooldownSeconds * 1000);
  const code = createOtp();
  const updates = {
    codeHash: hashOtp(email, purpose, code),
    expiresAt: new Date(now.getTime() + env.otpTtlMinutes * 60 * 1000),
    deleteAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
    attempts: 0,
    lastSentAt: now,
  };
  if (pendingFullName !== undefined) updates.pendingFullName = pendingFullName;
  if (pendingPasswordHash !== undefined) updates.pendingPasswordHash = pendingPasswordHash;

  const existingOtp = await EmailOtp.findOne({ email, purpose }).select(
    '+pendingFullName +pendingPasswordHash'
  );
  let otp;

  if (existingOtp) {
    if (existingOtp.lastSentAt > cooldownCutoff) {
      if (silentCooldown) return false;
      throw cooldownError();
    }

    otp = await EmailOtp.findOneAndUpdate(
      { _id: existingOtp._id, lastSentAt: { $lte: cooldownCutoff } },
      { $set: updates },
      { new: true }
    ).select('+pendingFullName +pendingPasswordHash');
    if (!otp) {
      if (silentCooldown) return false;
      throw cooldownError();
    }
  } else {
    if (requireExisting) {
      throw new AppError(400, 'Không tìm thấy yêu cầu đăng ký đang chờ xác minh.');
    }

    try {
      otp = await EmailOtp.create({
        email,
        purpose,
        ...updates,
        ...(pendingFullName !== undefined ? { pendingFullName } : {}),
        ...(pendingPasswordHash !== undefined ? { pendingPasswordHash } : {}),
      });
    } catch (error) {
      if (error?.code === 11000) {
        if (silentCooldown) return false;
        throw cooldownError();
      }
      throw error;
    }
  }

  try {
    await sendEmailOtp({ email, code, purpose });
  } catch (error) {
    try {
      await EmailOtp.deleteOne({ _id: otp._id, codeHash: updates.codeHash });
    } catch (cleanupError) {
      console.error('Failed to remove an undelivered email OTP.', cleanupError);
    }
    throw error;
  }

  return true;
}

async function consumeOtp(email, purpose, code) {
  const now = new Date();
  const otp = await EmailOtp.findOne({ email, purpose }).select(
    '+codeHash +pendingFullName +pendingPasswordHash'
  );
  if (!otp || otp.expiresAt <= now || otp.attempts >= env.otpMaxAttempts) {
    throw new AppError(400, INVALID_CODE_MESSAGE);
  }

  if (!otpMatches(email, purpose, code, otp.codeHash)) {
    await EmailOtp.findOneAndUpdate(
      {
        _id: otp._id,
        expiresAt: { $gt: now },
        attempts: { $lt: env.otpMaxAttempts },
      },
      { $inc: { attempts: 1 } },
      { new: true }
    );
    throw new AppError(400, INVALID_CODE_MESSAGE);
  }

  const consumedOtp = await EmailOtp.findOneAndDelete({
    _id: otp._id,
    codeHash: otp.codeHash,
    expiresAt: { $gt: now },
    attempts: { $lt: env.otpMaxAttempts },
  }).select('+pendingFullName +pendingPasswordHash');
  if (!consumedOtp) throw new AppError(400, INVALID_CODE_MESSAGE);
  return consumedOtp;
}

export async function beginEmailRegistration({ fullName, email, password }) {
  if (email === env.adminEmail) {
    throw new AppError(409, 'Email này được dành riêng cho tài khoản quản trị hệ thống.');
  }
  if (await User.exists({ email })) {
    throw new AppError(409, 'Email này đã được đăng ký.');
  }

  const pendingPasswordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
  await issueOtp({
    email,
    purpose: REGISTRATION,
    pendingFullName: fullName,
    pendingPasswordHash,
  });
  return { email };
}

export async function resendRegistrationOtp({ email }) {
  await issueOtp({ email, purpose: REGISTRATION, requireExisting: true });
  return { email };
}

export async function verifyEmailRegistration({ email, code }) {
  const otp = await consumeOtp(email, REGISTRATION, code);
  if (!otp.pendingFullName || !otp.pendingPasswordHash) {
    throw new AppError(400, INVALID_CODE_MESSAGE);
  }

  try {
    const user = await User.create({
      fullName: otp.pendingFullName,
      email,
      passwordHash: otp.pendingPasswordHash,
    });
    return toPublicUser(user);
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(409, 'Email này đã được đăng ký.');
    }
    throw error;
  }
}

export async function requestPasswordReset({ email }) {
  if (!(await User.exists({ email }))) return;
  await issueOtp({ email, purpose: PASSWORD_RESET, silentCooldown: true });
}

export async function resetPasswordWithOtp({ email, code, newPassword }) {
  await consumeOtp(email, PASSWORD_RESET, code);
  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  if (!user) throw new AppError(400, INVALID_CODE_MESSAGE);

  user.passwordHash = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  user.passwordUpdatedAt = new Date();
  await user.save();
  return String(user._id);
}
