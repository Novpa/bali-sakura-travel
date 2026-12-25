"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthProvider";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Role } from "@/lib/types";

interface RequireAuthProps {
  roles?: Role[];
  children: ReactNode;
}

/**
 * Client-side guard for UX only — the API enforces authentication and roles on every request.
 */
export function RequireAuth({ roles, children }: RequireAuthProps) {
  const t = useTranslations("Common");
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = !!user && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (status === "authenticated" && !allowed) {
      router.replace("/");
    }
  }, [status, allowed, pathname, router]);

  if (!allowed) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-ink-500">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {t("loading")}
      </div>
    );
  }

  return <>{children}</>;
}
