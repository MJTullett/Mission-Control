export function formatDateUK(
  dateString: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
}

export function formatDateInputValue(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

/** True when the value has a non-zero pence component (e.g. 650.5, not 650). */
export function hasFractionalPence(value: number): boolean {
  if (!Number.isFinite(value)) return false;
  const pence = Math.round(Math.abs(value) * 100);
  return pence % 100 !== 0;
}

function trimTrailingDecimalZeros(value: string): string {
  if (!value.includes(".")) return value;
  return value.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

export type CurrencyDisplayMode =
  /** Whole pounds when whole; 2dp when pence present (650 → £650, 650.5 → £650.50). */
  | "smart"
  /** Same as smart — rent, payments, fees, cash flow, investments. */
  | "decimal"
  /** Nearest whole pound — dashboard metric card primary values only. */
  | "dashboard";

export interface FormatCurrencyOptions {
  mode?: CurrencyDisplayMode;
}

export function formatCurrency(
  value: number,
  options?: FormatCurrencyOptions
): string {
  const mode = options?.mode ?? "smart";

  if (!Number.isFinite(value)) return "—";

  const displayValue = mode === "dashboard" ? Math.round(value) : value;
  const fractionDigits =
    mode === "dashboard" ? 0 : hasFractionalPence(value) ? 2 : 0;

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(displayValue);
}

/** Compact notation for dashboard summaries (e.g. £853k). */
export function formatCurrencyCompact(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    notation: "compact",
    maximumFractionDigits: hasFractionalPence(value) ? 2 : 0,
  }).format(value);
}

export function formatNumber(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return "—";

  const fixed = value.toFixed(maxDecimals);
  return trimTrailingDecimalZeros(fixed);
}

export function formatPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "—";
  return `${trimTrailingDecimalZeros(value.toFixed(decimals))}%`;
}

/** Gross yield, LTV, growth rates — up to 2 decimal places. */
export function formatYield(value: number): string {
  return formatPercent(value, 2);
}

/** Mortgage and decision-engine rates — up to 3 decimal places (e.g. 4.245%). */
export function formatInterestRate(value: number): string {
  return formatPercent(value, 3);
}

/** Entity/property ownership — up to 1 decimal place (e.g. 50.5%). */
export function formatOwnership(value: number): string {
  return formatPercent(value, 1);
}

/** Freedom score and FI progress — 1 decimal place. */
export function formatFreedomScore(value: number): string {
  return formatPercent(value, 1);
}

/** Abbreviated thousands label for chart Y-axes only. */
export function formatChartAxisThousands(value: number): string {
  return `£${formatNumber(value / 1000, 0)}k`;
}

/** Share of total for chart tooltips (e.g. pie breakdown). */
export function formatShareOfTotal(value: number, total: number): string {
  if (!Number.isFinite(value) || !Number.isFinite(total) || total === 0) return "—";
  return formatPercent((value / total) * 100, 1);
}
