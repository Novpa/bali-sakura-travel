import { HeartHandshake, MessagesSquare, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { SakuraIcon } from "@/components/brand/SakuraIcon";
import { buttonClasses } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";

const features = [
  { key: "support", icon: MessagesSquare },
  { key: "curated", icon: HeartHandshake },
  { key: "safe", icon: ShieldCheck },
] as const;

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("Home");

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-sakura-50 via-white to-white">
        <Petals />
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:px-8 lg:pb-32 lg:pt-28">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-sakura-700 ring-1 ring-sakura-100">
              <SakuraIcon className="size-4 text-sakura-500" />
              {t("eyebrow")}
            </p>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-tight tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              {t("title")}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-600">{t("subtitle")}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className={buttonClasses("primary", "lg")}>
                {t("primaryCta")}
              </Link>
              <Link href="/#tours" className={buttonClasses("secondary", "lg")}>
                {t("secondaryCta")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map(({ key, icon: Icon }) => (
            <div key={key} className="rounded-2xl border border-ink-100 bg-white p-8 shadow-sm transition hover:shadow-md">
              <span className="flex size-11 items-center justify-center rounded-xl bg-sakura-50 text-sakura-600">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-ink-900">{t(`features.${key}.title`)}</h2>
              <p className="mt-2 text-sm leading-6 text-ink-500">{t(`features.${key}.body`)}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Petals() {
  const petals = [
    "right-[8%] top-16 size-24 rotate-12 opacity-20",
    "right-[28%] top-48 size-10 -rotate-12 opacity-25",
    "right-[14%] bottom-16 size-16 rotate-45 opacity-15",
    "left-[55%] top-10 size-8 rotate-6 opacity-20",
  ];
  return (
    <div className="pointer-events-none absolute inset-0 hidden text-sakura-400 lg:block" aria-hidden>
      {petals.map((cls) => (
        <SakuraIcon key={cls} className={`absolute ${cls}`} />
      ))}
    </div>
  );
}
