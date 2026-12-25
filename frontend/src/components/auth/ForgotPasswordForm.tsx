"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Link } from "@/i18n/navigation";
import { authApi } from "@/lib/auth-api";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/validation";
import { AuthCard } from "./AuthCard";
import { useErrorMessage } from "./useErrorMessage";

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const tv = useTranslations("Auth.validation");
  const toMessage = useErrorMessage();
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema(tv)) });

  const onSubmit = handleSubmit(async ({ email }) => {
    setError(null);
    try {
      await authApi.forgotPassword(email);
      setSentTo(email);
    } catch (err) {
      setError(toMessage(err));
    }
  });

  const backLink = (
    <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-sakura-600 hover:text-sakura-700">
      <ArrowLeft className="size-4" />
      {t("forgot.backToLogin")}
    </Link>
  );

  if (sentTo) {
    return (
      <AuthCard title={t("forgot.sentTitle")} footer={backLink}>
        <div className="flex flex-col items-center rounded-2xl bg-sakura-50 px-6 py-8 text-center ring-1 ring-sakura-100">
          <span className="flex size-12 items-center justify-center rounded-full bg-white text-sakura-600 shadow-sm">
            <MailCheck className="size-6" />
          </span>
          <p className="mt-4 text-sm leading-6 text-ink-600">{t("forgot.sentBody", { email: sentTo })}</p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("forgot.title")} subtitle={t("forgot.subtitle")} footer={backLink}>
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {error && <Alert>{error}</Alert>}
        <FormField
          label={t("fields.email")}
          type="email"
          autoComplete="email"
          placeholder={t("placeholders.email")}
          error={errors.email?.message}
          {...register("email")}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {t("forgot.submit")}
        </Button>
      </form>
    </AuthCard>
  );
}
