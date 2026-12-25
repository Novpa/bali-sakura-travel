"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { useAuth } from "@/context/AuthProvider";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/api";
import { signupSchema, type SignupValues } from "@/lib/validation";
import { AuthCard } from "./AuthCard";
import { useErrorMessage } from "./useErrorMessage";

export function SignupForm() {
  const t = useTranslations("Auth");
  const tv = useTranslations("Auth.validation");
  const locale = useLocale() as "en" | "ja";
  const { signup } = useAuth();
  const router = useRouter();
  const toMessage = useErrorMessage();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({ resolver: zodResolver(signupSchema(tv)) });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await signup({ ...values, preferredLocale: locale });
      router.replace("/account");
    } catch (err) {
      if (err instanceof ApiError && err.code === "CONFLICT") {
        setFieldError("email", { message: err.message });
        return;
      }
      setError(toMessage(err));
    }
  });

  return (
    <AuthCard
      title={t("signup.title")}
      subtitle={t("signup.subtitle")}
      footer={
        <>
          {t("signup.hasAccount")}{" "}
          <Link href="/login" className="font-semibold text-sakura-600 hover:text-sakura-700">
            {t("signup.loginLink")}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {error && <Alert>{error}</Alert>}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            label={t("fields.firstName")}
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <FormField
            label={t("fields.lastName")}
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>

        <FormField
          label={t("fields.email")}
          type="email"
          autoComplete="email"
          placeholder={t("placeholders.email")}
          error={errors.email?.message}
          {...register("email")}
        />

        <FormField
          label={t("fields.password")}
          type="password"
          autoComplete="new-password"
          hint={t("passwordHint")}
          error={errors.password?.message}
          {...register("password")}
        />

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {t("signup.submit")}
        </Button>

        <p className="text-center text-xs leading-5 text-ink-400">{t("signup.terms")}</p>
      </form>
    </AuthCard>
  );
}
