import { User, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export class AuthRepository {
  async createUser(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data });
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email, deletedAt: null },
    });
  }

  async findUserByUsername(username: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { username, deletedAt: null },
    });
  }

  async findUserById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id, deletedAt: null },
    });
  }

  async updateUser(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  async createSession(data: Prisma.SessionCreateInput) {
    return prisma.session.create({ data });
  }

  async findSessionByToken(refreshToken: string) {
    return prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });
  }

  async invalidateSession(refreshToken: string) {
    return prisma.session.update({
      where: { refreshToken },
      data: { isValid: false },
    });
  }

  async invalidateAllUserSessions(userId: string) {
    return prisma.session.updateMany({
      where: { userId },
      data: { isValid: false },
    });
  }

  async deleteExpiredSessions() {
    return prisma.session.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          { isValid: false }
        ]
      }
    });
  }
}
