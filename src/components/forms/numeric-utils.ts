export type NumericInputKind =
  | "currency"
  | "percentage"
  | "ownership"
  | "interestRate"
  | "default";

export const NUMERIC_KIND_CONFIG: Record<
  NumericInputKind,
  { step: string; blurDecimals: number }
> = {
  currency: { step: "0.01", blurDecimals: 2 },
  percentage: { step: "0.01", blurDecimals: 2 },
  ownership: { step: "0.1", blurDecimals: 1 },
  interestRate: { step: "0.001", blurDecimals: 3 },
  default: { step: "0.01", blurDecimals: 2 },
};

/** Allows partial values while typing: "", "123", "123.", "123.45" */
const PARTIAL_NUMERIC_PATTERN = /^\d*\.?\d*$/;

export function sanitizeNumericInput(raw: string): string | null {
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "") return "";
  if (PARTIAL_NUMERIC_PATTERN.test(cleaned)) return cleaned;
  return null;
}

export function isValidNumericInput(value: string): boolean {
  if (!value.trim()) return false;
  if (value === ".") return false;
  return !Number.isNaN(parseNumber(value));
}

export function parseNumber(value: string): number {
  const trimmed = value.replace(/,/g, "").trim();
  if (!trimmed || trimmed === ".") return NaN;
  const parsed = parseFloat(trimmed);
  return Number.isNaN(parsed) ? NaN : parsed;
}

export function formatNumericOnBlur(value: string, decimals: number): string {
  const trimmed = value.replace(/,/g, "").trim();
  if (!trimmed) return "";

  const num = parseNumber(trimmed);
  if (Number.isNaN(num)) return trimmed;

  const fixed = num.toFixed(decimals);
  if (!fixed.includes(".")) return fixed;

  return fixed.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

export function numberToInputString(value: number | undefined | null): string {
  if (value == null || Number.isNaN(value)) return "";
  return String(value);
}
