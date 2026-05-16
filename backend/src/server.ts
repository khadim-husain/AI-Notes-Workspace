// Peblo Server
import { createServer } from 'http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { connectRedis, redis } from './config/redis';
import { env } from './config/env';
import { logger } from './utils/logger';
import { initSocketServer } from './sockets';

const bootstrap = async (): Promise<void> => {
  // Validate environment variables (throws if invalid)
  logger.info(`🚀 Starting ${env.APP_NAME} in ${env.NODE_ENV} mode...`);

  // Connect to infrastructure
  await connectDatabase();
  await connectRedis();

  // Create Express app
  const app = createApp();
  const httpServer = createServer(app);

  // Initialise Socket.io
  initSocketServer(httpServer);

  // Start listening
  httpServer.listen(env.PORT, () => {
    logger.info(`✅ Server running on port ${env.PORT}`);
    logger.info(`📖 API Docs: ${env.APP_URL}/api-docs`);
    logger.info(`🏥 Health: ${env.APP_URL}/health`);
  });

  // ─── Graceful Shutdown ────────────────────────────────────────────────────
  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`\n${signal} received — shutting down gracefully...`);

    httpServer.close(async () => {
      logger.info('HTTP server closed');
      await disconnectDatabase();
      await redis.quit();
      logger.info('✅ Graceful shutdown complete');
      process.exit(0);
    });

    // Force-exit after 10 s
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Unhandled promise rejections
  process.on('unhandledRejection', (reason: unknown) => {
    logger.error('Unhandled Rejection:', reason);
    shutdown('unhandledRejection');
  });

  // Uncaught exceptions
  process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught Exception:', error);
    shutdown('uncaughtException');
  });
};

bootstrap().catch((err) => {
  logger.error('❌ Failed to start server:', err);
  process.exit(1);
});
