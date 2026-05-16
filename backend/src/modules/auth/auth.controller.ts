import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AuthService } from './auth.service';
import { sendSuccess, sendCreated } from '../../utils/response';
import { MESSAGES, HTTP_STATUS } from '../../constants';
import { env } from '../../config/env';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  signup = asyncHandler(async (req: Request, res: Response) => {
    const { user, accessToken, refreshToken } = await this.authService.signup(
      req.body,
      req.ip,
      req.headers['user-agent']
    );

    // Set secure cookie for refresh token
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    sendCreated(res, { user, accessToken }, MESSAGES.SIGNUP_SUCCESS);
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { user, accessToken, refreshToken } = await this.authService.login(
      req.body,
      req.ip,
      req.headers['user-agent']
    );

    // Set secure cookie for refresh token
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    sendSuccess(res, { user, accessToken }, MESSAGES.LOGIN_SUCCESS);
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    const { accessToken } = await this.authService.refresh(refreshToken);
    sendSuccess(res, { accessToken }, MESSAGES.TOKEN_REFRESHED);
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }
    res.clearCookie('refreshToken');
    sendSuccess(res, null, MESSAGES.LOGOUT_SUCCESS);
  });

  verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.verifyEmail(req.body);
    sendSuccess(res, result, MESSAGES.EMAIL_VERIFIED);
  });

  forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    await this.authService.forgotPassword(req.body);
    sendSuccess(res, null, MESSAGES.PASSWORD_RESET_EMAIL);
  });

  resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.resetPassword(req.body);
    sendSuccess(res, result, MESSAGES.PASSWORD_RESET_SUCCESS);
  });

  me = asyncHandler(async (req: any, res: Response) => {
    sendSuccess(res, { user: req.user }, MESSAGES.PROFILE_FETCHED);
  });
}
