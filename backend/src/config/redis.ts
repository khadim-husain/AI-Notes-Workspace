import Redis from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';

declare global {
  // eslint-disable-next-line no-var
  var __redis: Redis | undefined;
}

const createRedisClient = (): Redis => {
  const client = new Redis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    db: env.REDIS_DB,
    retryStrategy: (times: number) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });

  client.on('connect', () => logger.info('✅ Redis connected'));
  client.on('error', (err) => logger.error('❌ Redis error:', err));
  client.on('reconnecting', () => logger.warn('⚠️  Redis reconnecting...'));

  return client;
};

export const redis = global.__redis ?? createRedisClient();

if (env.NODE_ENV !== 'production') {
  global.__redis = redis;
}

export const connectRedis = async (): Promise<void> => {
  await redis.connect();
};

// ─── Cache Helpers ────────────────────────────────────────────────────────────

export const cacheGet = async <T>(key: string): Promise<T | null> => {
  const data = await redis.get(key);
  if (!data) return null;
  return JSON.parse(data) as T;
};

export const cacheSet = async (
  key: string,
  value: unknown,
  ttlSeconds = 3600,
): Promise<void> => {
  await redis.setex(key, ttlSeconds, JSON.stringify(value));
};

export const cacheDel = async (...keys: string[]): Promise<void> => {
  if (keys.length > 0) await redis.del(...keys);
};

export const cacheDelPattern = async (pattern: string): Promise<void> => {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) await redis.del(...keys);
};

export const CACHE_TTL = {
  ANALYTICS: 300,       // 5 minutes
  AI_RESPONSE: 86400,   // 24 hours
  USER_PROFILE: 600,    // 10 minutes
  NOTE_LIST: 120,       // 2 minutes
  PUBLIC_NOTE: 3600,    // 1 hour
} as const;
