"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { SectionCard } from "@/components/dashboard/section-card";
import { RetirementChart } from "@/components/charts/dashboard-charts";
import { usePortfolio } from "@/context/portfolio-context";
import { useProjectionSettings } from "@/context/projection-settings-context";
import { generateRetirementProjections } from "@/lib/calculations";
import { formatCurrency, formatFreedomScore } from "@/lib/format";

export default function RetirementPage() {
  const { data } = usePortfolio();
  const { settings } = useProjectionSettings();
  const projections = generateRetirementProjections(data, settings);
  const freedomAt55 = projections.find((p) => p.age === 55);
  const freedomAt67 = projections.find((p) => p.age === 67);

  return (
    <DashboardLayout
      title="Retirement Projection"
      description="Net worth and passive income from age 37 to 67"
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Net Worth at 55"
          value={freedomAt55 ? formatCurrency(freedomAt55.netWorth) : "—"}
        />
        <StatCard
          label="Passive Income at 55"
          value={freedomAt55 ? formatCurrency(freedomAt55.passiveIncome) : "—"}
        />
        <StatCard
          label="Freedom at 67"
          value={
            freedomAt67 ? formatFreedomScore(freedomAt67.freedomPercentage) : "—"
          }
        />
      </div>

      <SectionCard title="Net Worth Trajectory">
        <RetirementChart data={projections} />
      </SectionCard>

      <div className="mt-6">
        <SectionCard title="Year-by-Year Projection">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted">
                  <th className="pb-3 pr-4 font-medium">Age</th>
                  <th className="pb-3 pr-4 font-medium">Net Worth</th>
                  <th className="pb-3 pr-4 font-medium">Property Value</th>
                  <th className="pb-3 pr-4 font-medium">Mortgage Debt</th>
                  <th className="pb-3 pr-4 font-medium">Investments</th>
                  <th className="pb-3 pr-4 font-medium">Passive Income</th>
                  <th className="pb-3 font-medium">Freedom %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {projections
                  .filter(
                    (p) =>
                      p.age % 5 === 0 || p.age === data.profile.currentAge
                  )
                  .map((row) => (
                    <tr key={row.age} className="text-foreground">
                      <td className="py-3 pr-4 font-medium">{row.age}</td>
                      <td className="py-3 pr-4">{formatCurrency(row.netWorth)}</td>
                      <td className="py-3 pr-4">{formatCurrency(row.propertyValue)}</td>
                      <td className="py-3 pr-4">{formatCurrency(row.mortgageDebt)}</td>
                      <td className="py-3 pr-4">{formatCurrency(row.investmentValue)}</td>
                      <td className="py-3 pr-4">{formatCurrency(row.passiveIncome)}</td>
                      <td className="py-3 text-emerald-400">
                        {formatFreedomScore(row.freedomPercentage)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-border">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold text-foreground">{value}</p>
    </div>
  );
}
