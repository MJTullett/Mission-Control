"use client";

import { useState } from "react";
import { AddButton } from "@/components/forms/action-buttons";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { FormModal } from "@/components/forms/form-modal";
import { PropertyForm } from "@/components/forms/property-form";
import { PropertyCard } from "@/components/dashboard/property-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { usePortfolio } from "@/context/portfolio-context";
import { calculatePropertyMetrics } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import type { Property } from "@/lib/types";

export default function PropertiesPage() {
  const {
    data,
    getEntityName,
    getComplianceForProperty,
    addProperty,
    updateProperty,
    deleteProperty,
  } = usePortfolio();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState<Property | null>(null);

  const totalFullValue = data.properties.reduce((sum, p) => sum + p.currentValuation, 0);
  const totalYourValue = data.properties.reduce(
    (sum, p) => sum + calculatePropertyMetrics(p).userPropertyValue,
    0
  );
  const totalEquity = data.properties.reduce(
    (sum, p) => sum + calculatePropertyMetrics(p).userEquity,
    0
  );

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(property: Property) {
    setEditing(property);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  return (
    <DashboardLayout
      title="Properties"
      description={`${data.properties.length} investment properties · ${formatCurrency(totalYourValue)} your value`}
      actions={<AddButton onClick={openCreate} label="Add Property" />}
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryStat label="Full Portfolio Value" value={formatCurrency(totalFullValue)} />
        <SummaryStat label="Your Property Value" value={formatCurrency(totalYourValue)} />
        <SummaryStat label="Your Equity" value={formatCurrency(totalEquity)} />
        <SummaryStat label="Properties" value={String(data.properties.length)} />
      </div>

      <SectionCard title="All Properties">
        {data.properties.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            No properties yet. Add an entity under Entities if needed, then add your first
            investment property.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {data.properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                entityName={getEntityName(property.entityId)}
                complianceItems={getComplianceForProperty(property.id)}
                onEdit={() => openEdit(property)}
                onDelete={() => setDeleting(property)}
              />
            ))}
          </div>
        )}
      </SectionCard>

      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit Property" : "Add Property"}
        description="Track valuation, rent, mortgage, and ownership details."
        size="lg"
      >
        <PropertyForm
          key={editing?.id ?? "new"}
          initialValues={editing ?? undefined}
          entities={data.entities}
          onSubmit={(values) => {
            if (editing) {
              updateProperty(editing.id, values);
            } else {
              addProperty(values);
            }
            closeModal();
          }}
          onCancel={closeModal}
        />
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Property"
        message={`Are you sure you want to delete "${deleting?.address}"? Related mortgages and compliance items will also be removed.`}
        onConfirm={() => {
          if (deleting) deleteProperty(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </DashboardLayout>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface p-4 ring-1 ring-border">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold text-foreground">{value}</p>
    </div>
  );
}
