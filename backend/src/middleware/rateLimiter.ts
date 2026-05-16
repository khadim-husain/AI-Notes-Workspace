import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { HTTP_STATUS } from '../constants';

const rateLimitResponse = (message: string) => ({
  success: false,
  message,
});

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'Too many requests from this IP, please try again later.',
  ),
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
  skip: (req) => env.NODE_ENV === 'test' || req.ip === '::1',
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'Too many authentication attempts, please try again in 15 minutes.',
  ),
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
  skip: () => env.NODE_ENV === 'test',
});

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: env.AI_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'AI rate limit exceeded. You can make 20 AI requests per hour.',
  ),
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
  skip: () => env.NODE_ENV === 'test',
});

export const uploadRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse('Upload limit exceeded. Max 50 uploads per hour.'),
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
  skip: () => env.NODE_ENV === 'test',
});
