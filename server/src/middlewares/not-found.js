import AppError from '../utils/app-error.js';

export function notFoundHandler(request, _response, next) {
  next(new AppError(404, `Route not found: ${request.method} ${request.originalUrl}`));
}
