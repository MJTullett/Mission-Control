"use client";

import { useCallback, useEffect, useState } from "react";
import { NumericInput } from "@/components/forms/numeric-input";
import { numberToInputString, parseNumber } from "@/components/forms/numeric-utils";
import { isValidNumericInput } from "@/components/forms/validation";
import { usePortfolio } from "@/context/portfolio-context";
import { formatCurrency } from "@/lib/format";

export function FinancialIndependenceTargetEditor() {
  const { data, updateTargetPassiveIncome } = usePortfolio();
  const savedTarget = data.profile.targetPassiveIncome;

  const [input, setInput] = useState(() => numberToInputString(savedTarget));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInput(numberToInputString(savedTarget));
  }, [savedTarget]);

  const commitValue = useCallback(
    (formattedValue: string) => {
      if (!isValidNumericInput(formattedValue)) {
        setError("Enter a valid annual target");
        setInput(numberToInputString(savedTarget));
        return;
      }

      const parsed = parseNumber(formattedValue);
      if (parsed <= 0) {
        setError("Target must be greater than £0");
        setInput(numberToInputString(savedTarget));
        return;
      }

      setError(null);
      if (parsed !== savedTarget) {
        updateTargetPassiveIncome(parsed);
      }
    },
    [savedTarget, updateTargetPassiveIncome]
  );

  const displayTarget = isValidNumericInput(input) ? parseNumber(input) : savedTarget;
  const monthlyTarget = displayTarget / 12;

  return (
    <section className="rounded-xl bg-surface p-5 ring-1 ring-border sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-foreground">
            Financial Independence Target
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Annual passive income required for financial independence
          </p>
          <div className="mt-4 max-w-xs">
            <label htmlFor="fi-target" className="block text-xs font-medium text-muted">
              Annual target
            </label>
            <div className="mt-1.5">
              <NumericInput
                id="fi-target"
                kind="currency"
                min={0}
                prefix="£"
                value={input}
                onChange={setInput}
                onBlur={commitValue}
                error={Boolean(error)}
              />
            </div>
            {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[320px]">
          <div className="rounded-lg bg-surface-elevated px-4 py-3 ring-1 ring-border">
            <p className="text-xs text-muted">Annual target</p>
            <p className="mt-1 text-lg font-semibold text-emerald-400">
              {formatCurrency(displayTarget)}/year
            </p>
          </div>
          <div className="rounded-lg bg-surface-elevated px-4 py-3 ring-1 ring-border">
            <p className="text-xs text-muted">Monthly target</p>
            <p className="mt-1 text-lg font-semibold text-foreground">
              {formatCurrency(monthlyTarget)}/month
            </p>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-muted">
        Changes save automatically when you leave the field. Freedom Score, FI progress, and
        work-optional projections update immediately.
      </p>
    </section>
  );
}
