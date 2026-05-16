import { Router } from 'express';
import { UserController } from './users.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { updateUserSchema, changePasswordSchema } from './users.validation';

const router = Router();
const controller = new UserController();

/**
 * @swagger
 * /users/profile:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 */
router.get('/profile', authenticate, controller.getProfile);

/**
 * @swagger
 * /users/profile:
 *   patch:
 *     summary: Update user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 */
router.patch('/profile', authenticate, validate(updateUserSchema), controller.updateProfile);

/**
 * @swagger
 * /users/change-password:
 *   post:
 *     summary: Change user password
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 */
router.post('/change-password', authenticate, validate(changePasswordSchema), controller.changePassword);

/**
 * @swagger
 * /users/account:
 *   delete:
 *     summary: Delete user account
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 */
router.delete('/account', authenticate, controller.deleteAccount);

export { router as userRouter };
