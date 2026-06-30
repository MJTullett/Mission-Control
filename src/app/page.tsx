"use client";

import Link from "next/link";
import {
  Banknote,
  Building2,
  CreditCard,
  PiggyBank,
  Target,
  TrendingUp,
  Wallet,
} from "@/components/icons";
import {
  FreedomProgressChart,
  NetWorthChart,
  PassiveIncomeChart,
  RetirementChart,
} from "@/components/charts/dashboard-charts";
import { GettingStartedBanner } from "@/components/dashboard/getting-started-banner";
import { FinancialIndependenceTargetEditor } from "@/components/dashboard/financial-independence-target";
import { MetricPrivacyToolbar } from "@/components/dashboard/metric-privacy-toolbar";
import { PrivacyMetricCard } from "@/components/dashboard/privacy-metric-card";
import { PropertyCard } from "@/components/dashboard/property-card";
import {
  ComplianceAlertBanner,
  SectionCard,
} from "@/components/dashboard/section-card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { MetricPrivacyProvider } from "@/context/metric-privacy-context";
import { usePortfolio } from "@/context/portfolio-context";
import { useProjectionSettings } from "@/context/projection-settings-context";
import {
  calculateDashboardMetrics,
  formatCurrency,
  formatFreedomScore,
  generateRetirementProjections,
  getComplianceAlerts,
  getFreedomScoreLabel,
  getNetWorthBreakdown,
  getPassiveIncomeBreakdown,
} from "@/lib/calculations";
import { isBlankPortfolio } from "@/lib/portfolio-empty";

