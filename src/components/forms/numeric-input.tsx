"use client";

import { useCallback } from "react";
import { cn } from "@/lib/utils";
import {
  formatNumericOnBlur,
  NUMERIC_KIND_CONFIG,
  type NumericInputKind,
} from "@/components/forms/numeric-utils";

const inputClassName =
  "w-full rounded-lg bg-surface-elevated px-3 py-2.5 text-sm text-foreground ring-1 ring-border placeholder:text-muted/60 focus:outline-none focus:ring-emerald-500/50 disabled:opacity-50";

const PARTIAL_NUMERIC_PATTERN = /^\d*\.?\d*$/;

export interface NumericInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: (value: string) => void;
  kind?: NumericInputKind;
  min?: number;
  max?: number;
  prefix?: string;
  suffix?: string;
  disabled?: boolean;
  error?: boolean;
  placeholder?: string;
}

export function NumericInput({
  id,
  value,
  onChange,
  onBlur,
  kind = "default",
  min,
  max,
  prefix,
  suffix,
  disabled,
  error,
  placeholder,
}: NumericInputProps) {
  const { step, blurDecimals } = NUMERIC_KIND_CONFIG[kind];

  const handleChange = useCallback(
    (raw: string) => {
      const cleaned = raw.replace(/,/g, "");
      if (cleaned === "") {
        onChange("");
        return;
      }
      if (PARTIAL_NUMERIC_PATTERN.test(cleaned)) {
        onChange(cleaned);
      }
    },
    [onChange]
  );

  const handleBlur = useCallback(() => {
    const formatted = formatNumericOnBlur(value, blurDecimals);
    onChange(formatted);
    onBlur?.(formatted);
  }, [blurDecimals, onBlur, onChange, value]);

  return (
    <div className="relative">
      {prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">
          {prefix}
        </span>
      )}
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value}
        step={step}
        min={min}
        max={max}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        className={cn(
          inputClassName,
          prefix && "pl-7",
          suffix && "pr-8",
          error && "ring-rose-500/50"
        )}
      />
      {suffix && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
          {suffix}
        </span>
      )}
    </div>
  );
}
