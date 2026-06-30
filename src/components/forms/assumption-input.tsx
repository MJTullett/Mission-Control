"use client";

import { useCallback, useEffect, useState } from "react";
import { NumericInput } from "@/components/forms/numeric-input";
import type { NumericInputKind } from "@/components/forms/numeric-utils";
import { numberToInputString, parseNumber } from "@/components/forms/numeric-utils";
import { cn } from "@/lib/utils";

interface AssumptionInputProps {
  id: string;
  label: string;
  description: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  kind?: NumericInputKind;
  prefix?: string;
  suffix?: string;
  sliderStep?: number;
}

export function AssumptionInput({
  id,
  label,
  description,
  value,
  onChange,
  min,
  max,
  step,
  kind = "percentage",
  prefix,
  suffix = "%",
  sliderStep,
}: AssumptionInputProps) {
  const [input, setInput] = useState(() => numberToInputString(value));

  useEffect(() => {
    setInput(numberToInputString(value));
  }, [value]);

  const commitNumeric = useCallback(
    (formattedValue: string) => {
      const parsed = parseNumber(formattedValue);
      if (Number.isNaN(parsed)) {
        setInput(numberToInputString(value));
        return;
      }
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
    },
    [max, min, onChange, value]
  );

  const handleSliderChange = (raw: string) => {
    const parsed = parseNumber(raw);
    if (Number.isNaN(parsed)) return;
    onChange(Math.min(max, Math.max(min, parsed)));
  };

  return (
    <div className="rounded-xl bg-surface-elevated p-4 ring-1 ring-border">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            {label}
          </label>
          <p className="mt-0.5 text-xs text-muted">{description}</p>
        </div>
        <div className="mt-3 w-full max-w-[140px] shrink-0 sm:mt-0">
          <NumericInput
            id={id}
            kind={kind}
            min={min}
            max={max}
            prefix={prefix}
            suffix={suffix}
            value={input}
            onChange={setInput}
            onBlur={commitNumeric}
          />
        </div>
      </div>

      <div className="mt-4">
        <input
          type="range"
          min={min}
          max={max}
          step={sliderStep ?? step}
          value={value}
          onChange={(e) => handleSliderChange(e.target.value)}
          aria-label={`${label} slider`}
          className={cn(
            "h-2 w-full cursor-pointer appearance-none rounded-full bg-surface accent-emerald-500",
            "[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-emerald-400 [&::-webkit-slider-thumb]:ring-2 [&::-webkit-slider-thumb]:ring-emerald-500/30"
          )}
        />
        <div className="mt-1 flex justify-between text-[10px] text-muted">
          <span>
            {prefix}
            {min}
            {suffix}
          </span>
          <span>
            {prefix}
            {max}
            {suffix}
          </span>
        </div>
      </div>
    </div>
  );
}
