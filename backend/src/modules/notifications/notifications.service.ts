import { prisma } from '../../config/database';
import { NotificationType } from '@prisma/client';
import { emitToUser } from '../../sockets';

export class NotificationService {
  async getNotifications(userId: string, query: any) {
    const { page = 1, limit = 20, unreadOnly = false } = query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { userId };
    if (unreadOnly === 'true') {
      where.isRead = false;
    }

    const [total, notifications] = await Promise.all([
      prisma.notification.count({ where }),
      prisma.notification.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { total, notifications };
  }

  async markAsRead(id: string, userId: string) {
    return prisma.notification.update({
      where: { id, userId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async createNotification(params: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    metadata?: any;
  }) {
    const notification = await prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        title: params.title,
        message: params.message,
        metadata: params.metadata || {},
      },
    });

    // Emit via socket
    emitToUser(params.userId, 'notification:received', notification);

    return notification;
  }
}
