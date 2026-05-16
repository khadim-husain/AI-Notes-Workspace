import { Router } from 'express';
import { NotificationController } from './notifications.controller';
import { authenticate } from '../../middleware/authenticate';

const router = Router();
const controller = new NotificationController();

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: Get all notifications for current user
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 */
router.get('/', authenticate, controller.getNotifications);

/**
 * @swagger
 * /notifications/{id}/read:
 *   patch:
 *     summary: Mark a notification as read
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 */
router.patch('/:id/read', authenticate, controller.markAsRead);

/**
 * @swagger
 * /notifications/read-all:
 *   patch:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 */
router.patch('/read-all', authenticate, controller.markAllAsRead);

export { router as notificationRouter };
