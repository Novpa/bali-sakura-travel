import type { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';
import type { ClientContext } from '../services/token.service.js';
import { clearRefreshCookie, REFRESH_COOKIE_NAME, setRefreshCookie } from '../utils/cookies.js';

const clientContext = (req: Request): ClientContext => ({
  userAgent: req.get('user-agent')?.slice(0, 255),
  ipAddress: req.ip,
});

export const authController = {
  async signup(req: Request, res: Response) {
    const { user, tokens } = await authService.signup(req.body, clientContext(req));
    setRefreshCookie(res, tokens.refreshToken);
    res.status(201).json({ success: true, data: { user, accessToken: tokens.accessToken } });
  },

  async login(req: Request, res: Response) {
    const { user, tokens } = await authService.login(req.body, clientContext(req));
    setRefreshCookie(res, tokens.refreshToken);
    res.json({ success: true, data: { user, accessToken: tokens.accessToken } });
  },

  async refresh(req: Request, res: Response) {
    try {
      const { user, tokens } = await authService.refresh(req.cookies[REFRESH_COOKIE_NAME], clientContext(req));
      setRefreshCookie(res, tokens.refreshToken);
      res.json({ success: true, data: { user, accessToken: tokens.accessToken } });
    } catch (err) {
      clearRefreshCookie(res);
      throw err;
    }
  },

  async logout(req: Request, res: Response) {
    await authService.logout(req.cookies[REFRESH_COOKIE_NAME]);
    clearRefreshCookie(res);
    res.json({ success: true, data: { message: 'Logged out' } });
  },

  async logoutAll(req: Request, res: Response) {
    await authService.logoutAll(req.user!.id);
    clearRefreshCookie(res);
    res.json({ success: true, data: { message: 'Logged out from all devices' } });
  },

  async forgotPassword(req: Request, res: Response) {
    await authService.forgotPassword(req.body);
    res.json({
      success: true,
      data: { message: 'If an account exists for that email, a password reset link has been sent.' },
    });
  },

  async resetPassword(req: Request, res: Response) {
    await authService.resetPassword(req.body);
    res.json({ success: true, data: { message: 'Your password has been reset. Please log in.' } });
  },

  async me(req: Request, res: Response) {
    const user = await authService.getCurrentUser(req.user!.id);
    res.json({ success: true, data: { user } });
  },
};
