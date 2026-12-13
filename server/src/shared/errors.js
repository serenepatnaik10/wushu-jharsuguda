export class AppError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export function errorMiddleware(err, req, res, _next) {
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  const message =
    status >= 500
      ? 'An unexpected server error occurred. Please try again.'
      : err.message || 'Request failed';

  if (status >= 500) {
    console.error(`[ServerError] ${req.method} ${req.originalUrl}:`, err.message);
  }

  res.status(status).json({
    error: message,
    ...(err.details && status < 500 ? { details: err.details } : {})
  });
}
