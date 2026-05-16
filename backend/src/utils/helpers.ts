import crypto from 'crypto';
import { PAGINATION } from '../constants';

/**
 * Generate a URL-safe random token.
 */
export const generateSecureToken = (bytes = 32): string => {
  return crypto.randomBytes(bytes).toString('hex');
};

/**
 * Generate MD5 hash for cache keys (AI responses, etc.).
 */
export const generateHash = (input: string): string => {
  return crypto.createHash('md5').update(input).digest('hex');
};

/**
 * Parse and sanitise pagination parameters from query strings.
 */
export const parsePagination = (
  query: Record<string, unknown>,
): { page: number; limit: number; skip: number } => {
  const page = Math.max(
    1,
    parseInt(String(query.page ?? PAGINATION.DEFAULT_PAGE), 10),
  );
  const limit = Math.min(
    PAGINATION.MAX_LIMIT,
    Math.max(1, parseInt(String(query.limit ?? PAGINATION.DEFAULT_LIMIT), 10)),
  );
  return { page, limit, skip: (page - 1) * limit };
};

/**
 * Estimate word count from plain-text content.
 */
export const countWords = (text: string): number => {
  return text
    .replace(/<[^>]*>/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
};

/**
 * Estimate read time in minutes (assuming 200 wpm).
 */
export const estimateReadTime = (wordCount: number): number => {
  return Math.max(1, Math.ceil(wordCount / 200));
};

/**
 * Strip HTML tags from content to get plain text.
 */
export const stripHtml = (html: string): string => {
  return html.replace(/<[^>]*>/g, '').trim();
};

/**
 * Slugify a string for workspace/category URLs.
 */
export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

/**
 * Build a date range object for Prisma queries.
 */
export const getDateRange = (
  days: number,
): { gte: Date; lte: Date } => {
  const lte = new Date();
  const gte = new Date();
  gte.setDate(gte.getDate() - days);
  return { gte, lte };
};
