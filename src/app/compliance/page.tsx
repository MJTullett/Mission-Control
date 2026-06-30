"use client";

import { useState } from "react";
import { AddButton } from "@/components/forms/action-buttons";
import { ComplianceForm } from "@/components/forms/compliance-form";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { FormModal } from "@/components/forms/form-modal";
import { ComplianceList, SectionCard } from "@/components/dashboard/section-card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { usePortfolio } from "@/context/portfolio-context";
import { getComplianceAlerts } from "@/lib/calculations";
import type { ComplianceItem } from "@/lib/types";

export default function CompliancePage() {
  const {
    data,
    getPropertyAddress,
    addCompliance,
    updateCompliance,
    deleteCompliance,
  } = usePortfolio();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ComplianceItem | null>(null);
  const [deleting, setDeleting] = useState<ComplianceItem | null>(null);

  const alerts = getComplianceAlerts(data);
  const allItems = [...data.compliance].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  return (
    <DashboardLayout
      title="Compliance"
      description="Gas safety, EICR, insurance, and mortgage renewal deadlines"
      actions={<AddButton onClick={() => setModalOpen(true)} label="Add Item" />}
    >
      {alerts.length > 0 && (
        <div className="mb-6 rounded-xl bg-amber-500/5 p-4 ring-1 ring-amber-500/20">
          <p className="text-sm font-medium text-amber-400">
            {alerts.length} items due within 90 days
          </p>
        </div>
      )}

      <SectionCard title="All Compliance Items">
        <ComplianceList
          items={allItems}
          getPropertyAddress={getPropertyAddress}
          onEdit={(item) => {
            setEditing(item);
            setModalOpen(true);
          }}
          onDelete={setDeleting}
        />
      </SectionCard>

      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit Compliance Item" : "Add Compliance Item"}
      >
        <ComplianceForm
          key={editing?.id ?? "new"}
          initialValues={editing ?? undefined}
          properties={data.properties}
          onSubmit={(values) => {
            if (editing) {
              updateCompliance(editing.id, values);
            } else {
              addCompliance(values);
            }
            closeModal();
          }}
          onCancel={closeModal}
        />
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Compliance Item"
        message={`Delete "${deleting?.label}"?`}
        onConfirm={() => {
          if (deleting) deleteCompliance(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </DashboardLayout>
  );
}
