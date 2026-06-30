"use client";

import { useState } from "react";
import type { Entity, EntityType } from "@/lib/types";
import { NumericInput } from "@/components/forms/numeric-input";
import { numberToInputString } from "@/components/forms/numeric-utils";
import {
  FormActions,
  FormField,
  FormGrid,
  SelectInput,
  TextInput,
} from "@/components/forms/form-field";
import {
  type FieldErrors,
  hasErrors,
  maxNumber,
  minNumber,
  parseNumber,
  required,
  validNumeric,
} from "@/components/forms/validation";

export type EntityFormValues = Omit<Entity, "id">;

interface EntityFormProps {
  initialValues?: Partial<Entity>;
  onSubmit: (values: EntityFormValues) => void;
  onCancel: () => void;
}

const entityTypeOptions: { value: EntityType; label: string }[] = [
  { value: "personal", label: "Personal" },
  { value: "murren_estates", label: "Limited company" },
  { value: "tullett_estates", label: "Joint venture company" },
];

const defaultValues: EntityFormValues = {
  name: "",
  type: "personal",
  ownershipPercentage: 100,
};

export function EntityForm({ initialValues, onSubmit, onCancel }: EntityFormProps) {
  const [name, setName] = useState(initialValues?.name ?? defaultValues.name);
  const [type, setType] = useState<EntityType>(
    initialValues?.type ?? defaultValues.type
  );
  const [ownershipPercentage, setOwnershipPercentage] = useState(
    numberToInputString(
      initialValues?.ownershipPercentage ?? defaultValues.ownershipPercentage
    )
  );
  const [errors, setErrors] = useState<FieldErrors<EntityFormValues>>({});

  function validate(): FieldErrors<EntityFormValues> {
    const ownership = parseNumber(ownershipPercentage);
    return {
      name: required(name, "Name"),
      ownershipPercentage:
        validNumeric(ownershipPercentage, "Ownership") ??
        minNumber(ownership, 0, "Ownership") ??
        maxNumber(ownership, 100, "Ownership"),
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    onSubmit({
      name: name.trim(),
      type,
      ownershipPercentage: parseNumber(ownershipPercentage),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Name" htmlFor="entity-name" required error={errors.name}>
        <TextInput
          id="entity-name"
          value={name}
          onChange={setName}
          placeholder="e.g. Example Holdings Ltd"
          error={Boolean(errors.name)}
        />
      </FormField>

      <FormGrid>
        <FormField label="Type" htmlFor="entity-type" required>
          <SelectInput
            id="entity-type"
            value={type}
            onChange={(v) => setType(v as EntityType)}
            options={entityTypeOptions}
          />
        </FormField>
        <FormField
          label="Your Ownership"
          htmlFor="entity-ownership"
          required
          error={errors.ownershipPercentage}
          hint="Percentage of this entity you personally own"
        >
          <NumericInput
            id="entity-ownership"
            kind="ownership"
            min={0}
            max={100}
            suffix="%"
            value={ownershipPercentage}
            onChange={setOwnershipPercentage}
            error={Boolean(errors.ownershipPercentage)}
          />
        </FormField>
      </FormGrid>

      <FormActions onCancel={onCancel} submitLabel={initialValues?.id ? "Update" : "Add Entity"} />
    </form>
  );
}
