import {
  authenticateUser,
  changeUserPassword,
  createSessionToken,
  registerUser,
  revokeSessionToken,
  SESSION_COOKIE_NAME,
  toPublicUser,
  updateUserProfile,
} from './auth.service.js';
import { getCookieToken } from './auth.middleware.js';

function cookieOptions(rememberMe = false) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    ...(rememberMe ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {}),
  };
}

export async function register(request, response, next) {
  try {
    const user = await registerUser(request.validatedBody);
    const socketServer = request.app.get('socketServer');
    socketServer?.to('admin:users').emit('users:registered', {
      ...user,
      name: user.displayName,
      joinedAt: user.joinedAt,
    });
    response.status(201).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const { identifier, password, rememberMe } = request.validatedBody;
    const account = await authenticateUser({ identifier, password });
    const token = createSessionToken(account, rememberMe);
    response.cookie(SESSION_COOKIE_NAME, token, cookieOptions(rememberMe));
    response.json({ success: true, data: { user: toPublicUser(account) } });
  } catch (error) {
    next(error);
  }
}

export async function logout(request, response, next) {
  try {
    const userId = await revokeSessionToken(getCookieToken(request));
    if (userId) {
      request.app.get('socketServer')?.in(`user:${userId}`).disconnectSockets(true);
    }
    response.clearCookie(SESSION_COOKIE_NAME, cookieOptions());
    response.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export function currentUser(request, response) {
  response.json({
    success: true,
    data: { user: request.authUser ? toPublicUser(request.authUser) : null },
  });
}

export async function updateProfile(request, response, next) {
  try {
    const user = await updateUserProfile(request.authUser, request.validatedBody);
    request.app.get('socketServer')?.to('admin:users').emit('users:profile-updated', user);
    response.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(request, response, next) {
  try {
    const { currentPassword, newPassword } = request.validatedBody;
    await changeUserPassword(request.authUser, currentPassword, newPassword);
    request.app
      .get('socketServer')
      ?.in(`user:${request.authUser.id}`)
      .disconnectSockets(true);
    response.clearCookie(SESSION_COOKIE_NAME, cookieOptions());
    response.json({ success: true });
  } catch (error) {
    next(error);
  }
}
