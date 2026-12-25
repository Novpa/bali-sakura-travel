import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SakuraIcon } from "./SakuraIcon";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  const t = useTranslations("Brand");
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label={`${t("name")} ${t("tagline")}`}>
      <span className={inverted ? "text-white" : "text-sakura-500"}>
        <SakuraIcon className="size-8 transition-transform duration-500 group-hover:rotate-[72deg]" />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-lg font-semibold tracking-tight ${inverted ? "text-white" : "text-ink-900"}`}>
          {t("name")}
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.3em] ${inverted ? "text-sakura-100" : "text-sakura-600"}`}
        >
          {t("tagline")}
        </span>
      </span>
    </Link>
  );
}
