import { cn, formatPersianNumber } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { STAT_CARD_VARIANTS } from "@/lib/constants";

interface StatCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon: LucideIcon;
  trend?: { value: number; isPositive: boolean };
  className?: string;
  variant?: number;
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
  variant = 0,
}: StatCardProps) {
  const displayValue = typeof value === "number" ? formatPersianNumber(value) : value;
  const style = STAT_CARD_VARIANTS[variant % STAT_CARD_VARIANTS.length];

  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-4 elevation-1 transition-shadow hover:elevation-2",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className={cn("text-2xl font-semibold", style.text)}>{displayValue}</p>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
          {trend && (
            <p className={cn("text-xs font-medium", trend.isPositive ? "text-emerald-600" : "text-rose-600")}>
              {trend.isPositive ? "↑" : "↓"} {formatPersianNumber(Math.abs(trend.value))}٪
            </p>
          )}
        </div>
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-lg", style.icon)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
