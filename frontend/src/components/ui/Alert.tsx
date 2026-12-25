import { clsx } from "clsx";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

interface AlertProps {
  variant?: "error" | "success";
  children: ReactNode;
}

export function Alert({ variant = "error", children }: AlertProps) {
  const Icon = variant === "error" ? AlertCircle : CheckCircle2;
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={clsx(
        "flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm",
        variant === "error" ? "bg-red-50 text-red-700 ring-1 ring-red-100" : "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
