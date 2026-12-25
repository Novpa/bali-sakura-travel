import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="w-full max-w-md">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink-900">{title}</h1>
      {subtitle && <p className="mt-2 text-sm leading-6 text-ink-500">{subtitle}</p>}
      <div className="mt-8">{children}</div>
      {footer && <div className="mt-8 text-center text-sm text-ink-500">{footer}</div>}
    </div>
  );
}
