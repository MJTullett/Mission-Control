"use client";

import { useState } from "react";
import { AddButton, IconButton } from "@/components/forms/action-buttons";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { FormModal } from "@/components/forms/form-modal";
import { InvestmentForm } from "@/components/forms/investment-form";
import { SectionCard } from "@/components/dashboard/section-card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { usePortfolio } from "@/context/portfolio-context";
import { formatCurrency, formatYield } from "@/lib/format";
import type { Investment } from "@/lib/types";

const typeLabels: Record<string, string> = {
  pension: "Pension",
  isa: "ISA",
  gia: "GIA",
  cash: "Cash",
};

export default function InvestmentsPage() {
  const { data, addInvestment, updateInvestment, deleteInvestment } = usePortfolio();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Investment | null>(null);
  const [deleting, setDeleting] = useState<Investment | null>(null);

  const total = data.investments.reduce((s, i) => s + i.currentValue, 0);
  const monthlyContributions = data.investments.reduce(
    (s, i) => s + i.monthlyContribution,
    0
  );

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  return (
    <DashboardLayout
      title="Investments"
      description={`${formatCurrency(total)} total · ${formatCurrency(monthlyContributions)}/mo contributions`}
      actions={<AddButton onClick={() => setModalOpen(true)} label="Add Investment" />}
    >
      {data.investments.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          No investments tracked yet. Add pension, ISA, GIA, or cash holdings to feed net
          worth and retirement projections.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.investments.map((investment) => (
            <div
              key={investment.id}
              className="rounded-xl bg-surface p-5 ring-1 ring-border"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                  {typeLabels[investment.type]}
                </p>
                <div className="flex gap-1">
                  <IconButton
                    onClick={() => {
                      setEditing(investment);
                      setModalOpen(true);
                    }}
                    label="Edit investment"
                    variant="edit"
                  />
                  <IconButton
                    onClick={() => setDeleting(investment)}
                    label="Delete investment"
                    variant="delete"
                  />
                </div>
              </div>
              <p className="mt-2 text-xl font-semibold text-foreground">
                {formatCurrency(investment.currentValue)}
              </p>
              <p className="mt-1 text-xs text-muted">{investment.name}</p>
              <div className="mt-4 space-y-1 border-t border-border pt-3 text-xs text-muted">
                <p>Monthly: {formatCurrency(investment.monthlyContribution)}</p>
                <p>Growth: {formatYield(investment.projectedGrowthRate)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6">
        <SectionCard
          title="Projected Growth"
          description="Based on current contributions and growth rates"
        >
          <div className="space-y-3">
            {data.investments
              .filter((i) => i.type !== "cash")
              .map((investment) => {
                const projected10yr =
                  investment.currentValue *
                    Math.pow(1 + investment.projectedGrowthRate / 100, 10) +
                  investment.monthlyContribution * 12 * 10;
                return (
                  <div
                    key={investment.id}
                    className="flex items-center justify-between rounded-lg bg-surface-elevated px-4 py-3 ring-1 ring-border"
                  >
                    <span className="text-sm text-foreground">{investment.name}</span>
                    <span className="text-sm font-medium text-emerald-400">
                      {formatCurrency(projected10yr)} in 10 yrs
                    </span>
                  </div>
                );
              })}
            {data.investments.filter((i) => i.type !== "cash").length === 0 && (
              <p className="text-sm text-muted">Add pension, ISA, or GIA accounts to see projections.</p>
            )}
          </div>
        </SectionCard>
      </div>

      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit Investment" : "Add Investment"}
      >
        <InvestmentForm
          key={editing?.id ?? "new"}
          initialValues={editing ?? undefined}
          onSubmit={(values) => {
            if (editing) {
              updateInvestment(editing.id, values);
            } else {
              addInvestment(values);
            }
            closeModal();
          }}
          onCancel={closeModal}
        />
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Investment"
        message={`Delete "${deleting?.name}" (${formatCurrency(deleting?.currentValue ?? 0)})?`}
        onConfirm={() => {
          if (deleting) deleteInvestment(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </DashboardLayout>
  );
}
