import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authLimiter, emailLimiter } from '../middlewares/rateLimit.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from '../validators/auth.validator.js';

export const authRouter = Router();

authRouter.post('/signup', authLimiter, validateBody(signupSchema), authController.signup);
authRouter.post('/login', authLimiter, validateBody(loginSchema), authController.login);
authRouter.post('/refresh', authController.refresh);
authRouter.post('/logout', authController.logout);
authRouter.post('/logout-all', authenticate, authController.logoutAll);
authRouter.post('/forgot-password', emailLimiter, validateBody(forgotPasswordSchema), authController.forgotPassword);
authRouter.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), authController.resetPassword);
authRouter.get('/me', authenticate, authController.me);
