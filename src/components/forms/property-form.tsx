"use client";

import { useState } from "react";
import type { Entity, Property } from "@/lib/types";
import { NumericInput } from "@/components/forms/numeric-input";
import { numberToInputString } from "@/components/forms/numeric-utils";
import {
  FormActions,
  FormField,
  FormGrid,
  SelectInput,
  TextAreaInput,
  TextInput,
} from "@/components/forms/form-field";
import { ToggleInput } from "@/components/forms/toggle-input";
import {
  type FieldErrors,
  hasErrors,
  maxNumber,
  minNumber,
  parseNumber,
  parseOptionalNumber,
  required,
  validNumeric,
} from "@/components/forms/validation";

export type PropertyFormValues = Omit<Property, "id" | "complianceDates">;

interface PropertyFormProps {
  initialValues?: Partial<Property>;
  entities: Entity[];
  onSubmit: (values: PropertyFormValues) => void;
  onCancel: () => void;
}

const defaultValues: PropertyFormValues = {
  address: "",
  entityId: "",
  ownershipPercentage: 100,
  currentValuation: 0,
  mortgageBalance: 0,
  monthlyMortgagePayment: 0,
  monthlyRent: 0,
  managementFeePercent: 10,
  notes: "",
  isHome: false,
  includeInNetWorth: true,
};

