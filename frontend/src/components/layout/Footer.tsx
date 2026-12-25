import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/Logo";
import { Link } from "@/i18n/navigation";

export function Footer({ year }: { year: number }) {
  const t = useTranslations("Footer");
  return (
    <footer className="border-t border-ink-100 bg-ink-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <Logo />
        <div className="flex flex-col gap-3 text-sm text-ink-500 md:flex-row md:items-center md:gap-6">
          <Link href="/" className="hover:text-sakura-700">
            {t("privacy")}
          </Link>
          <Link href="/" className="hover:text-sakura-700">
            {t("terms")}
          </Link>
          <span>{t("rights", { year })}</span>
        </div>
      </div>
    </footer>
  );
}