export default function DashboardPage() {
  const { data, getEntityName, getComplianceForProperty, isHydrated } = usePortfolio();
  const { settings, isHydrated: settingsHydrated } = useProjectionSettings();

  const metrics =
    isHydrated && settingsHydrated
      ? calculateDashboardMetrics(data, settings)
      : calculateDashboardMetrics(data);
  const netWorthBreakdown = getNetWorthBreakdown(data);
  const passiveIncomeBreakdown = getPassiveIncomeBreakdown(data);
  const complianceAlerts = getComplianceAlerts(data);
  const retirementProjections =
    isHydrated && settingsHydrated
      ? generateRetirementProjections(data, settings)
      : generateRetirementProjections(data);
  const { profile } = data;
  const showGettingStarted = isBlankPortfolio(data);

  if (!isHydrated || !settingsHydrated) {
    return (
      <DashboardLayout title="Mission Control" description="Loading your portfolio…">
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-muted">Loading portfolio data…</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <MetricPrivacyProvider>
      <DashboardLayout
        title="Mission Control"
        description={`Age ${profile.currentAge} · Target work-optional by ${profile.targetWorkOptionalAge}`}
        actions={<MetricPrivacyToolbar />}
      >
      {complianceAlerts.length > 0 && (
        <div className="mb-6">
          <ComplianceAlertBanner alerts={complianceAlerts} />
        </div>
      )}

      {showGettingStarted && <GettingStartedBanner />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <PrivacyMetricCard
          privacyId="net-worth"
          maskType="currency"
          label="Net Worth"
          value={formatCurrency(metrics.netWorth, { mode: "dashboard" })}
          subtext="Assets minus mortgages"
          icon={Wallet}
          accent="emerald"
          trend="up"
        />
        <PrivacyMetricCard
          privacyId="property-equity"
          maskType="currency"
          label="Property Equity"
          value={formatCurrency(metrics.propertyEquity, { mode: "dashboard" })}
          subtext={`${data.properties.length} properties tracked`}
          icon={Building2}
          accent="blue"
        />
        <PrivacyMetricCard
          privacyId="total-debt"
          maskType="currency"
          label="Total Debt"
          value={formatCurrency(metrics.totalDebt, { mode: "dashboard" })}
          subtext="Home + investment mortgages"
          icon={CreditCard}
          accent="rose"
        />
        <PrivacyMetricCard
          privacyId="investment-value"
          maskType="currency"
          label="Investment Value"
          value={formatCurrency(metrics.investmentValue, { mode: "dashboard" })}
          subtext="Pension, ISA, GIA & cash"
          icon={PiggyBank}
          accent="purple"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <PrivacyMetricCard
          privacyId="passive-rental-income"
          maskType="currency"
          label="Passive Rental Income"
          value={formatCurrency(metrics.passiveRentalIncomeAnnual, { mode: "dashboard" })}
          subtext={`${formatCurrency(metrics.passiveRentalIncome)}/month net`}
          icon={Banknote}
          accent="emerald"
          trend="up"
        />
        <PrivacyMetricCard
          privacyId="freedom-score"
          maskType="generic"
          label="Freedom Score"
          value={formatFreedomScore(metrics.freedomScore)}
          subtext={getFreedomScoreLabel(metrics.freedomScore)}
          icon={Target}
          accent="amber"
        />
        <PrivacyMetricCard
          privacyId="fi-progress"
          maskType="generic"
          label="FI Progress"
          value={formatFreedomScore(metrics.freedomProgress)}
          subtext={`Target ${formatCurrency(profile.targetPassiveIncome, { mode: "dashboard" })}/yr`}
          icon={TrendingUp}
          accent="emerald"
        />
        <PrivacyMetricCard
          privacyId="work-optional-age"
          maskType="generic"
          label="Work-Optional Age"
          value={`${metrics.projectedWorkOptionalAge}`}
          subtext={
            metrics.projectedWorkOptionalAge <= profile.targetWorkOptionalAge
              ? "On track for target 55"
              : `Target age ${profile.targetWorkOptionalAge}`
          }
          icon={Target}
          accent="blue"
          trend={
            metrics.projectedWorkOptionalAge <= profile.targetWorkOptionalAge
              ? "up"
              : "neutral"
          }
        />
      </div>

      <div className="mt-6">
        <FinancialIndependenceTargetEditor />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Net Worth Breakdown"
          description="Equity across home, properties, and investments"
        >
          <NetWorthChart data={netWorthBreakdown} />
        </SectionCard>

        <SectionCard
          title="Financial Independence"
          description={`Progress towards ${formatCurrency(profile.targetPassiveIncome, { mode: "dashboard" })} annual passive income`}
        >
          <FreedomProgressChart
            current={metrics.passiveRentalIncomeAnnual}
            target={profile.targetPassiveIncome}
            projectedAge={metrics.projectedWorkOptionalAge}
            targetAge={profile.targetWorkOptionalAge}
          />
        </SectionCard>
      </div>

      <div className="mt-6">
        <SectionCard
          title="Passive Income by Property"
          description="Annual net rental income after mortgage and management"
        >
          <PassiveIncomeChart data={passiveIncomeBreakdown} />
          {data.properties.length === 0 && (
            <p className="mt-4 text-center text-sm text-muted">
              Add a property to see passive income breakdown.
            </p>
          )}
        </SectionCard>
      </div>

      <div className="mt-6">
        <SectionCard
          title="Retirement Projection"
          description="Net worth trajectory from age 37 to 67"
          action={
            <Link
              href="/retirement"
              className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              Full projection →
            </Link>
          }
        >
          <RetirementChart data={retirementProjections.filter((_, i) => i % 2 === 0)} />
        </SectionCard>
      </div>

      <div className="mt-8">
        <SectionCard
          title="Property Portfolio"
          description="Your investment properties at a glance"
          action={
            <Link
              href="/properties"
              className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              View all →
            </Link>
          }
        >
          {data.properties.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              No properties yet.{" "}
              <Link href="/properties" className="text-emerald-400 hover:text-emerald-300">
                Add your first property
              </Link>{" "}
              to populate this section.
            </p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {data.properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  entityName={getEntityName(property.entityId)}
                  complianceItems={getComplianceForProperty(property.id)}
                />
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </DashboardLayout>
    </MetricPrivacyProvider>
  );
}
