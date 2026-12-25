import { randomUUID } from 'node:crypto';
import type { User } from '@prisma/client';
import { env } from '../config/env.js';
import { refreshTokenRepository } from '../repositories/refreshToken.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { generateOpaqueToken, sha256 } from '../utils/crypto.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

export interface ClientContext {
  userAgent?: string;
  ipAddress?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

const refreshExpiry = () => new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

function buildRefreshToken(userId: string, familyId: string) {
  const token = signRefreshToken({ sub: userId, fid: familyId, jti: generateOpaqueToken(24) });
  return { token, tokenHash: sha256(token) };
}

export const tokenService = {
  /** Issues a brand-new token pair that starts a new refresh-token family (used on login/signup). */
  async issueTokens(user: Pick<User, 'id' | 'role'>, ctx: ClientContext): Promise<TokenPair> {
    const familyId = randomUUID();
    const { token, tokenHash } = buildRefreshToken(user.id, familyId);

    await refreshTokenRepository.create({
      tokenHash,
      familyId,
      userId: user.id,
      expiresAt: refreshExpiry(),
      ...ctx,
    });

    return { accessToken: signAccessToken({ sub: user.id, role: user.role }), refreshToken: token };
  },

  /**
   * Rotates a refresh token. If a token that was already rotated is presented again,
   * it has probably been stolen, so the whole family is revoked and the user must log in again.
   */
  async rotate(presentedToken: string, ctx: ClientContext, getUser: (id: string) => Promise<User | null>) {
    let payload;
    try {
      payload = verifyRefreshToken(presentedToken);
    } catch {
      throw ApiError.unauthorized('Invalid or expired session', 'INVALID_REFRESH_TOKEN');
    }

    const stored = await refreshTokenRepository.findByHash(sha256(presentedToken));
    if (!stored || stored.userId !== payload.sub) {
      throw ApiError.unauthorized('Invalid or expired session', 'INVALID_REFRESH_TOKEN');
    }

    if (stored.revokedAt) {
      await refreshTokenRepository.revokeFamily(stored.familyId);
      throw ApiError.unauthorized('Session is no longer valid, please log in again', 'REFRESH_TOKEN_REUSED');
    }

    if (stored.expiresAt < new Date()) {
      throw ApiError.unauthorized('Session expired, please log in again', 'INVALID_REFRESH_TOKEN');
    }

    const user = await getUser(stored.userId);
    if (!user || !user.isActive) {
      await refreshTokenRepository.revokeFamily(stored.familyId);
      throw ApiError.unauthorized('Account is not available', 'INVALID_REFRESH_TOKEN');
    }

    const { token, tokenHash } = buildRefreshToken(user.id, stored.familyId);
    await refreshTokenRepository.rotate(stored.id, {
      tokenHash,
      familyId: stored.familyId,
      userId: user.id,
      expiresAt: refreshExpiry(),
      ...ctx,
    });

    return {
      user,
      tokens: { accessToken: signAccessToken({ sub: user.id, role: user.role }), refreshToken: token },
    };
  },

  async revoke(presentedToken: string): Promise<void> {
    const stored = await refreshTokenRepository.findByHash(sha256(presentedToken));
    if (stored) await refreshTokenRepository.revoke(stored.id);
  },

  revokeAllForUser(userId: string) {
    return refreshTokenRepository.revokeAllForUser(userId);
  },
};
