"use client";

import { LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { buttonClasses } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { Link, useRouter } from "@/i18n/navigation";

const navItems = ["destinations", "tours", "experiences", "about"] as const;

export function Header() {
  const t = useTranslations("Nav");
  const { user, status, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.push("/");
  };

  const accountHref = user?.role === "SUPER_ADMIN" ? "/admin" : "/account";

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {navItems.map((key) => (
            <Link
              key={key}
              href={`/#${key}`}
              className="rounded-full px-4 py-2 text-sm font-medium text-ink-600 transition hover:bg-sakura-50 hover:text-sakura-700"
            >
              {t(key)}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {status === "loading" ? (
            <div className="h-9 w-40 animate-pulse rounded-full bg-ink-100" />
          ) : user ? (
            <>
              <Link href={accountHref} className={buttonClasses("ghost", "sm")}>
                {user.role === "SUPER_ADMIN" ? <LayoutDashboard className="size-4" /> : <UserRound className="size-4" />}
                {user.role === "SUPER_ADMIN" ? t("admin") : user.firstName}
              </Link>
              <button onClick={handleLogout} className={buttonClasses("secondary", "sm")}>
                <LogOut className="size-4" />
                {t("logout")}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonClasses("ghost", "sm")}>
                {t("login")}
              </Link>
              <Link href="/signup" className={buttonClasses("primary", "sm")}>
                {t("signup")}
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-full p-2 text-ink-700 hover:bg-ink-50 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? t("closeMenu") : t("openMenu")}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink-100 bg-white px-4 pb-6 pt-3 md:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {navItems.map((key) => (
              <Link
                key={key}
                href={`/#${key}`}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-sakura-50"
              >
                {t(key)}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            {user ? (
              <>
                <Link href={accountHref} onClick={() => setOpen(false)} className={buttonClasses("secondary", "md")}>
                  {user.role === "SUPER_ADMIN" ? t("admin") : t("account")}
                </Link>
                <button onClick={handleLogout} className={buttonClasses("ghost", "md")}>
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className={buttonClasses("secondary", "md")}>
                  {t("login")}
                </Link>
                <Link href="/signup" onClick={() => setOpen(false)} className={buttonClasses("primary", "md")}>
                  {t("signup")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
