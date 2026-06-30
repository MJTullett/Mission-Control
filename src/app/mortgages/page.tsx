"use client";

import { useState } from "react";
import { AddButton, IconButton } from "@/components/forms/action-buttons";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { FormModal } from "@/components/forms/form-modal";
import { MortgageForm } from "@/components/forms/mortgage-form";
import { SectionCard } from "@/components/dashboard/section-card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { usePortfolio } from "@/context/portfolio-context";
import {
  getMortgageUserMonthlyPayment,
  getMortgageUserShare,
} from "@/lib/calculations";
import { formatCurrency, formatInterestRate, formatOwnership } from "@/lib/format";
import { formatDateUK } from "@/lib/format";
import type { Mortgage } from "@/lib/types";

export default function MortgagesPage() {
  const {
    data,
    getPropertyAddress,
    addMortgage,
    updateMortgage,
    deleteMortgage,
  } = usePortfolio();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Mortgage | null>(null);
  const [deleting, setDeleting] = useState<Mortgage | null>(null);

  const totalFullBalance = data.mortgages.reduce((s, m) => s + m.balance, 0);
  const totalYourBalance = data.mortgages.reduce(
    (s, m) => s + getMortgageUserShare(data, m),
    0
  );
  const totalYourMonthly = data.mortgages.reduce(
    (s, m) => s + getMortgageUserMonthlyPayment(data, m),
    0
  );

  function getOwnershipLabel(mortgage: Mortgage): string {
    if (mortgage.propertyId === "home") return formatOwnership(100);
    const property = data.properties.find((p) => p.id === mortgage.propertyId);
    return property ? formatOwnership(property.ownershipPercentage) : formatOwnership(100);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  return (
    <DashboardLayout
      title="Mortgages"
      description={`${data.mortgages.length} mortgages · ${formatCurrency(totalYourBalance)} your balance`}
      actions={<AddButton onClick={() => setModalOpen(true)} label="Add Mortgage" />}
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-surface p-4 ring-1 ring-border">
          <p className="text-xs text-muted">Full Total Balance</p>
          <p className="mt-1 text-xl font-semibold text-foreground">
            {formatCurrency(totalFullBalance)}
          </p>
        </div>
        <div className="rounded-xl bg-surface p-4 ring-1 ring-border">
          <p className="text-xs text-muted">Your Share of Debt</p>
          <p className="mt-1 text-xl font-semibold text-emerald-400">
            {formatCurrency(totalYourBalance)}
          </p>
        </div>
        <div className="rounded-xl bg-surface p-4 ring-1 ring-border">
          <p className="text-xs text-muted">Your Monthly Payments</p>
          <p className="mt-1 text-xl font-semibold text-foreground">
            {formatCurrency(totalYourMonthly)}/mo
          </p>
        </div>
      </div>

      <SectionCard title="Mortgage Register">
        {data.mortgages.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            No mortgages tracked yet. Add a property first, then register its mortgage here.
          </p>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted">
                    <th className="pb-3 pr-4 font-medium">Lender</th>
                    <th className="pb-3 pr-4 font-medium">Property</th>
                    <th className="pb-3 pr-4 font-medium">Full Balance</th>
                    <th className="pb-3 pr-4 font-medium">Your Share</th>
                    <th className="pb-3 pr-4 font-medium">Rate</th>
                    <th className="pb-3 pr-4 font-medium">Payment</th>
                    <th className="pb-3 pr-4 font-medium">Type</th>
                    <th className="pb-3 pr-4 font-medium">Fixed Expiry</th>
                    <th className="pb-3 pr-4 font-medium">Alert</th>
                    <th className="pb-3 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.mortgages.map((mortgage) => {
                    const yourShare = getMortgageUserShare(data, mortgage);
                    return (
                      <tr key={mortgage.id} className="text-foreground">
                        <td className="py-3 pr-4 font-medium">{mortgage.lender}</td>
                        <td className="py-3 pr-4 text-muted">
                          <div>{getPropertyAddress(mortgage.propertyId)}</div>
                          <div className="text-xs">{getOwnershipLabel(mortgage)} ownership</div>
                        </td>
                        <td className="py-3 pr-4">{formatCurrency(mortgage.balance)}</td>
                        <td className="py-3 pr-4 font-medium text-emerald-400">
                          {formatCurrency(yourShare)}
                        </td>
                        <td className="py-3 pr-4">{formatInterestRate(mortgage.interestRate)}</td>
                        <td className="py-3 pr-4">
                          {formatCurrency(mortgage.monthlyPayment)}/mo
                        </td>
                        <td className="py-3 pr-4 capitalize text-muted">
                          {mortgage.type.replace("_", " ")}
                        </td>
                        <td className="py-3 pr-4 text-muted">
                          {formatDateUK(mortgage.fixedRateExpiry)}
                        </td>
                        <td className="py-3 pr-4 text-amber-400">
                          {formatDateUK(mortgage.remortgageAlertDate)}
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1">
                            <IconButton
                              onClick={() => {
                                setEditing(mortgage);
                                setModalOpen(true);
                              }}
                              label="Edit mortgage"
                              variant="edit"
                            />
                            <IconButton
                              onClick={() => setDeleting(mortgage)}
                              label="Delete mortgage"
                              variant="delete"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 md:hidden">
              {data.mortgages.map((mortgage) => {
                const yourShare = getMortgageUserShare(data, mortgage);
                const yourPayment = getMortgageUserMonthlyPayment(data, mortgage);
                return (
                  <div
                    key={mortgage.id}
                    className="rounded-lg bg-surface-elevated p-4 ring-1 ring-border"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-foreground">{mortgage.lender}</p>
                        <p className="text-xs text-muted">
                          {getPropertyAddress(mortgage.propertyId)}
                        </p>
                        <p className="text-xs text-muted">
                          Ownership: {getOwnershipLabel(mortgage)}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <IconButton
                          onClick={() => {
                            setEditing(mortgage);
                            setModalOpen(true);
                          }}
                          label="Edit mortgage"
                          variant="edit"
                        />
                        <IconButton
                          onClick={() => setDeleting(mortgage)}
                          label="Delete mortgage"
                          variant="delete"
                        />
                      </div>
                    </div>
                    <div className="mt-3 space-y-2 text-xs">
                      <div>
                        <span className="text-muted">Full balance </span>
                        <span className="text-foreground">{formatCurrency(mortgage.balance)}</span>
                      </div>
                      <div>
                        <span className="text-muted">Your share </span>
                        <span className="font-medium text-emerald-400">
                          {formatCurrency(yourShare)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-muted">Rate </span>
                          <span className="text-foreground">
                            {formatInterestRate(mortgage.interestRate)}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted">Full payment </span>
                          <span className="text-foreground">
                            {formatCurrency(mortgage.monthlyPayment)}/mo
                          </span>
                        </div>
                        <div>
                          <span className="text-muted">Your payment </span>
                          <span className="text-foreground">
                            {formatCurrency(yourPayment)}/mo
                          </span>
                        </div>
                        <div>
                          <span className="text-muted">Alert </span>
                          <span className="text-amber-400">
                            {formatDateUK(mortgage.remortgageAlertDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </SectionCard>

      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit Mortgage" : "Add Mortgage"}
        size="lg"
      >
        <MortgageForm
          key={editing?.id ?? "new"}
          initialValues={editing ?? undefined}
          properties={data.properties}
          onSubmit={(values) => {
            if (editing) {
              updateMortgage(editing.id, values);
            } else {
              addMortgage(values);
            }
            closeModal();
          }}
          onCancel={closeModal}
        />
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Mortgage"
        message={`Delete the ${deleting?.lender} mortgage (${formatCurrency(deleting?.balance ?? 0)})?`}
        onConfirm={() => {
          if (deleting) deleteMortgage(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </DashboardLayout>
  );
}
