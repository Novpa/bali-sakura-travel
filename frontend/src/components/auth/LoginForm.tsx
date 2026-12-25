"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { useAuth } from "@/context/AuthProvider";
import { Link, useRouter } from "@/i18n/navigation";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { AuthCard } from "./AuthCard";
import { safeNextPath, useErrorMessage } from "./useErrorMessage";

export function LoginForm() {
  const t = useTranslations("Auth");
  const tv = useTranslations("Auth.validation");
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const toMessage = useErrorMessage();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema(tv)) });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setError(null);
    try {
      const user = await login(email, password);
      const next = safeNextPath(searchParams.get("next"));
      router.replace(next ?? (user.role === "SUPER_ADMIN" ? "/admin" : "/account"));
    } catch (err) {
      setError(toMessage(err));
    }
  });

  return (
    <AuthCard
      title={t("login.title")}
      subtitle={t("login.subtitle")}
      footer={
        <>
          {t("login.noAccount")}{" "}
          <Link href="/signup" className="font-semibold text-sakura-600 hover:text-sakura-700">
            {t("login.signupLink")}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {searchParams.get("reset") === "success" && <Alert variant="success">{t("login.resetSuccess")}</Alert>}
        {error && <Alert>{error}</Alert>}

        <FormField
          label={t("fields.email")}
          type="email"
          autoComplete="email"
          placeholder={t("placeholders.email")}
          error={errors.email?.message}
          {...register("email")}
        />

        <div>
          <FormField
            label={t("fields.password")}
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="mt-2 text-right">
            <Link href="/forgot-password" className="text-sm font-medium text-sakura-600 hover:text-sakura-700">
              {t("login.forgot")}
            </Link>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {t("login.submit")}
        </Button>
      </form>
    </AuthCard>
  );
}
