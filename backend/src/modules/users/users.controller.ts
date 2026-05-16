import { Response } from 'express';
import asyncHandler from 'express-async-handler';
import { UserService } from './users.service';
import { sendSuccess } from '../../utils/response';
import { MESSAGES } from '../../constants';
import { AuthenticatedRequest } from '../../types';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.userService.getProfile(req.user!.id);
    sendSuccess(res, result, MESSAGES.PROFILE_FETCHED);
  });

  updateProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.userService.updateProfile(req.user!.id, req.body);
    sendSuccess(res, result, MESSAGES.PROFILE_UPDATED);
  });

  changePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await this.userService.changePassword(req.user!.id, req.body);
    sendSuccess(res, null, MESSAGES.PASSWORD_CHANGED);
  });

  deleteAccount = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await this.userService.deleteAccount(req.user!.id);
    sendSuccess(res, null, 'Account deleted successfully');
  });
}
