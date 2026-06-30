"use client";

import { useCallback, useEffect, useState } from "react";
import { AssumptionInput } from "@/components/forms/assumption-input";
import { SectionCard } from "@/components/dashboard/section-card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { usePortfolio } from "@/context/portfolio-context";
import { useProjectionSettings } from "@/context/projection-settings-context";
import { formatCurrency } from "@/lib/format";

export default function SettingsPage() {
  const { settings, isHydrated, updateSetting, resetToDefaults } = useProjectionSettings();
  const { data, updateTargetPassiveIncome } = usePortfolio();
  const fiTarget = data.profile.targetPassiveIncome;

  if (!isHydrated) {
    return (
      <DashboardLayout title="Settings" description="Loading projection assumptions…">
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-muted">Loading settings…</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Settings"
      description="Projection assumptions and financial independence target"
      actions={
        <button
          type="button"
          onClick={resetToDefaults}
          className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-muted ring-1 ring-border transition-colors hover:bg-surface-elevated hover:text-foreground"
        >
          Reset to defaults
        </button>
      }
    >
      <div className="mb-6 rounded-xl bg-surface p-4 ring-1 ring-emerald-500/20 sm:p-5">
        <p className="text-sm text-muted">
          Adjust assumptions used for retirement projections, work-optional age, and the
          decision engine. Changes save automatically and apply across the dashboard.
        </p>
      </div>

      <div className="space-y-8">
        <SectionCard
          title="Growth Assumptions"
          description="Annual rates applied when projecting property values, rent, and investments forward"
        >
          <div className="space-y-4">
            <AssumptionInput
              id="property-growth"
              label="Annual property growth"
              description="Increases included property values in retirement and net worth projections."
              value={settings.propertyGrowthPercent}
              onChange={(value) => updateSetting("propertyGrowthPercent", value)}
              min={0}
              max={15}
              step={0.1}
              sliderStep={0.1}
            />
            <AssumptionInput
              id="rent-growth"
              label="Annual rent growth"
              description="Grows passive rental income when projecting work-optional age and retirement income."
              value={settings.rentGrowthPercent}
              onChange={(value) => updateSetting("rentGrowthPercent", value)}
              min={0}
              max={15}
              step={0.1}
              sliderStep={0.1}
            />
            <AssumptionInput
              id="investment-return"
              label="Annual investment return"
              description="Expected return on pension, ISA, GIA, and cash when projecting investment growth."
              value={settings.investmentReturnPercent}
              onChange={(value) => updateSetting("investmentReturnPercent", value)}
              min={0}
              max={15}
              step={0.1}
              sliderStep={0.1}
            />
            <AssumptionInput
              id="inflation"
              label="Inflation"
              description="Inflates the financial independence target when projecting work-optional age."
              value={settings.inflationPercent}
              onChange={(value) => updateSetting("inflationPercent", value)}
              min={0}
              max={10}
              step={0.1}
              sliderStep={0.1}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Property Assumptions"
          description="Costs and financing assumptions for property scenarios"
        >
          <div className="space-y-4">
            <AssumptionInput
              id="mortgage-interest"
              label="Mortgage interest assumption"
              description="Default mortgage rate used in decision engine scenarios when comparing options."
              value={settings.mortgageInterestPercent}
              onChange={(value) => updateSetting("mortgageInterestPercent", value)}
              min={0}
              max={15}
              step={0.01}
              sliderStep={0.1}
              kind="interestRate"
            />
            <AssumptionInput
              id="maintenance-allowance"
              label="Maintenance allowance"
              description="Percentage of rent reserved for maintenance and management in decision engine estimates."
              value={settings.maintenanceAllowancePercent}
              onChange={(value) => updateSetting("maintenanceAllowancePercent", value)}
              min={0}
              max={30}
              step={0.1}
              sliderStep={0.5}
            />
            <AssumptionInput
              id="void-allowance"
              label="Void allowance"
              description="Expected vacancy reduction applied to gross rent in decision engine estimates."
              value={settings.voidAllowancePercent}
              onChange={(value) => updateSetting("voidAllowancePercent", value)}
              min={0}
              max={30}
              step={0.1}
              sliderStep={0.5}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Retirement Assumptions"
          description="Financial independence target and long-term planning inputs"
        >
          <FinancialIndependenceSetting
            value={fiTarget}
            onSave={updateTargetPassiveIncome}
          />
          <p className="mt-4 text-xs text-muted">
            Default FI target is {formatCurrency(60_000)}/year unless you have saved a
            different value. Current target: {formatCurrency(fiTarget)}/year.
          </p>
        </SectionCard>
      </div>
    </DashboardLayout>
  );
}

function FinancialIndependenceSetting({
  value,
  onSave,
}: {
  value: number;
  onSave: (value: number) => void;
}) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = useCallback(
    (next: number) => {
      const clamped = Math.min(500_000, Math.max(1_000, next));
      setLocalValue(clamped);
      onSave(clamped);
    },
    [onSave]
  );

  return (
    <AssumptionInput
      id="fi-target"
      label="Financial Independence target"
      description="Annual passive income required for financial independence. Drives Freedom Score and FI progress on the dashboard."
      value={localValue}
      onChange={handleChange}
      min={10_000}
      max={500_000}
      step={100}
      sliderStep={1000}
      kind="currency"
      prefix="£"
      suffix=""
    />
  );
}
