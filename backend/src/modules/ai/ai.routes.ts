import { Router } from 'express';
import { AIController } from './ai.controller';
import { authenticate } from '../../middleware/authenticate';
import { aiRateLimiter } from '../../middleware/rateLimiter';

const router = Router();
const controller = new AIController();

/**
 * @swagger
 * /ai/summary:
 *   post:
 *     summary: Generate a summary for note content
 *     tags: [AI]
 *     security:
 *       - BearerAuth: []
 */
router.post('/summary', authenticate, aiRateLimiter, controller.generateSummary);

/**
 * @swagger
 * /ai/suggest-titles:
 *   post:
 *     summary: Suggest titles for note content
 *     tags: [AI]
 *     security:
 *       - BearerAuth: []
 */
router.post('/suggest-titles', authenticate, aiRateLimiter, controller.suggestTitles);

/**
 * @swagger
 * /ai/action-items:
 *   post:
 *     summary: Extract action items from note content
 *     tags: [AI]
 *     security:
 *       - BearerAuth: []
 */
router.post('/action-items', authenticate, aiRateLimiter, controller.extractActionItems);

/**
 * @swagger
 * /ai/improve-writing:
 *   post:
 *     summary: Improve writing of note content
 *     tags: [AI]
 *     security:
 *       - BearerAuth: []
 */
router.post('/improve-writing', authenticate, aiRateLimiter, controller.improveWriting);
router.post('/generate', authenticate, aiRateLimiter, controller.generateNote);
router.post('/chat', authenticate, controller.chat);
router.get('/usage', authenticate, controller.getUsage);

export { router as aiRouter };
