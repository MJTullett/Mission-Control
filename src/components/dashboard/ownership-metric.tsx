import { formatCurrency, formatOwnership } from "@/lib/format";

interface OwnershipMetricProps {
  label: string;
  fullValue: number;
  userValue: number;
  ownershipPercentage: number;
  suffix?: string;
}

export function OwnershipMetric({
  label,
  fullValue,
  userValue,
  ownershipPercentage,
  suffix = "",
}: OwnershipMetricProps) {
  return (
    <div className="rounded-lg bg-surface-elevated px-3 py-2.5 ring-1 ring-border">
      <p className="text-xs font-medium text-muted">{label}</p>
      <div className="mt-1.5 space-y-0.5 text-sm">
        <p className="text-foreground">
          <span className="text-muted">Full: </span>
          {formatCurrency(fullValue)}
          {suffix}
        </p>
        <p className="text-xs text-muted">Ownership: {formatOwnership(ownershipPercentage)}</p>
        <p className="font-medium text-emerald-400">
          <span className="font-normal text-muted">Your share: </span>
          {formatCurrency(userValue)}
          {suffix}
        </p>
      </div>
    </div>
  );
}
