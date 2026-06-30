"use client";

import { useState } from "react";
import type { Mortgage, MortgageType, Property } from "@/lib/types";
import { formatDateInputValue } from "@/lib/format";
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
  minNumber,
  parseNumber,
  required,
  validDate,
  validNumeric,
} from "@/components/forms/validation";

export type MortgageFormValues = Omit<Mortgage, "id">;

interface MortgageFormProps {
  initialValues?: Partial<Mortgage>;
  properties: Property[];
  onSubmit: (values: MortgageFormValues) => void;
  onCancel: () => void;
}

const mortgageTypeOptions: { value: MortgageType; label: string }[] = [
  { value: "interest_only", label: "Interest Only" },
  { value: "repayment", label: "Repayment" },
];

const defaultValues: MortgageFormValues = {
  lender: "",
  propertyId: "",
  balance: 0,
  interestRate: 0,
  monthlyPayment: 0,
  type: "interest_only",
  fixedRateExpiry: new Date().toISOString().slice(0, 10),
  remortgageAlertDate: new Date().toISOString().slice(0, 10),
};

export function MortgageForm({
  initialValues,
  properties,
  onSubmit,
  onCancel,
}: MortgageFormProps) {
  const [lender, setLender] = useState(initialValues?.lender ?? defaultValues.lender);
  const [propertyId, setPropertyId] = useState(
    initialValues?.propertyId ?? properties[0]?.id ?? ""
  );
  const [balance, setBalance] = useState(
    numberToInputString(initialValues?.balance ?? defaultValues.balance)
  );
  const [interestRate, setInterestRate] = useState(
    numberToInputString(initialValues?.interestRate ?? defaultValues.interestRate)
  );
  const [monthlyPayment, setMonthlyPayment] = useState(
    numberToInputString(initialValues?.monthlyPayment ?? defaultValues.monthlyPayment)
  );
  const [type, setType] = useState<MortgageType>(
    initialValues?.type ?? defaultValues.type
  );
  const [fixedRateExpiry, setFixedRateExpiry] = useState(
    initialValues?.fixedRateExpiry
      ? formatDateInputValue(initialValues.fixedRateExpiry)
      : defaultValues.fixedRateExpiry
  );
  const [remortgageAlertDate, setRemortgageAlertDate] = useState(
    initialValues?.remortgageAlertDate
      ? formatDateInputValue(initialValues.remortgageAlertDate)
      : defaultValues.remortgageAlertDate
  );
  const [errors, setErrors] = useState<FieldErrors<MortgageFormValues>>({});

  const propertyOptions = [
    { value: "home", label: "Primary Residence" },
    ...properties.map((p) => ({ value: p.id, label: p.address })),
  ];

  function validate(): FieldErrors<MortgageFormValues> {
    const balanceNum = parseNumber(balance);
    const rate = parseNumber(interestRate);

    return {
      lender: required(lender, "Lender"),
      propertyId: required(propertyId, "Property"),
      balance:
        validNumeric(balance, "Balance") ?? minNumber(balanceNum, 0, "Balance"),
      interestRate:
        validNumeric(interestRate, "Interest rate") ??
        minNumber(rate, 0, "Interest rate"),
      fixedRateExpiry: validDate(fixedRateExpiry, "Fixed rate expiry"),
      remortgageAlertDate: validDate(remortgageAlertDate, "Remortgage alert date"),
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    onSubmit({
      lender: lender.trim(),
      propertyId,
      balance: parseNumber(balance),
      interestRate: parseNumber(interestRate),
      monthlyPayment: parseNumber(monthlyPayment) || 0,
      type,
      fixedRateExpiry,
      remortgageAlertDate,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormGrid>
        <FormField label="Lender" htmlFor="mortgage-lender" required error={errors.lender}>
          <TextInput
            id="mortgage-lender"
            value={lender}
            onChange={setLender}
            placeholder="e.g. Example Bank"
            error={Boolean(errors.lender)}
          />
        </FormField>
        <FormField label="Property" htmlFor="mortgage-property" required error={errors.propertyId}>
          <SelectInput
            id="mortgage-property"
            value={propertyId}
            onChange={setPropertyId}
            options={propertyOptions}
            placeholder="Select property"
            error={Boolean(errors.propertyId)}
          />
        </FormField>
      </FormGrid>

      <FormGrid>
        <FormField label="Balance" htmlFor="mortgage-balance" required error={errors.balance}>
          <NumericInput
            id="mortgage-balance"
            kind="currency"
            min={0}
            prefix="£"
            value={balance}
            onChange={setBalance}
            error={Boolean(errors.balance)}
          />
        </FormField>
        <FormField label="Interest Rate" htmlFor="mortgage-rate" required error={errors.interestRate}>
          <NumericInput
            id="mortgage-rate"
            kind="interestRate"
            min={0}
            suffix="%"
            value={interestRate}
            onChange={setInterestRate}
            error={Boolean(errors.interestRate)}
          />
        </FormField>
      </FormGrid>

      <FormGrid>
        <FormField label="Monthly Payment" htmlFor="mortgage-payment">
          <NumericInput
            id="mortgage-payment"
            kind="currency"
            min={0}
            prefix="£"
            value={monthlyPayment}
            onChange={setMonthlyPayment}
          />
        </FormField>
        <FormField label="Type" htmlFor="mortgage-type">
          <SelectInput
            id="mortgage-type"
            value={type}
            onChange={(v) => setType(v as MortgageType)}
            options={mortgageTypeOptions}
          />
        </FormField>
      </FormGrid>

      <FormGrid>
        <FormField
          label="Fixed Rate Expiry"
          htmlFor="mortgage-expiry"
          required
          error={errors.fixedRateExpiry}
        >
          <TextInput
            id="mortgage-expiry"
            type="date"
            value={fixedRateExpiry}
            onChange={setFixedRateExpiry}
            error={Boolean(errors.fixedRateExpiry)}
          />
        </FormField>
        <FormField
          label="Remortgage Alert Date"
          htmlFor="mortgage-alert"
          required
          error={errors.remortgageAlertDate}
        >
          <TextInput
            id="mortgage-alert"
            type="date"
            value={remortgageAlertDate}
            onChange={setRemortgageAlertDate}
            error={Boolean(errors.remortgageAlertDate)}
          />
        </FormField>
      </FormGrid>

      <FormActions
        onCancel={onCancel}
        submitLabel={initialValues?.id ? "Update Mortgage" : "Add Mortgage"}
      />
    </form>
  );
}
