"use client";

import { useState } from "react";
import type { Investment, InvestmentType } from "@/lib/types";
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

export type InvestmentFormValues = Omit<Investment, "id">;

interface InvestmentFormProps {
  initialValues?: Partial<Investment>;
  onSubmit: (values: InvestmentFormValues) => void;
  onCancel: () => void;
}

const typeOptions: { value: InvestmentType; label: string }[] = [
  { value: "pension", label: "Pension" },
  { value: "isa", label: "ISA" },
  { value: "gia", label: "GIA" },
  { value: "cash", label: "Cash" },
];

const defaultValues: InvestmentFormValues = {
  type: "isa",
  name: "",
  currentValue: 0,
  monthlyContribution: 0,
  projectedGrowthRate: 6,
};

export function InvestmentForm({
  initialValues,
  onSubmit,
  onCancel,
}: InvestmentFormProps) {
  const [type, setType] = useState<InvestmentType>(
    initialValues?.type ?? defaultValues.type
  );
  const [name, setName] = useState(initialValues?.name ?? defaultValues.name);
  const [currentValue, setCurrentValue] = useState(
    numberToInputString(initialValues?.currentValue ?? defaultValues.currentValue)
  );
  const [monthlyContribution, setMonthlyContribution] = useState(
    numberToInputString(
      initialValues?.monthlyContribution ?? defaultValues.monthlyContribution
    )
  );
  const [projectedGrowthRate, setProjectedGrowthRate] = useState(
    numberToInputString(
      initialValues?.projectedGrowthRate ?? defaultValues.projectedGrowthRate
    )
  );
  const [errors, setErrors] = useState<FieldErrors<InvestmentFormValues>>({});

  function validate(): FieldErrors<InvestmentFormValues> {
    const value = parseNumber(currentValue);
    const growth = parseNumber(projectedGrowthRate);

    return {
      name: required(name, "Name"),
      currentValue:
        validNumeric(currentValue, "Current value") ??
        minNumber(value, 0, "Current value"),
      projectedGrowthRate:
        validNumeric(projectedGrowthRate, "Growth rate") ??
        minNumber(growth, 0, "Growth rate") ??
        maxNumber(growth, 100, "Growth rate"),
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    onSubmit({
      type,
      name: name.trim(),
      currentValue: parseNumber(currentValue),
      monthlyContribution: parseNumber(monthlyContribution) || 0,
      projectedGrowthRate: parseNumber(projectedGrowthRate),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormGrid>
        <FormField label="Type" htmlFor="investment-type">
          <SelectInput
            id="investment-type"
            value={type}
            onChange={(v) => setType(v as InvestmentType)}
            options={typeOptions}
          />
        </FormField>
        <FormField label="Name" htmlFor="investment-name" required error={errors.name}>
          <TextInput
            id="investment-name"
            value={name}
            onChange={setName}
            placeholder="e.g. Stocks & Shares ISA"
            error={Boolean(errors.name)}
          />
        </FormField>
      </FormGrid>

      <FormGrid>
        <FormField
          label="Current Value"
          htmlFor="investment-value"
          required
          error={errors.currentValue}
        >
          <NumericInput
            id="investment-value"
            kind="currency"
            min={0}
            prefix="£"
            value={currentValue}
            onChange={setCurrentValue}
            error={Boolean(errors.currentValue)}
          />
        </FormField>
        <FormField label="Monthly Contribution" htmlFor="investment-contribution">
          <NumericInput
            id="investment-contribution"
            kind="currency"
            min={0}
            prefix="£"
            value={monthlyContribution}
            onChange={setMonthlyContribution}
          />
        </FormField>
      </FormGrid>

      <FormField
        label="Projected Growth Rate"
        htmlFor="investment-growth"
        error={errors.projectedGrowthRate}
        hint="Annual percentage return"
      >
        <NumericInput
          id="investment-growth"
          kind="percentage"
          min={0}
          max={100}
          suffix="%"
          value={projectedGrowthRate}
          onChange={setProjectedGrowthRate}
          error={Boolean(errors.projectedGrowthRate)}
        />
      </FormField>

      <FormActions
        onCancel={onCancel}
        submitLabel={initialValues?.id ? "Update Investment" : "Add Investment"}
      />
    </form>
  );
}
