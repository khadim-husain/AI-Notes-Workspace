import { Response } from 'express';
import asyncHandler from 'express-async-handler';
import { NotificationService } from './notifications.service';
import { sendSuccess, buildPaginationMeta } from '../../utils/response';
import { MESSAGES } from '../../constants';
import { AuthenticatedRequest } from '../../types';

export class NotificationController {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  getNotifications = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { total, notifications } = await this.notificationService.getNotifications(req.user!.id, req.query);
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    sendSuccess(
      res,
      notifications,
      MESSAGES.FETCH_SUCCESS,
      200,
      buildPaginationMeta(total, page, limit)
    );
  });

  markAsRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.notificationService.markAsRead(req.params.id as string, req.user!.id);
    sendSuccess(res, result, MESSAGES.PROFILE_UPDATED);
  });

  markAllAsRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await this.notificationService.markAllAsRead(req.user!.id);
    sendSuccess(res, null, MESSAGES.PROFILE_UPDATED);
  });
}
