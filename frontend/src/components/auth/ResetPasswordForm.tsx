"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/Alert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Link, useRouter } from "@/i18n/navigation";
import { authApi } from "@/lib/auth-api";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/validation";
import { AuthCard } from "./AuthCard";
import { useErrorMessage } from "./useErrorMessage";

export function ResetPasswordForm() {
  const t = useTranslations("Auth");
  const tv = useTranslations("Auth.validation");
  const token = useSearchParams().get("token");
  const router = useRouter();
  const toMessage = useErrorMessage();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema(tv)) });

  const onSubmit = handleSubmit(async ({ password }) => {
    if (!token) return;
    setError(null);
    try {
      await authApi.resetPassword(token, password);
      router.replace("/login?reset=success");
    } catch (err) {
      setError(toMessage(err));
    }
  });

  if (!token) {
    return (
      <AuthCard title={t("reset.title")}>
        <Alert>{t("reset.missingToken")}</Alert>
        <Link href="/forgot-password" className={buttonClasses("primary", "lg", "mt-6 w-full")}>
          {t("reset.requestNew")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t("reset.title")}
      subtitle={t("reset.subtitle")}
      footer={
        <Link href="/forgot-password" className="font-semibold text-sakura-600 hover:text-sakura-700">
          {t("reset.requestNew")}
        </Link>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {error && <Alert>{error}</Alert>}
        <FormField
          label={t("fields.newPassword")}
          type="password"
          autoComplete="new-password"
          hint={t("passwordHint")}
          error={errors.password?.message}
          {...register("password")}
        />
        <FormField
          label={t("fields.confirmPassword")}
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {t("reset.submit")}
        </Button>
      </form>
    </AuthCard>
  );
}
