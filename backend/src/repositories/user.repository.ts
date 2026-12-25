import type { Prisma, User } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

export const userRepository = {
  findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  },

  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  },

  create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data: { ...data, email: data.email.toLowerCase() } });
  },

  update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return prisma.user.update({ where: { id }, data });
  },
};
