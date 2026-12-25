"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { useRouter } from "@/i18n/navigation";

export function AccountOverview() {
  const t = useTranslations("Account");
  const format = useFormatter();
  const { user, logoutAll } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const handleLogoutAll = async () => {
    setBusy(true);
    await logoutAll();
    router.replace("/login");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sakura-600">{t("title")}</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900">
        {t("greeting", { name: user.firstName })}
      </h1>
      <p className="mt-2 text-ink-500">{t("subtitle")}</p>

      <div className="mt-10 rounded-2xl border border-ink-100 bg-white p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-ink-900">{t("profile")}</h2>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-ink-500">{t("email")}</dt>
            <dd className="mt-1 font-medium text-ink-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-500">{t("memberSince")}</dt>
            <dd className="mt-1 font-medium text-ink-900">
              {format.dateTime(new Date(user.createdAt), { year: "numeric", month: "long", day: "numeric" })}
            </dd>
          </div>
        </dl>
        <div className="mt-8 border-t border-ink-100 pt-6">
          <Button variant="secondary" onClick={handleLogoutAll} loading={busy}>
            {t("logoutAll")}
          </Button>
        </div>
      </div>
    </div>
  );
}
