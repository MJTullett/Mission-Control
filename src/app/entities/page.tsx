"use client";

import { useState } from "react";
import { AddButton, IconButton } from "@/components/forms/action-buttons";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { EntityForm } from "@/components/forms/entity-form";
import { FormModal } from "@/components/forms/form-modal";
import { SectionCard } from "@/components/dashboard/section-card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { usePortfolio } from "@/context/portfolio-context";
import { formatOwnership } from "@/lib/format";
import type { Entity } from "@/lib/types";

export default function EntitiesPage() {
  const { data, addEntity, updateEntity, deleteEntity } = usePortfolio();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Entity | null>(null);
  const [deleting, setDeleting] = useState<Entity | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  return (
    <DashboardLayout
      title="Entities"
      description="Ownership structures for your property portfolio"
      actions={<AddButton onClick={() => setModalOpen(true)} label="Add Entity" />}
    >
      <SectionCard title="Ownership Entities">
        {data.entities.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            No entities yet. Add a personal or company ownership structure before linking
            properties.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.entities.map((entity) => {
              const properties = data.properties.filter((p) => p.entityId === entity.id);
              return (
                <div
                  key={entity.id}
                  className="rounded-xl bg-surface-elevated p-5 ring-1 ring-border"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground">{entity.name}</h3>
                      <p className="mt-1 text-sm text-emerald-400">
                        {formatOwnership(entity.ownershipPercentage)} your ownership
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <IconButton
                        onClick={() => {
                          setEditing(entity);
                          setModalOpen(true);
                        }}
                        label="Edit entity"
                        variant="edit"
                      />
                      <IconButton
                        onClick={() => {
                          setDeleteError(null);
                          setDeleting(entity);
                        }}
                        label="Delete entity"
                        variant="delete"
                      />
                    </div>
                  </div>
                  <p className="mt-4 text-xs text-muted">
                    {properties.length} propert{properties.length === 1 ? "y" : "ies"}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {properties.map((p) => (
                      <li key={p.id} className="truncate text-xs text-muted">
                        {p.address}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit Entity" : "Add Entity"}
      >
        <EntityForm
          key={editing?.id ?? "new"}
          initialValues={editing ?? undefined}
          onSubmit={(values) => {
            if (editing) {
              updateEntity(editing.id, values);
            } else {
              addEntity(values);
            }
            closeModal();
          }}
          onCancel={closeModal}
        />
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Entity"
        message={
          deleteError ??
          `Are you sure you want to delete "${deleting?.name}"? This cannot be undone.`
        }
        confirmLabel={deleteError ? "OK" : "Delete"}
        destructive={!deleteError}
        onConfirm={() => {
          if (deleteError) {
            setDeleting(null);
            setDeleteError(null);
            return;
          }
          if (deleting) {
            const result = deleteEntity(deleting.id);
            if (!result.success) {
              setDeleteError(result.error ?? "Unable to delete entity.");
              return;
            }
          }
          setDeleting(null);
        }}
        onCancel={() => {
          setDeleting(null);
          setDeleteError(null);
        }}
      />
    </DashboardLayout>
  );
}
