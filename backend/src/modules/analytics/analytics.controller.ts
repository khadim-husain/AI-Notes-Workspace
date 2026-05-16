import { Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AnalyticsService } from './analytics.service';
import { sendSuccess } from '../../utils/response';
import { MESSAGES } from '../../constants';
import { AuthenticatedRequest } from '../../types';

export class AnalyticsController {
  private analyticsService: AnalyticsService;

  constructor() {
    this.analyticsService = new AnalyticsService();
  }

  getDashboardStats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.analyticsService.getDashboardStats(req.user!.id);
    sendSuccess(res, result, MESSAGES.FETCH_SUCCESS);
  });

  getAIStats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.analyticsService.getAIUsageStats(req.user!.id);
    sendSuccess(res, result, MESSAGES.FETCH_SUCCESS);
  });
}
