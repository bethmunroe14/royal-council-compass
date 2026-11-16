import type { ReactNode } from "react";
import { AlertTriangle, Info, PlugZap } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  info: { cls: "border-tone-turquoise/30 bg-tone-turquoise-soft text-tone-turquoise", icon: Info },
  warning: { cls: "border-warning/30 bg-warning-soft text-warning", icon: AlertTriangle },
  danger: { cls: "border-destructive/30 bg-danger-soft text-destructive", icon: AlertTriangle },
  "not-connected": { cls: "border-tone-purple/25 bg-tone-purple-soft text-tone-purple", icon: PlugZap },
} as const;

export function Notice({
  variant = "info",
  title,
  children,
  className,
  role,
}: {
  variant?: keyof typeof VARIANTS;
  title: string;
  children?: ReactNode;
  className?: string;
  role?: "status" | "alert";
}) {
  const v = VARIANTS[variant];
  const Icon = v.icon;
  return (
    <div role={role} className={cn("flex gap-3 rounded-2xl border p-4", v.cls, className)}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0 text-sm">
        <p className="font-bold">{title}</p>
        {children && <div className="mt-1 text-foreground/85">{children}</div>}
      </div>
    </div>
  );
}
