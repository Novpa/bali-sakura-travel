import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;

export const hashPassword = (password: string) => bcrypt.hash(password, BCRYPT_ROUNDS);

export const hashPasswordSync = (password: string) => bcrypt.hashSync(password, BCRYPT_ROUNDS);

export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

/** Opaque tokens (refresh, password reset) are stored as SHA-256 hashes, never in plain text. */
export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export const generateOpaqueToken = (bytes = 48) => randomBytes(bytes).toString('base64url');
