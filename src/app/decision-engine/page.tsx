"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { SectionCard } from "@/components/dashboard/section-card";
import { NumericInput } from "@/components/forms/numeric-input";
import type { NumericInputKind } from "@/components/forms/numeric-utils";
import { parseNumber } from "@/components/forms/numeric-utils";
import { usePortfolio } from "@/context/portfolio-context";
import { useProjectionSettings } from "@/context/projection-settings-context";
import {
  calculateDashboardMetrics,
  evaluateDecisionOptions,
  formatFreedomScore,
} from "@/lib/calculations";
import { numberToInputString } from "@/components/forms/numeric-utils";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const riskColors = {
  low: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  medium: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  high: "bg-rose-500/10 text-rose-400 ring-rose-500/20",
};

export default function DecisionEnginePage() {
  const { data } = usePortfolio();
  const { settings, isHydrated: settingsHydrated } = useProjectionSettings();
  const fiTarget = data.profile.targetPassiveIncome;
  const portfolioMetrics = calculateDashboardMetrics(data, settings);

  const [availableCash, setAvailableCash] = useState("50000");
  const [propertyPurchasePrice, setPropertyPurchasePrice] = useState("200000");
  const [expectedRent, setExpectedRent] = useState("900");
  const [mortgageRate, setMortgageRate] = useState("5.2");
  const [depositPercentage, setDepositPercentage] = useState("25");
  const [mortgageDefaultApplied, setMortgageDefaultApplied] = useState(false);

  useEffect(() => {
    if (settingsHydrated && !mortgageDefaultApplied) {
      setMortgageRate(numberToInputString(settings.mortgageInterestPercent));
      setMortgageDefaultApplied(true);
    }
  }, [mortgageDefaultApplied, settings.mortgageInterestPercent, settingsHydrated]);

  const options = evaluateDecisionOptions(
    {
      availableCash: parseNumber(availableCash) || 0,
      propertyPurchasePrice: parseNumber(propertyPurchasePrice) || 0,
      expectedRent: parseNumber(expectedRent) || 0,
      mortgageRate: parseNumber(mortgageRate) || 0,
      depositPercentage: parseNumber(depositPercentage) || 0,
    },
    data,
    settings
  );

  const bestOption = options.reduce((best, opt) =>
    opt.projectedAnnualReturn > best.projectedAnnualReturn ? opt : best
  );

  return (
    <DashboardLayout
      title="Decision Engine"
      description="Compare deploying capital across property, debt, or investments"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard title="Inputs" className="lg:col-span-1">
          <div className="space-y-4">
            <DecisionNumericField
              id="decision-cash"
              label="Available Cash"
              kind="currency"
              prefix="£"
              value={availableCash}
              onChange={setAvailableCash}
            />
            <DecisionNumericField
              id="decision-price"
              label="Property Purchase Price"
              kind="currency"
              prefix="£"
              value={propertyPurchasePrice}
              onChange={setPropertyPurchasePrice}
            />
            <DecisionNumericField
              id="decision-rent"
              label="Expected Rent (monthly)"
              kind="currency"
              prefix="£"
              value={expectedRent}
              onChange={setExpectedRent}
            />
            <DecisionNumericField
              id="decision-rate"
              label="Mortgage Rate"
              kind="interestRate"
              suffix="%"
              value={mortgageRate}
              onChange={setMortgageRate}
            />
            <DecisionNumericField
              id="decision-deposit"
              label="Deposit Percentage"
              kind="percentage"
              suffix="%"
              value={depositPercentage}
              onChange={setDepositPercentage}
            />
            <div className="rounded-lg bg-surface-elevated p-3 ring-1 ring-border">
              <p className="text-xs font-medium text-muted">Current Portfolio (your share)</p>
              <div className="mt-2 space-y-1 text-sm">
                <p>
                  <span className="text-muted">Net worth </span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(portfolioMetrics.netWorth)}
                  </span>
                </p>
                <p>
                  <span className="text-muted">Property equity </span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(portfolioMetrics.propertyEquity)}
                  </span>
                </p>
                <p>
                  <span className="text-muted">Total debt </span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(portfolioMetrics.totalDebt)}
                  </span>
                </p>
                <p>
                  <span className="text-muted">Passive income </span>
                  <span className="font-medium text-emerald-400">
                    {formatCurrency(portfolioMetrics.passiveRentalIncomeAnnual)}/yr
                  </span>
                </p>
              </div>
            </div>
            <div className="rounded-lg bg-surface-elevated p-3 ring-1 ring-border">
              <p className="text-xs text-muted">Financial Independence Target</p>
              <p className="mt-1 text-sm font-semibold text-emerald-400">
                {formatCurrency(fiTarget)}/year
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {formatCurrency(fiTarget / 12)}/month · Edit on Dashboard
              </p>
            </div>
          </div>
        </SectionCard>

        <div className="space-y-4 lg:col-span-2">
          {options.map((option) => (
            <div
              key={option.id}
              className={cn(
                "rounded-xl bg-surface p-5 ring-1 ring-border",
                option.id === bestOption.id && "ring-emerald-500/30"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{option.label}</h3>
                    {option.id === bestOption.id && (
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                        Highest return
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted">{option.description}</p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1",
                    riskColors[option.riskLevel]
                  )}
                >
                  {option.riskLevel} risk
                </span>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-surface-elevated p-3 ring-1 ring-border">
                  <p className="text-xs text-muted">Projected Annual Return</p>
                  <p className="mt-1 text-lg font-semibold text-emerald-400">
                    {formatCurrency(option.projectedAnnualReturn)}
                  </p>
                </div>
                <div className="rounded-lg bg-surface-elevated p-3 ring-1 ring-border">
                  <p className="text-xs text-muted">Monthly Cash Flow</p>
                  <p className="mt-1 text-lg font-semibold text-foreground">
                    {formatCurrency(option.projectedMonthlyCashFlow)}
                  </p>
                </div>
                <div className="rounded-lg bg-surface-elevated p-3 ring-1 ring-border">
                  <p className="text-xs text-muted">Share of FI Target</p>
                  <p className="mt-1 text-lg font-semibold text-amber-400">
                    {formatFreedomScore((option.projectedAnnualReturn / fiTarget) * 100)}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-muted">{option.recommendation}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

function DecisionNumericField({
  id,
  label,
  kind,
  value,
  onChange,
  prefix,
  suffix,
}: {
  id: string;
  label: string;
  kind: NumericInputKind;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-xs font-medium text-muted">
        {label}
      </label>
      <div className="mt-1.5">
        <NumericInput
          id={id}
          kind={kind}
          min={0}
          prefix={prefix}
          suffix={suffix}
          value={value}
          onChange={onChange}
        />
      </div>
    </div>
  );
}
