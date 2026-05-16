import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env';
import { logger } from './utils/logger';
import { swaggerSpec } from './docs/swagger';
import { morganMiddleware } from './middleware/morgan';
import { globalRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Module routes
import { authRouter } from './modules/auth/auth.routes';
import { userRouter } from './modules/users/users.routes';
import { noteRouter } from './modules/notes/notes.routes';
import { aiRouter } from './modules/ai/ai.routes';
import { analyticsRouter } from './modules/analytics/analytics.routes';
import { notificationRouter } from './modules/notifications/notifications.routes';

export const createApp = (): Application => {
  const app = express();

  // ─── Security Middleware ──────────────────────────────────────────────────
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          scriptSrc: ["'self'"],
        },
      },
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map((o) =>
          o.trim(),
        );
        // Allow requests with no origin (mobile apps, curl, etc.)
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          logger.warn(`❌ CORS Blocked - Origin: ${origin}`);
          callback(new Error(`CORS policy violation: ${origin}`));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'Accept', 'X-Requested-With'],
    }),
  );

  // ─── Parsing Middleware ───────────────────────────────────────────────────
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());
  app.use(compression() as express.RequestHandler);

  // ─── Logging ─────────────────────────────────────────────────────────────
  app.use(morganMiddleware);

  // ─── Rate Limiting ────────────────────────────────────────────────────────
  app.use(globalRateLimiter);

  // ─── Health Check ────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({
      success: true,
      message: 'Peblo API is healthy',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // ─── API Documentation ───────────────────────────────────────────────────
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customCss: '.swagger-ui .topbar { background: #6366f1; }',
      customSiteTitle: 'Peblo API Docs',
      swaggerOptions: { persistAuthorization: true },
    }),
  );

  // ─── API Routes ──────────────────────────────────────────────────────────
  const apiPrefix = env.API_PREFIX;
  app.use(`${apiPrefix}/auth`, authRouter);
  app.use(`${apiPrefix}/users`, userRouter);
  app.use(`${apiPrefix}/notes`, noteRouter);
  app.use(`${apiPrefix}/ai`, aiRouter);
  app.use(`${apiPrefix}/analytics`, analyticsRouter);
  app.use(`${apiPrefix}/notifications`, notificationRouter);

  // ─── 404 + Error Handlers ────────────────────────────────────────────────
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
