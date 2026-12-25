import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

export const adminRouter = Router();

// Every admin route requires a SUPER_ADMIN access token.
adminRouter.use(authenticate, authorize('SUPER_ADMIN'));

// Placeholder until content management (tours, destinations, etc.) is built.
adminRouter.get('/ping', (req, res) => {
  res.json({ success: true, data: { message: 'Admin access granted', userId: req.user!.id } });
});
