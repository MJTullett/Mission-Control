/**
 * Shared form component exports for Mission Control CRUD.
 * Forms accept onSubmit callbacks with typed values — swap the handler
 * for Supabase mutations when connecting the backend.
 */
export { AddButton, IconButton } from "./action-buttons";
export { ConfirmDialog } from "./confirm-dialog";
export { ComplianceForm, type ComplianceFormValues } from "./compliance-form";
export { EntityForm, type EntityFormValues } from "./entity-form";
export {
  FormActions,
  FormField,
  FormGrid,
  SelectInput,
  TextAreaInput,
  TextInput,
} from "./form-field";
export { FormModal } from "./form-modal";
export { InvestmentForm, type InvestmentFormValues } from "./investment-form";
export { MortgageForm, type MortgageFormValues } from "./mortgage-form";
export { NumericInput, type NumericInputProps } from "./numeric-input";
export {
  formatNumericOnBlur,
  numberToInputString,
  NUMERIC_KIND_CONFIG,
  type NumericInputKind,
} from "./numeric-utils";
export { PropertyForm, type PropertyFormValues } from "./property-form";
export {
  hasErrors,
  maxNumber,
  minNumber,
  parseNumber,
  parseOptionalNumber,
  required,
  validDate,
  validNumeric,
  type FieldErrors,
} from "./validation";
