"use client";

import {
  Building2,
  Calendar,
  TrendingUp,
} from "@/components/icons";
import type { ComplianceItem, Property } from "@/lib/types";
import {
  calculatePropertyMetrics,
  formatCurrency,
  formatYield,
} from "@/lib/calculations";
import { formatDateUK } from "@/lib/format";
import { IconButton } from "@/components/forms/action-buttons";
import { OwnershipMetric } from "@/components/dashboard/ownership-metric";
import { cn } from "@/lib/utils";

interface PropertyCardProps {
  property: Property;
  entityName: string;
  complianceItems?: ComplianceItem[];
  className?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function PropertyCard({
  property,
  entityName,
  complianceItems,
  className,
  onEdit,
  onDelete,
}: PropertyCardProps) {
  const metrics = calculatePropertyMetrics(property);
  const nextCompliance = (complianceItems ?? property.complianceDates)
    .slice()
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];

  return (
    <div
      className={cn(
        "rounded-xl bg-surface p-5 ring-1 ring-border transition-colors hover:ring-border-subtle",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <h3 className="truncate font-medium text-foreground">{property.address}</h3>
            {property.isHome && (
              <span className="shrink-0 rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-400 ring-1 ring-blue-500/20">
                Home
              </span>
            )}
            {!property.includeInNetWorth && (
              <span className="shrink-0 rounded-full bg-surface-elevated px-2 py-0.5 text-xs font-medium text-muted ring-1 ring-border">
                Excluded from net worth
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted">{entityName}</p>
        </div>
        <div className="flex shrink-0 items-start gap-2">
          <div
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium",
              metrics.userNetCashFlow >= 0
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-rose-500/10 text-rose-400"
            )}
          >
            {formatCurrency(metrics.userNetCashFlow)}/mo
          </div>
          {(onEdit || onDelete) && (
            <div className="flex gap-1">
              {onEdit && (
                <IconButton onClick={onEdit} label="Edit property" variant="edit" />
              )}
              {onDelete && (
                <IconButton onClick={onDelete} label="Delete property" variant="delete" />
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <OwnershipMetric
          label="Property Value"
          fullValue={property.currentValuation}
          userValue={metrics.userPropertyValue}
          ownershipPercentage={property.ownershipPercentage}
        />
        <OwnershipMetric
          label="Mortgage Balance"
          fullValue={metrics.mortgageBalance}
          userValue={metrics.userMortgageDebt}
          ownershipPercentage={property.ownershipPercentage}
        />
        <OwnershipMetric
          label="Equity"
          fullValue={metrics.equity}
          userValue={metrics.userEquity}
          ownershipPercentage={property.ownershipPercentage}
        />
        <OwnershipMetric
          label="Rent"
          fullValue={property.monthlyRent}
          userValue={metrics.userRentalIncome}
          ownershipPercentage={property.ownershipPercentage}
          suffix="/mo"
        />
        <OwnershipMetric
          label="Management Fees"
          fullValue={metrics.managementFees}
          userValue={metrics.userManagementFees}
          ownershipPercentage={property.ownershipPercentage}
          suffix="/mo"
        />
        <OwnershipMetric
          label="Net Cash Flow"
          fullValue={metrics.netCashFlow}
          userValue={metrics.userNetCashFlow}
          ownershipPercentage={property.ownershipPercentage}
          suffix="/mo"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
        <Stat label="Gross Yield" value={formatYield(metrics.grossYield)} />
        <Stat label="LTV" value={formatYield(metrics.ltv)} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
        <span className="flex items-center gap-1">
          <TrendingUp className="h-3 w-3" />
          Mgmt fee {formatYield(property.managementFeePercent)} of rent
        </span>
        {nextCompliance && (
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {nextCompliance.label} due {formatDateUK(nextCompliance.dueDate, { year: undefined })}
          </span>
        )}
      </div>

      {property.notes && (
        <p className="mt-3 rounded-lg bg-surface-elevated px-3 py-2 text-xs text-muted">
          {property.notes}
        </p>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}
