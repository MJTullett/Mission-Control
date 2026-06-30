import {
  AlertTriangle,
  Calendar,
} from "@/components/icons";
import Link from "next/link";
import type { ComplianceItem } from "@/lib/types";
import { daysUntil } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import { formatDateUK } from "@/lib/format";
import { IconButton } from "@/components/forms/action-buttons";
import { cn } from "@/lib/utils";

interface ComplianceAlertBannerProps {
  alerts: ComplianceItem[];
}

export function ComplianceAlertBanner({ alerts }: ComplianceAlertBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="rounded-xl bg-amber-500/5 p-4 ring-1 ring-amber-500/20">
      <div className="flex items-center gap-2 text-amber-400">
        <AlertTriangle className="h-4 w-4" />
        <h3 className="text-sm font-medium">
          {alerts.length} compliance item{alerts.length > 1 ? "s" : ""} due within 90 days
        </h3>
      </div>
      <ul className="mt-3 space-y-2">
        {alerts.slice(0, 3).map((alert) => (
          <li
            key={alert.id}
            className="flex items-center justify-between gap-2 text-sm"
          >
            <span className="truncate text-foreground">{alert.label}</span>
            <span className="shrink-0 text-xs text-muted">
              {daysUntil(alert.dueDate)} days
            </span>
          </li>
        ))}
      </ul>
      {alerts.length > 3 && (
        <Link
          href="/compliance"
          className="mt-3 inline-block text-xs font-medium text-amber-400 hover:text-amber-300"
        >
          View all {alerts.length} alerts →
        </Link>
      )}
    </div>
  );
}

interface SectionCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function SectionCard({
  title,
  description,
  children,
  action,
  className,
}: SectionCardProps) {
  return (
    <section
      className={cn(
        "rounded-xl bg-surface p-5 ring-1 ring-border sm:p-6",
        className
      )}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-muted">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

interface ComplianceListProps {
  items: ComplianceItem[];
  getPropertyAddress: (propertyId: string) => string;
  onEdit?: (item: ComplianceItem) => void;
  onDelete?: (item: ComplianceItem) => void;
}

export function ComplianceList({
  items,
  getPropertyAddress,
  onEdit,
  onDelete,
}: ComplianceListProps) {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted">
        No compliance items yet. Add a property first, then track gas safety, EICR, and
        insurance deadlines here.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => {
        const days = daysUntil(item.dueDate);
        const urgent = days <= 30;
        const soon = days <= 90;

        return (
          <div
            key={item.id}
            className={cn(
              "flex items-center justify-between gap-4 rounded-lg px-4 py-3 ring-1",
              urgent
                ? "bg-rose-500/5 ring-rose-500/20"
                : soon
                  ? "bg-amber-500/5 ring-amber-500/20"
                  : "bg-surface-elevated ring-border"
            )}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {item.label}
              </p>
              <p className="text-xs text-muted">
                {getPropertyAddress(item.propertyId)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="flex items-center gap-2 text-xs">
                <Calendar className="h-3.5 w-3.5 text-muted" />
                <span
                  className={cn(
                    urgent && "text-rose-400",
                    !urgent && soon && "text-amber-400",
                    !urgent && !soon && "text-muted"
                  )}
                >
                  {formatDateUK(item.dueDate)}
                </span>
              </div>
              {(onEdit || onDelete) && (
                <div className="flex gap-1">
                  {onEdit && (
                    <IconButton
                      onClick={() => onEdit(item)}
                      label="Edit compliance item"
                      variant="edit"
                    />
                  )}
                  {onDelete && (
                    <IconButton
                      onClick={() => onDelete(item)}
                      label="Delete compliance item"
                      variant="delete"
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function formatInvestmentTotal(
  investments: { currentValue: number }[]
): string {
  return formatCurrency(investments.reduce((s, i) => s + i.currentValue, 0));
}
