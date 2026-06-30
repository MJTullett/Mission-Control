export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export {
  formatNumericOnBlur,
  isValidNumericInput,
  numberToInputString,
  parseNumber,
} from "@/components/forms/numeric-utils";

import { isValidNumericInput, parseNumber } from "@/components/forms/numeric-utils";

export function required(value: string, label: string): string | undefined {
  if (!value.trim()) return `${label} is required`;
  return undefined;
}

export function minNumber(value: number, min: number, label: string): string | undefined {
  if (Number.isNaN(value) || value < min) {
    return `${label} must be at least ${min}`;
  }
  return undefined;
}

export function maxNumber(value: number, max: number, label: string): string | undefined {
  if (Number.isNaN(value) || value > max) {
    return `${label} must be at most ${max}`;
  }
  return undefined;
}

export function validNumeric(value: string, label: string): string | undefined {
  if (!value.trim()) return `${label} is required`;
  if (!isValidNumericInput(value)) return `${label} must be a valid number`;
  return undefined;
}

export function validDate(value: string, label: string): string | undefined {
  if (!value) return `${label} is required`;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return `${label} must be a valid date`;
  return undefined;
}

export function hasErrors<T extends object>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some(Boolean);
}

export function parseOptionalNumber(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const parsed = parseNumber(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}
