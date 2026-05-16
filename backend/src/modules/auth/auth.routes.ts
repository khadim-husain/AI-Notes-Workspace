import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '../../middleware/validate';
import { 
  signupSchema, 
  loginSchema, 
  forgotPasswordSchema, 
  resetPasswordSchema,
  verifyEmailSchema
} from './auth.validation';
import { authRateLimiter } from '../../middleware/rateLimiter';
import { authenticate } from '../../middleware/authenticate';

const router = Router();
const controller = new AuthController();

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SignupDto'
 */
router.post('/signup', authRateLimiter, validate(signupSchema), controller.signup);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginDto'
 */
router.post('/login', authRateLimiter, validate(loginSchema), controller.login);

router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);
router.post('/verify-email', validate(verifyEmailSchema), controller.verifyEmail);
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', authRateLimiter, validate(resetPasswordSchema), controller.resetPassword);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get current logged in user
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 */
router.get('/me', authenticate, controller.me);

export { router as authRouter };
