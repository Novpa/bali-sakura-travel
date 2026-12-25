import type { RequestHandler } from 'express';
import { z, type ZodType } from 'zod';
import { ApiError } from '../utils/ApiError.js';

/** Validates and replaces `req.body` with the parsed (trimmed, defaulted) value. */
export const validateBody =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      throw ApiError.badRequest('Validation failed', z.flattenError(result.error).fieldErrors);
    }
    req.body = result.data;
    next();
  };
