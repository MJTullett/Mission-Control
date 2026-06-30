"use client";

import { Eye, EyeOff } from "@/components/icons";
import { useMetricPrivacy } from "@/context/metric-privacy-context";
import { cn } from "@/lib/utils";

export function MetricPrivacyToolbar() {
  const { allHidden, hideAll, showAll, isHydrated } = useMetricPrivacy();

  if (!isHydrated) return null;

  return (
    <button
      type="button"
      onClick={allHidden ? showAll : hideAll}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-sm font-medium text-muted ring-1 ring-border transition-colors",
        "hover:bg-surface-elevated hover:text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
      )}
    >
      {allHidden ? (
        <>
          <Eye className="h-4 w-4" />
          Show All
        </>
      ) : (
        <>
          <EyeOff className="h-4 w-4" />
          Hide All
        </>
      )}
    </button>
  );
}
