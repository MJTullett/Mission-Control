import type { IconComponent } from "@/components/icons";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon: IconComponent;
  trend?: "up" | "down" | "neutral";
  accent?: "emerald" | "blue" | "amber" | "purple" | "rose";
  className?: string;
}

const accentStyles = {
  emerald: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  blue: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
  amber: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  purple: "bg-purple-500/10 text-purple-400 ring-purple-500/20",
  rose: "bg-rose-500/10 text-rose-400 ring-rose-500/20",
};

export function MetricCard({
  label,
  value,
  subtext,
  icon: Icon,
  trend = "neutral",
  accent = "emerald",
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl bg-surface p-5 ring-1 ring-border transition-colors hover:ring-border-subtle",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {subtext && (
            <p
              className={cn(
                "mt-1 text-xs",
                trend === "up" && "text-emerald-400",
                trend === "down" && "text-rose-400",
                trend === "neutral" && "text-muted"
              )}
            >
              {subtext}
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1",
            accentStyles[accent]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
