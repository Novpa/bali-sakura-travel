"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { ApiError } from "@/lib/api";

/** Turns a thrown error into a user-facing message. */
export function useErrorMessage() {
  const t = useTranslations("Auth.errors");
  return useCallback(
    (err: unknown) => {
      if (err instanceof ApiError) return err.message;
      if (err instanceof TypeError) return t("network");
      return t("generic");
    },
    [t],
  );
}

/** Only allow same-site relative redirects (prevents open redirects via ?next=). */
export function safeNextPath(next: string | null): string | null {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}
