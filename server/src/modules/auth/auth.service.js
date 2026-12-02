import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { User } from '../../models/user.model.js';
import AppError from '../../utils/app-error.js';
import { passwordSchema } from './auth.schemas.js';

export const SESSION_COOKIE_NAME = 'pulsechat_session';
const PASSWORD_SALT_ROUNDS = 12;
const PRESENCE_VALUES = new Set(['online', 'busy', 'away']);

export function toPublicUser(user) {
  return {
    id: user.id || String(user._id),
    displayName: user.fullName,
    username: user.email?.split('@')[0] || user.phone || '',
    email: user.email || '',
    phone: user.phone || '',
    role: user.role,
    status: user.status,
    isSystemAdmin: user.isSystemAdmin,
    avatar: user.avatar || '',
    bio: user.bio || '',
    statusEmoji: user.statusEmoji || '',
    statusText: user.statusText || '',
    presence: PRESENCE_VALUES.has(user.presence) ? user.presence : 'online',
    passwordUpdatedAt: user.passwordUpdatedAt || user.createdAt,
    joinedAt: user.createdAt,
  };
}

export async function registerUser({ fullName, email, phone, password }) {
  if (email === env.adminEmail) {
    throw new AppError(409, 'This email is reserved for the system administrator.');
  }

  const identity = email ? { email } : { phone };
  const existingUser = await User.exists(identity);
  if (existingUser) {
    throw new AppError(409, 'An account with this email or phone number already exists.');
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
  try {
    const user = await User.create({ fullName, email, phone, passwordHash });
    return toPublicUser(user);
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(409, 'An account with this email or phone number already exists.');
    }
    throw error;
  }
}

export async function authenticateUser({ identifier, password }) {
  const isEmail = identifier.includes('@');
  const normalizedIdentifier = isEmail
    ? identifier.toLowerCase()
    : identifier.replace(/[().\s-]/g, '');
  const user = await User.findOne(
    isEmail ? { email: normalizedIdentifier } : { phone: normalizedIdentifier }
  ).select('+passwordHash +tokenVersion');
  if (!user || !(await bcrypt.compare(password, user.passwordHash)) || user.status !== 'active') {
    throw new AppError(401, 'Email or password is incorrect.');
  }
  return user;
}

export function createSessionToken(user, rememberMe) {
  const expiresIn = rememberMe ? '7d' : '12h';
  return jwt.sign({ ver: user.tokenVersion || 0 }, env.jwtSecret, {
    subject: String(user._id),
    expiresIn,
  });
}

export async function getSessionUser(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError(401, 'Your session has expired. Please sign in again.');
  }

  if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
    throw new AppError(401, 'Invalid authentication session.');
  }

  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (
    !user ||
    user.status !== 'active' ||
    user.tokenVersion !== payload.ver
  ) {
    throw new AppError(401, 'Your session is no longer valid. Please sign in again.');
  }
  return user;
}

export async function revokeUserSessions(userId) {
  await User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });
}

export async function revokeSessionToken(token) {
  if (!token) return null;

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { ignoreExpiration: true });
  } catch {
    return null;
  }
  if (typeof payload !== 'object' || typeof payload.sub !== 'string') return null;

  await revokeUserSessions(payload.sub);
  return payload.sub;
}

export async function updateUserProfile(user, updates) {
  const { loginIdentifier, currentPassword, ...profileUpdates } = updates;

  if (loginIdentifier !== undefined) {
    const account = await User.findById(user._id).select('+passwordHash');
    if (!account || !(await bcrypt.compare(currentPassword, account.passwordHash))) {
      throw new AppError(401, 'Mật khẩu hiện tại không chính xác.');
    }

    const isEmail = loginIdentifier.includes('@');
    const email = isEmail ? loginIdentifier.toLowerCase() : undefined;
    const phone = isEmail ? undefined : loginIdentifier.replace(/[().\s-]/g, '');
    if (email === env.adminEmail && !user.isSystemAdmin) {
      throw new AppError(409, 'Email này được dành riêng cho tài khoản quản trị hệ thống.');
    }

    const identity = email ? { email } : { phone };
    const existingAccount = await User.exists({ ...identity, _id: { $ne: user._id } });
    if (existingAccount) {
      throw new AppError(409, 'Email hoặc số điện thoại này đã được tài khoản khác sử dụng.');
    }

    user.email = email;
    user.phone = phone;
  }

  Object.assign(user, profileUpdates);
  if (!PRESENCE_VALUES.has(user.presence)) user.presence = 'online';

  try {
    await user.save();
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(409, 'Email hoặc số điện thoại này đã được tài khoản khác sử dụng.');
    }
    throw error;
  }
  return toPublicUser(user);
}

export async function changeUserPassword(user, currentPassword, newPassword) {
  const account = await User.findById(user.id).select('+passwordHash +tokenVersion');
  if (!account || !(await bcrypt.compare(currentPassword, account.passwordHash))) {
    throw new AppError(400, 'Current password is incorrect.');
  }

  account.passwordHash = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS);
  account.tokenVersion += 1;
  account.passwordUpdatedAt = new Date();
  await account.save();
}

export async function ensureSystemAdmin() {
  const existingUser = await User.findOne({ isSystemAdmin: true });
  if (existingUser) {
    if (existingUser.role !== 'admin' || existingUser.status !== 'active') {
      existingUser.role = 'admin';
      existingUser.status = 'active';
      await existingUser.save();
    }
    return existingUser;
  }

  const configuredEmailUser = await User.findOne({ email: env.adminEmail });
  if (configuredEmailUser) {
    throw new Error(
      `The configured administrator email ${env.adminEmail} belongs to a non-system account. Resolve this account before starting the server.`
    );
  }

  if (!env.adminInitialPassword) {
    console.warn(
      `System administrator ${env.adminEmail} has not been created. Set ADMIN_INITIAL_PASSWORD in server/.env and restart the server.`
    );
    return null;
  }

  const passwordValidation = passwordSchema.safeParse(env.adminInitialPassword);
  if (!passwordValidation.success) {
    throw new Error(
      'ADMIN_INITIAL_PASSWORD must be at least 12 characters and include uppercase, lowercase, a number, a symbol, and no spaces.'
    );
  }

  const passwordHash = await bcrypt.hash(env.adminInitialPassword, PASSWORD_SALT_ROUNDS);
  try {
    const admin = await User.create({
      fullName: 'Quản trị viên',
      email: env.adminEmail,
      passwordHash,
      role: 'admin',
      isSystemAdmin: true,
    });
    console.info(`Created system administrator account: ${env.adminEmail}`);
    return admin;
  } catch (error) {
    if (error?.code === 11000) {
      throw new Error('The system administrator account was created concurrently. Restart the server.');
    }
    throw error;
  }
}
