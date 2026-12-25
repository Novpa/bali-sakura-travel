import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { SakuraIcon } from "@/components/brand/SakuraIcon";

export default function AuthLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  setRequestLocale(use(params).locale);
  const t = useTranslations("Auth");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-sakura-500 via-sakura-600 to-sakura-800 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 text-white" aria-hidden>
          <SakuraIcon className="absolute -right-16 -top-16 size-80 rotate-12 opacity-10" />
          <SakuraIcon className="absolute bottom-24 left-10 size-24 -rotate-12 opacity-15" />
          <SakuraIcon className="absolute bottom-10 right-24 size-14 rotate-45 opacity-20" />
        </div>
        <Logo inverted />
        <div className="relative max-w-md">
          <h2 className="font-display text-4xl font-semibold leading-tight text-white">{t("panelTitle")}</h2>
          <p className="mt-4 text-base leading-7 text-sakura-50/90">{t("panelBody")}</p>
        </div>
      </aside>

      <div className="flex flex-col px-4 py-8 sm:px-6 lg:px-16">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center py-12">{children}</div>
      </div>
    </div>
  );
}
