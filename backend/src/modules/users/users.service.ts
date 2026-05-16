import { prisma } from '../../config/database';
import { UpdateUserDto, ChangePasswordDto } from './users.validation';
import { NotFoundError, BadRequestError, ConflictError } from '../../utils/errors';
import { hashPassword, comparePassword } from '../../utils/password';
import { MESSAGES } from '../../constants';

export class UserService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        role: true,
        isVerified: true,
        createdAt: true,
        workspace: true,
      }
    });

    if (!user) throw new NotFoundError(MESSAGES.USER_NOT_FOUND);
    return user;
  }

  async updateProfile(userId: string, data: UpdateUserDto) {
    if (data.username) {
      const existing = await prisma.user.findFirst({
        where: { username: data.username, id: { not: userId }, deletedAt: null }
      });
      if (existing) throw new ConflictError(MESSAGES.USERNAME_TAKEN);
    }

    return prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
      }
    });
  }

  async changePassword(userId: string, data: ChangePasswordDto) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError(MESSAGES.USER_NOT_FOUND);

    const isMatch = await comparePassword(data.currentPassword, user.password);
    if (!isMatch) throw new BadRequestError('Current password is incorrect');

    const hashedPassword = await hashPassword(data.newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });
  }

  async deleteAccount(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { deletedAt: new Date(), isActive: false }
    });
  }
}
