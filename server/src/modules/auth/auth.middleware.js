import { getSessionUser, SESSION_COOKIE_NAME } from './auth.service.js';
import AppError from '../../utils/app-error.js';

function getCookie(request, name) {
  const cookieHeader = request.headers.cookie || '';
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return '';
    }
  }
  return '';
}

export async function authenticate(request, _response, next) {
  try {
    const token = getCookie(request, SESSION_COOKIE_NAME);
    if (!token) throw new AppError(401, 'Please sign in to continue.');
    request.authUser = await getSessionUser(token);
    next();
  } catch (error) {
    next(error);
  }
}

export async function optionallyAuthenticate(request, _response, next) {
  const token = getCookie(request, SESSION_COOKIE_NAME);
  if (!token) {
    request.authUser = null;
    next();
    return;
  }

  try {
    request.authUser = await getSessionUser(token);
    next();
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 401) {
      request.authUser = null;
      next();
      return;
    }
    next(error);
  }
}

export function requireAdmin(request, _response, next) {
  if (request.authUser?.role !== 'admin') {
    next(new AppError(403, 'Administrator access is required.'));
    return;
  }
  next();
}

export function getCookieToken(request) {
  return getCookie(request, SESSION_COOKIE_NAME);
}

