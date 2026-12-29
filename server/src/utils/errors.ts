export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, code = 'APP_ERROR', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const badRequest = (message: string, code = 'BAD_REQUEST', details?: unknown) =>
  new AppError(400, message, code, details);

export const unauthorized = (message = 'Authentication required', code = 'UNAUTHORIZED') =>
  new AppError(401, message, code);

export const forbidden = (message = 'Insufficient permissions', code = 'FORBIDDEN') =>
  new AppError(403, message, code);

export const notFound = (message = 'Resource not found', code = 'NOT_FOUND') =>
  new AppError(404, message, code);

export const conflict = (message: string, code = 'CONFLICT') =>
  new AppError(409, message, code);

export const tooManyRequests = (message: string, code = 'RATE_LIMITED') =>
  new AppError(429, message, code);
