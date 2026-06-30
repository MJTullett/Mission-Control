"use client";

import type { IconComponent } from "@/components/icons";
import { Eye, EyeOff } from "@/components/icons";
import { useMetricPrivacy } from "@/context/metric-privacy-context";
import {
  METRIC_MASK,
  type DashboardMetricId,
  type MetricMaskType,
} from "@/lib/metric-privacy-storage";
import { cn } from "@/lib/utils";

interface PrivacyMetricCardProps {
  privacyId: DashboardMetricId;
  maskType: MetricMaskType;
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

export function PrivacyMetricCard({
  privacyId,
  maskType,
  label,
  value,
  subtext,
  icon: Icon,
  trend = "neutral",
  accent = "emerald",
  className,
}: PrivacyMetricCardProps) {
  const { isHidden, toggle, isHydrated } = useMetricPrivacy();
  const hidden = isHydrated && isHidden(privacyId);
  const displayValue = hidden ? METRIC_MASK[maskType] : value;

  return (
    <div
      className={cn(
        "relative rounded-xl bg-surface p-5 ring-1 ring-border transition-colors hover:ring-border-subtle",
        className
      )}
    >
      <button
        type="button"
        onClick={() => toggle(privacyId)}
        className="absolute right-3 top-3 rounded-md p-1.5 text-muted transition-all duration-200 hover:scale-110 hover:bg-surface-elevated hover:text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        aria-label={hidden ? `Show ${label}` : `Hide ${label}`}
      >
        {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>

      <div className="flex items-start justify-between gap-3 pr-8">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
          <p
            className={cn(
              "mt-2 truncate text-2xl font-semibold tracking-tight text-foreground",
              hidden && "tracking-widest text-muted"
            )}
          >
            {displayValue}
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
