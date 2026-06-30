"use client";

import { useState } from "react";
import type { ComplianceItem, ComplianceType, Property } from "@/lib/types";
import { formatDateInputValue } from "@/lib/format";
import {
  FormActions,
  FormField,
  FormGrid,
  SelectInput,
  TextAreaInput,
  TextInput,
} from "@/components/forms/form-field";
import {
  type FieldErrors,
  hasErrors,
  required,
  validDate,
} from "@/components/forms/validation";

export type ComplianceFormValues = Omit<ComplianceItem, "id">;

interface ComplianceFormProps {
  initialValues?: Partial<ComplianceItem>;
  properties: Property[];
  onSubmit: (values: ComplianceFormValues) => void;
  onCancel: () => void;
}

const typeOptions: { value: ComplianceType; label: string }[] = [
  { value: "gas_safety", label: "Gas Safety" },
  { value: "eicr", label: "EICR" },
  { value: "buildings_insurance", label: "Buildings Insurance" },
  { value: "mortgage_expiry", label: "Mortgage Expiry" },
  { value: "other", label: "Other" },
];

const defaultValues: ComplianceFormValues = {
  propertyId: "",
  type: "gas_safety",
  label: "",
  dueDate: new Date().toISOString().slice(0, 10),
  notes: "",
};

export function ComplianceForm({
  initialValues,
  properties,
  onSubmit,
  onCancel,
}: ComplianceFormProps) {
  const [propertyId, setPropertyId] = useState(
    initialValues?.propertyId ?? properties[0]?.id ?? ""
  );
  const [type, setType] = useState<ComplianceType>(
    initialValues?.type ?? defaultValues.type
  );
  const [label, setLabel] = useState(initialValues?.label ?? defaultValues.label);
  const [dueDate, setDueDate] = useState(
    initialValues?.dueDate
      ? formatDateInputValue(initialValues.dueDate)
      : defaultValues.dueDate
  );
  const [notes, setNotes] = useState(initialValues?.notes ?? "");
  const [errors, setErrors] = useState<FieldErrors<ComplianceFormValues>>({});

  const propertyOptions = properties.map((p) => ({
    value: p.id,
    label: p.address,
  }));

  function validate(): FieldErrors<ComplianceFormValues> {
    return {
      propertyId: required(propertyId, "Property"),
      label: required(label, "Label"),
      dueDate: validDate(dueDate, "Due date"),
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    onSubmit({
      propertyId,
      type,
      label: label.trim(),
      dueDate,
      notes: notes.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormGrid>
        <FormField label="Property" htmlFor="compliance-property" required error={errors.propertyId}>
          <SelectInput
            id="compliance-property"
            value={propertyId}
            onChange={setPropertyId}
            options={propertyOptions}
            placeholder="Select property"
            error={Boolean(errors.propertyId)}
          />
        </FormField>
        <FormField label="Type" htmlFor="compliance-type">
          <SelectInput
            id="compliance-type"
            value={type}
            onChange={(v) => setType(v as ComplianceType)}
            options={typeOptions}
          />
        </FormField>
      </FormGrid>

      <FormField label="Label" htmlFor="compliance-label" required error={errors.label}>
        <TextInput
          id="compliance-label"
          value={label}
          onChange={setLabel}
          placeholder="e.g. Gas Safety Certificate"
          error={Boolean(errors.label)}
        />
      </FormField>

      <FormField label="Due Date" htmlFor="compliance-due" required error={errors.dueDate}>
        <TextInput
          id="compliance-due"
          type="date"
          value={dueDate}
          onChange={setDueDate}
          error={Boolean(errors.dueDate)}
        />
      </FormField>

      <FormField label="Notes" htmlFor="compliance-notes">
        <TextAreaInput
          id="compliance-notes"
          value={notes}
          onChange={setNotes}
          placeholder="Optional notes"
        />
      </FormField>

      <FormActions
        onCancel={onCancel}
        submitLabel={initialValues?.id ? "Update Item" : "Add Compliance Item"}
      />
    </form>
  );
}
