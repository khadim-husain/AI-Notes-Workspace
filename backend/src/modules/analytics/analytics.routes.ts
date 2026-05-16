import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { authenticate } from '../../middleware/authenticate';

const router = Router();
const controller = new AnalyticsController();

/**
 * @swagger
 * /analytics/dashboard:
 *   get:
 *     summary: Get dashboard statistics for current user
 *     tags: [Analytics]
 *     security:
 *       - BearerAuth: []
 */
router.get('/dashboard', authenticate, controller.getDashboardStats);

/**
 * @swagger
 * /analytics/ai:
 *   get:
 *     summary: Get AI usage statistics for current user
 *     tags: [Analytics]
 *     security:
 *       - BearerAuth: []
 */
router.get('/ai', authenticate, controller.getAIStats);

export { router as analyticsRouter };
