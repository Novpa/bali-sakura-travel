import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale(use(params).locale);
  const t = useTranslations("Admin");
  return (
    <RequireAuth roles={["SUPER_ADMIN"]}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-ink-900">{t("title")}</h1>
        <p className="mt-2 text-ink-500">{t("subtitle")}</p>
        <div className="mt-10 rounded-2xl border border-dashed border-sakura-200 bg-sakura-50/50 p-12 text-center text-sm text-ink-500">
          {t("comingSoon")}
        </div>
      </div>
    </RequireAuth>
  );
}
