import type { User } from '@prisma/client';
import { env } from '../config/env.js';
import { sendMail } from '../lib/mailer.js';
import { passwordResetTokenRepository } from '../repositories/passwordResetToken.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { passwordResetEmail } from '../templates/passwordReset.email.js';
import { ApiError } from '../utils/ApiError.js';
import { generateOpaqueToken, hashPassword, hashPasswordSync, sha256, verifyPassword } from '../utils/crypto.js';
import type {
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  SignupInput,
} from '../validators/auth.validator.js';
import { tokenService, type ClientContext } from './token.service.js';

export type PublicUser = Omit<User, 'passwordHash'>;

export const toPublicUser = ({ passwordHash: _passwordHash, ...user }: User): PublicUser => user;

// Used to keep login timing similar whether or not the email exists.
const DUMMY_HASH = hashPasswordSync('timing-safe-dummy-password');

export const authService = {
  async signup(input: SignupInput, ctx: ClientContext) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw ApiError.conflict('An account with this email already exists');

    const user = await userRepository.create({
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      preferredLocale: input.preferredLocale,
      passwordHash: await hashPassword(input.password),
      role: 'CUSTOMER',
      lastLoginAt: new Date(),
    });

    const tokens = await tokenService.issueTokens(user, ctx);
    return { user: toPublicUser(user), tokens };
  },

  async login(input: LoginInput, ctx: ClientContext) {
    const user = await userRepository.findByEmail(input.email);
    const passwordOk = await verifyPassword(input.password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !passwordOk) {
      throw ApiError.unauthorized('Incorrect email or password', 'INVALID_CREDENTIALS');
    }
    if (!user.isActive) {
      throw new ApiError(403, 'This account has been deactivated', 'ACCOUNT_DISABLED');
    }

    const updated = await userRepository.update(user.id, { lastLoginAt: new Date() });
    const tokens = await tokenService.issueTokens(updated, ctx);
    return { user: toPublicUser(updated), tokens };
  },

  async refresh(refreshToken: string | undefined, ctx: ClientContext) {
    if (!refreshToken) throw ApiError.unauthorized('No active session', 'INVALID_REFRESH_TOKEN');
    const { user, tokens } = await tokenService.rotate(refreshToken, ctx, userRepository.findById);
    return { user: toPublicUser(user), tokens };
  },

  async logout(refreshToken: string | undefined) {
    if (refreshToken) await tokenService.revoke(refreshToken);
  },

  async logoutAll(userId: string) {
    await tokenService.revokeAllForUser(userId);
  },

  /** Always resolves without revealing whether the email is registered. */
  async forgotPassword({ email }: ForgotPasswordInput) {
    const user = await userRepository.findByEmail(email);
    if (!user || !user.isActive) return;

    const token = generateOpaqueToken(32);
    const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_TTL_MINUTES * 60 * 1000);
    await passwordResetTokenRepository.createForUser(user.id, sha256(token), expiresAt);

    const localePrefix = user.preferredLocale === 'en' ? '' : `/${user.preferredLocale}`;
    const resetUrl = `${env.FRONTEND_URL}${localePrefix}/reset-password?token=${encodeURIComponent(token)}`;

    await sendMail(
      passwordResetEmail({
        to: user.email,
        firstName: user.firstName,
        resetUrl,
        expiresInMinutes: env.PASSWORD_RESET_TTL_MINUTES,
      }),
    );
  },

  async resetPassword({ token, password }: ResetPasswordInput) {
    const stored = await passwordResetTokenRepository.findByHash(sha256(token));
    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      throw ApiError.badRequest('This reset link is invalid or has expired');
    }

    await passwordResetTokenRepository.consume(stored.id, stored.userId, await hashPassword(password));
  },

  async getCurrentUser(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    return toPublicUser(user);
  },
};