export function PropertyForm({
  initialValues,
  entities,
  onSubmit,
  onCancel,
}: PropertyFormProps) {
  const [address, setAddress] = useState(initialValues?.address ?? defaultValues.address);
  const [entityId, setEntityId] = useState(
    initialValues?.entityId ?? entities[0]?.id ?? ""
  );
  const [ownershipPercentage, setOwnershipPercentage] = useState(
    numberToInputString(initialValues?.ownershipPercentage ?? defaultValues.ownershipPercentage)
  );
  const [currentValuation, setCurrentValuation] = useState(
    numberToInputString(initialValues?.currentValuation ?? defaultValues.currentValuation)
  );
  const [mortgageBalance, setMortgageBalance] = useState(
    numberToInputString(initialValues?.mortgageBalance ?? defaultValues.mortgageBalance)
  );
  const [plannedMortgageBalance, setPlannedMortgageBalance] = useState(
    initialValues?.plannedMortgageBalance != null
      ? numberToInputString(initialValues.plannedMortgageBalance)
      : ""
  );
  const [monthlyMortgagePayment, setMonthlyMortgagePayment] = useState(
    numberToInputString(
      initialValues?.monthlyMortgagePayment ?? defaultValues.monthlyMortgagePayment
    )
  );
  const [monthlyRent, setMonthlyRent] = useState(
    numberToInputString(initialValues?.monthlyRent ?? defaultValues.monthlyRent)
  );
  const [managementFeePercent, setManagementFeePercent] = useState(
    numberToInputString(
      initialValues?.managementFeePercent ?? defaultValues.managementFeePercent
    )
  );
  const [notes, setNotes] = useState(initialValues?.notes ?? "");
  const [isHome, setIsHome] = useState(
    initialValues?.isHome ?? defaultValues.isHome
  );
  const [includeInNetWorth, setIncludeInNetWorth] = useState(
    initialValues?.includeInNetWorth ?? defaultValues.includeInNetWorth
  );
  const [errors, setErrors] = useState<FieldErrors<PropertyFormValues>>({});

  function validate(): FieldErrors<PropertyFormValues> {
    const valuation = parseNumber(currentValuation);
    const ownership = parseNumber(ownershipPercentage);
    const mgmt = parseNumber(managementFeePercent);

    return {
      address: required(address, "Address"),
      entityId: required(entityId, "Entity"),
      currentValuation:
        validNumeric(currentValuation, "Valuation") ??
        minNumber(valuation, 0, "Valuation"),
      ownershipPercentage:
        validNumeric(ownershipPercentage, "Ownership") ??
        minNumber(ownership, 0, "Ownership") ??
        maxNumber(ownership, 100, "Ownership"),
      managementFeePercent:
        validNumeric(managementFeePercent, "Management fee") ??
        minNumber(mgmt, 0, "Management fee") ??
        maxNumber(mgmt, 100, "Management fee"),
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    onSubmit({
      address: address.trim(),
      entityId,
      ownershipPercentage: parseNumber(ownershipPercentage),
      currentValuation: parseNumber(currentValuation),
      mortgageBalance: parseNumber(mortgageBalance) || 0,
      plannedMortgageBalance: parseOptionalNumber(plannedMortgageBalance),
      monthlyMortgagePayment: parseNumber(monthlyMortgagePayment) || 0,
      monthlyRent: parseNumber(monthlyRent) || 0,
      managementFeePercent: parseNumber(managementFeePercent),
      notes: notes.trim() || undefined,
      isHome,
      includeInNetWorth,
    });
  }

  const entityOptions = entities.map((e) => ({ value: e.id, label: e.name }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Address" htmlFor="property-address" required error={errors.address}>
        <TextInput
          id="property-address"
          value={address}
          onChange={setAddress}
          placeholder="e.g. 12 Example Street"
          error={Boolean(errors.address)}
        />
      </FormField>

      <FormGrid>
        <FormField label="Ownership Entity" htmlFor="property-entity" required error={errors.entityId}>
          <SelectInput
            id="property-entity"
            value={entityId}
            onChange={setEntityId}
            options={entityOptions}
            placeholder="Select entity"
            error={Boolean(errors.entityId)}
          />
        </FormField>
        <FormField
          label="Your Ownership %"
          htmlFor="property-ownership"
          required
          error={errors.ownershipPercentage}
        >
          <NumericInput
            id="property-ownership"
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

      <FormGrid>
        <FormField
          label="Current Valuation"
          htmlFor="property-valuation"
          required
          error={errors.currentValuation}
        >
          <NumericInput
            id="property-valuation"
            kind="currency"
            min={0}
            prefix="£"
            value={currentValuation}
            onChange={setCurrentValuation}
            error={Boolean(errors.currentValuation)}
          />
        </FormField>
        <FormField label="Mortgage Balance" htmlFor="property-mortgage">
          <NumericInput
            id="property-mortgage"
            kind="currency"
            min={0}
            prefix="£"
            value={mortgageBalance}
            onChange={setMortgageBalance}
          />
        </FormField>
      </FormGrid>

      <FormGrid>
        <FormField label="Planned Mortgage" htmlFor="property-planned-mortgage" hint="Optional">
          <NumericInput
            id="property-planned-mortgage"
            kind="currency"
            min={0}
            prefix="£"
            value={plannedMortgageBalance}
            onChange={setPlannedMortgageBalance}
          />
        </FormField>
        <FormField label="Monthly Mortgage Payment" htmlFor="property-mortgage-payment">
          <NumericInput
            id="property-mortgage-payment"
            kind="currency"
            min={0}
            prefix="£"
            value={monthlyMortgagePayment}
            onChange={setMonthlyMortgagePayment}
          />
        </FormField>
      </FormGrid>

      <FormGrid>
        <FormField label="Monthly Rent" htmlFor="property-rent">
          <NumericInput
            id="property-rent"
            kind="currency"
            min={0}
            prefix="£"
            value={monthlyRent}
            onChange={setMonthlyRent}
          />
        </FormField>
        <FormField
          label="Management Fee"
          htmlFor="property-mgmt"
          error={errors.managementFeePercent}
        >
          <NumericInput
            id="property-mgmt"
            kind="percentage"
            min={0}
            max={100}
            suffix="%"
            value={managementFeePercent}
            onChange={setManagementFeePercent}
            error={Boolean(errors.managementFeePercent)}
          />
        </FormField>
      </FormGrid>

      <div className="space-y-3">
        <ToggleInput
          id="property-is-home"
          label="This is my home"
          description="Only one property can be marked as your home at a time."
          checked={isHome}
          onChange={setIsHome}
        />
        <ToggleInput
          id="property-include-net-worth"
          label="Include in net worth"
          description="When off, this property's value, equity, and mortgage debt are excluded from dashboard totals."
          checked={includeInNetWorth}
          onChange={setIncludeInNetWorth}
        />
      </div>

      <FormField label="Notes" htmlFor="property-notes">
        <TextAreaInput
          id="property-notes"
          value={notes}
          onChange={setNotes}
          placeholder="Optional notes"
        />
      </FormField>

      <FormActions
        onCancel={onCancel}
        submitLabel={initialValues?.id ? "Update Property" : "Add Property"}
      />
    </form>
  );
}
