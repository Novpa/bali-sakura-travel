import type { PasswordResetToken } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

export const passwordResetTokenRepository = {
  /** Only one active reset link per user: older unused links are invalidated. */
  async createForUser(userId: string, tokenHash: string, expiresAt: Date): Promise<PasswordResetToken> {
    return prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: new Date() },
      });
      return tx.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } });
    });
  },

  findByHash(tokenHash: string): Promise<PasswordResetToken | null> {
    return prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  },

  /** Marks the token used, updates the password, and signs the user out everywhere. */
  async consume(tokenId: string, userId: string, passwordHash: string): Promise<void> {
    await prisma.$transaction([
      prisma.passwordResetToken.update({ where: { id: tokenId }, data: { usedAt: new Date() } }),
      prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
      prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
  },
};
