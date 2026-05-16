import morgan from 'morgan';
import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { env } from '../config/env';

// Stream morgan output through Winston
const stream = {
  write: (message: string) => {
    logger.http(message.trim());
  },
};

// Skip logging in test environment
const skip = () => env.NODE_ENV === 'test';

// Custom format: method, url, status, response time, content length
const format =
  ':remote-addr :method :url :status :res[content-length] - :response-time ms';

export const morganMiddleware = morgan(
  env.NODE_ENV === 'production' ? 'combined' : format,
  { stream, skip },
);
