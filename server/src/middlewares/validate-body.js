import AppError from '../utils/app-error.js';

export function validateBody(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      const message = result.error.issues[0]?.message || 'Request validation failed.';
      next(new AppError(400, message));
      return;
    }

    request.validatedBody = result.data;
    next();
  };
}
