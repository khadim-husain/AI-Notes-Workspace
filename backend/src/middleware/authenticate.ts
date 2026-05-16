import { Response, NextFunction } from 'express';
import asyncHandler from 'express-async-handler';
import { prisma } from '../config/database';
import { verifyAccessToken } from '../utils/jwt';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { MESSAGES } from '../constants';
import { AuthenticatedRequest } from '../types';
import { Role } from '@prisma/client';

/**
 * Verify JWT access token and attach user to request.
 */
export const authenticate = asyncHandler(
  async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    let token: string | undefined;

    // Accept token from Authorization header OR cookie
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken as string;
    }

    if (!token) {
      throw new UnauthorizedError(MESSAGES.UNAUTHORIZED);
    }

    const decoded = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId, isActive: true, deletedAt: null },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        isVerified: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError(MESSAGES.UNAUTHORIZED);
    }

    req.user = user;
    next();
  },
);

/**
 * Optional authentication — attaches user if token is present but does not fail.
 */
export const optionalAuthenticate = asyncHandler(
  async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    let token: string | undefined;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken as string;
    }

    if (token) {
      try {
        const decoded = verifyAccessToken(token);
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId, isActive: true },
          select: {
            id: true,
            email: true,
            username: true,
            role: true,
            isVerified: true,
            isActive: true,
          },
        });
        if (user) req.user = user;
      } catch {
        // Silently ignore invalid tokens for optional auth
      }
    }
    next();
  },
);

/**
 * Require email verification to be complete.
 */
export const requireVerified = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void => {
  if (!req.user?.isVerified) {
    throw new ForbiddenError(MESSAGES.EMAIL_NOT_VERIFIED);
  }
  next();
};

/**
 * Role-based access control factory.
 */
export const authorize = (...roles: Role[]) =>
  (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) throw new UnauthorizedError(MESSAGES.UNAUTHORIZED);
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(MESSAGES.FORBIDDEN);
    }
    next();
  };
