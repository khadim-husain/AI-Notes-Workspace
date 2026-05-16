import { Role } from '@prisma/client';
import { AuthRepository } from './auth.repository';
import { 
  SignupDto, 
  LoginDto, 
  ForgotPasswordDto, 
  ResetPasswordDto, 
  VerifyEmailDto 
} from './auth.validation';
import { 
  ConflictError, 
  UnauthorizedError, 
  BadRequestError, 
  NotFoundError 
} from '../../utils/errors';
import { hashPassword, comparePassword } from '../../utils/password';
import { 
  generateAccessToken, 
  generateRefreshToken, 
  verifyRefreshToken,
  generateVerifyToken,
  generateResetToken
} from '../../utils/jwt';
import { sendVerificationEmail, sendPasswordResetEmail } from '../../utils/email';
import { MESSAGES } from '../../constants';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';

export class AuthService {
  private authRepository: AuthRepository;

  constructor() {
    this.authRepository = new AuthRepository();
  }

  async signup(data: SignupDto, ipAddress?: string, userAgent?: string) {
    const existingEmail = await this.authRepository.findUserByEmail(data.email);
    if (existingEmail) throw new ConflictError(MESSAGES.EMAIL_ALREADY_EXISTS);

    const existingUsername = await this.authRepository.findUserByUsername(data.username);
    if (existingUsername) throw new ConflictError(MESSAGES.USERNAME_TAKEN);

    const hashedPassword = await hashPassword(data.password);
    
    const user = await this.authRepository.createUser({
      email: data.email,
      username: data.username,
      password: hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      workspace: {
        create: {
          name: `${data.firstName}'s Workspace`,
          slug: `${data.username}-workspace-${Math.floor(Math.random() * 1000)}`,
        }
      }
    });

    const accessToken = generateAccessToken(user.id, user.email, user.role);
    const refreshToken = generateRefreshToken(user.id, user.email, user.role);

    await this.authRepository.createSession({
      refreshToken,
      ipAddress,
      userAgent,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      user: { connect: { id: user.id } }
    });

    const verifyToken = generateVerifyToken(user.id);
    await this.authRepository.updateUser(user.id, {
      verifyToken,
      verifyTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });

    try {
      await sendVerificationEmail(user.email, user.firstName, verifyToken);
    } catch (error) {
      logger.error('Failed to send verification email during signup', error);
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        isVerified: user.isVerified,
      },
      accessToken,
      refreshToken,
    };
  }

  async login(data: LoginDto, ipAddress?: string, userAgent?: string) {
    const user = await this.authRepository.findUserByEmail(data.email);
    if (!user) throw new UnauthorizedError(MESSAGES.INVALID_CREDENTIALS);

    const isPasswordValid = await comparePassword(data.password, user.password);
    if (!isPasswordValid) throw new UnauthorizedError(MESSAGES.INVALID_CREDENTIALS);

    if (!user.isActive) throw new UnauthorizedError('Your account has been deactivated');

    const accessToken = generateAccessToken(user.id, user.email, user.role);
    const refreshToken = generateRefreshToken(user.id, user.email, user.role);

    // Save session
    await this.authRepository.createSession({
      refreshToken,
      ipAddress,
      userAgent,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      user: { connect: { id: user.id } }
    });

    await this.authRepository.updateUser(user.id, { lastLoginAt: new Date() });

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        isVerified: user.isVerified,
      },
      accessToken,
      refreshToken,
    };
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) throw new UnauthorizedError(MESSAGES.UNAUTHORIZED);

    const session = await this.authRepository.findSessionByToken(refreshToken);
    if (!session || !session.isValid || session.expiresAt < new Date()) {
      throw new UnauthorizedError(MESSAGES.TOKEN_EXPIRED);
    }

    try {
      const decoded = verifyRefreshToken(refreshToken);
      const accessToken = generateAccessToken(session.user.id, session.user.email, session.user.role);
      
      return { accessToken };
    } catch (error) {
      throw new UnauthorizedError(MESSAGES.TOKEN_EXPIRED);
    }
  }

  async logout(refreshToken: string) {
    await this.authRepository.invalidateSession(refreshToken);
  }

  async verifyEmail(data: VerifyEmailDto) {
    const user = await this.authRepository.findUserByEmail(data.token); // This is simplified, usually you'd verify JWT or search by token field
    // In our case verifyToken is stored in DB or encoded in JWT. Let's use JWT.
    
    try {
      // For simplicity, we assume the token is the JWT verify token
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(data.token, env.JWT_SECRET) as { userId: string, type: string };
      
      if (decoded.type !== 'verify') throw new BadRequestError(MESSAGES.INVALID_TOKEN);

      const user = await this.authRepository.findUserById(decoded.userId);
      if (!user || user.verifyToken !== data.token) {
        throw new BadRequestError(MESSAGES.INVALID_TOKEN);
      }

      await this.authRepository.updateUser(user.id, {
        isVerified: true,
        verifyToken: null,
        verifyTokenExpiry: null,
      });

      return { message: MESSAGES.EMAIL_VERIFIED };
    } catch (error) {
      throw new BadRequestError(MESSAGES.INVALID_TOKEN);
    }
  }

  async forgotPassword(data: ForgotPasswordDto) {
    const user = await this.authRepository.findUserByEmail(data.email);
    if (!user) return; // Silent return for security

    const resetToken = generateResetToken(user.id);
    await this.authRepository.updateUser(user.id, {
      resetToken,
      resetTokenExpiry: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 hour
    });

    try {
      await sendPasswordResetEmail(user.email, user.firstName, resetToken);
    } catch (error) {
      logger.error('Failed to send password reset email', error);
    }
  }

  async resetPassword(data: ResetPasswordDto) {
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(data.token, env.JWT_SECRET) as { userId: string, type: string };
      
      if (decoded.type !== 'reset') throw new BadRequestError(MESSAGES.INVALID_TOKEN);

      const user = await this.authRepository.findUserById(decoded.userId);
      if (!user || user.resetToken !== data.token || (user.resetTokenExpiry && user.resetTokenExpiry < new Date())) {
        throw new BadRequestError(MESSAGES.INVALID_TOKEN);
      }

      const hashedPassword = await hashPassword(data.password);
      await this.authRepository.updateUser(user.id, {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      });

      // Invalidate all sessions after password reset
      await this.authRepository.invalidateAllUserSessions(user.id);

      return { message: MESSAGES.PASSWORD_RESET_SUCCESS };
    } catch (error) {
      throw new BadRequestError(MESSAGES.INVALID_TOKEN);
    }
  }
}
