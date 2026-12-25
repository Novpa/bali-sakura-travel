import rateLimit from 'express-rate-limit';

const rateLimitBody = (message: string) => ({
  success: false,
  error: { code: 'TOO_MANY_REQUESTS', message },
});

/** Login / signup brute-force protection. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: rateLimitBody('Too many attempts, please try again in a few minutes'),
});

/** Stricter limit for endpoints that send email. */
export const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: rateLimitBody('Too many requests, please try again later'),
});
