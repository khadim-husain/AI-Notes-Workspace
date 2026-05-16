import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { AppError, ValidationError } from '../utils/errors';
import { HTTP_STATUS, MESSAGES } from '../constants';
import { logger } from '../utils/logger';
import { env } from '../config/env';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): Response => {
  // Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return res.status(HTTP_STATUS.UNPROCESSABLE).json({
      success: false,
      message: MESSAGES.VALIDATION_ERROR,
      errors,
    });
  }

  // Validation error (custom)
  if (err instanceof ValidationError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
  }

  // JWT errors
  if (err instanceof TokenExpiredError) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: MESSAGES.TOKEN_EXPIRED,
    });
  }

  if (err instanceof JsonWebTokenError) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: MESSAGES.INVALID_TOKEN,
    });
  }

  // Prisma duplicate record errors
  if (
    err instanceof Error &&
    'code' in err &&
    (err as NodeJS.ErrnoException).code === 'P2002'
  ) {
    return res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      message: 'A record with this value already exists.',
    });
  }

  // Operational (known) AppError
  if (err instanceof AppError && err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // Unknown / programming errors
  logger.error('Unhandled error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
  });

  return res.status(HTTP_STATUS.INTERNAL_ERROR).json({
    success: false,
    message:
      env.NODE_ENV === 'production'
        ? MESSAGES.INTERNAL_ERROR
        : err.message,
    ...(env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

export const notFoundHandler = (req: Request, res: Response): Response => {
  return res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
};
