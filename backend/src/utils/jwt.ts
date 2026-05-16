import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtPayload } from '../types';
import { Role } from '@prisma/client';

export const generateAccessToken = (
  userId: string,
  email: string,
  role: Role,
): string => {
  return jwt.sign(
    { userId, email, role, type: 'access' } as JwtPayload,
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions,
  );
};

export const generateRefreshToken = (
  userId: string,
  email: string,
  role: Role,
): string => {
  return jwt.sign(
    { userId, email, role, type: 'refresh' } as JwtPayload,
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions,
  );
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;
};

export const generateVerifyToken = (userId: string): string => {
  return jwt.sign({ userId, type: 'verify' }, env.JWT_SECRET, {
    expiresIn: '24h',
  } as jwt.SignOptions);
};

export const generateResetToken = (userId: string): string => {
  return jwt.sign({ userId, type: 'reset' }, env.JWT_SECRET, {
    expiresIn: '1h',
  } as jwt.SignOptions);
};

export const decodeToken = (token: string): JwtPayload | null => {
  try {
    return jwt.decode(token) as JwtPayload;
  } catch {
    return null;
  }
};
