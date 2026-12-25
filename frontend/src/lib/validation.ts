import { z } from "zod";

type Translate = (key: string) => string;

// Mirrors backend/src/validators/auth.validator.ts; messages are translation keys under Auth.validation.
const email = (t: Translate) =>
  z.string().trim().min(1, t("required")).pipe(z.email(t("email")));

const strongPassword = (t: Translate) =>
  z
    .string()
    .min(8, t("passwordMin"))
    .max(72, t("passwordMax"))
    .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, t("passwordStrength"));

export const loginSchema = (t: Translate) =>
  z.object({
    email: email(t),
    password: z.string().min(1, t("required")),
  });

export const signupSchema = (t: Translate) =>
  z.object({
    firstName: z.string().trim().min(1, t("required")).max(50),
    lastName: z.string().trim().min(1, t("required")).max(50),
    email: email(t),
    password: strongPassword(t),
  });

export const forgotPasswordSchema = (t: Translate) => z.object({ email: email(t) });

export const resetPasswordSchema = (t: Translate) =>
  z
    .object({
      password: strongPassword(t),
      confirmPassword: z.string().min(1, t("required")),
    })
    .refine((v) => v.password === v.confirmPassword, {
      message: t("passwordMatch"),
      path: ["confirmPassword"],
    });

export type LoginValues = z.infer<ReturnType<typeof loginSchema>>;
export type SignupValues = z.infer<ReturnType<typeof signupSchema>>;
export type ForgotPasswordValues = z.infer<ReturnType<typeof forgotPasswordSchema>>;
export type ResetPasswordValues = z.infer<ReturnType<typeof resetPasswordSchema>>;
