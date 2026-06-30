"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-xs font-medium text-muted">
        {label}
        {required && <span className="ml-0.5 text-rose-400">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}

const inputClassName =
  "w-full rounded-lg bg-surface-elevated px-3 py-2.5 text-sm text-foreground ring-1 ring-border placeholder:text-muted/60 focus:outline-none focus:ring-emerald-500/50 disabled:opacity-50";

interface TextInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "date" | "number";
  step?: string;
  min?: string;
  max?: string;
  prefix?: string;
  suffix?: string;
  disabled?: boolean;
  error?: boolean;
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  step,
  min,
  max,
  prefix,
  suffix,
  disabled,
  error,
}: TextInputProps) {
  return (
    <div className="relative">
      {prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">
          {prefix}
        </span>
      )}
      <input
        id={id}
        type={type}
        value={value}
        step={step}
        min={min}
        max={max}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          inputClassName,
          prefix && "pl-7",
          suffix && "pr-8",
          error && "ring-rose-500/50"
        )}
      />
      {suffix && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
          {suffix}
        </span>
      )}
    </div>
  );
}

interface SelectInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
}

export function SelectInput({
  id,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  error,
}: SelectInputProps) {
  return (
    <select
      id={id}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputClassName, error && "ring-rose-500/50")}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

interface TextAreaInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  error?: boolean;
}

export function TextAreaInput({
  id,
  value,
  onChange,
  placeholder,
  rows = 3,
  error,
}: TextAreaInputProps) {
  return (
    <textarea
      id={id}
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputClassName, "resize-y", error && "ring-rose-500/50")}
    />
  );
}

interface FormGridProps {
  children: ReactNode;
  columns?: 1 | 2;
}

export function FormGrid({ children, columns = 2 }: FormGridProps) {
  return (
    <div
      className={cn(
        "grid gap-4",
        columns === 2 && "sm:grid-cols-2"
      )}
    >
      {children}
    </div>
  );
}

interface FormActionsProps {
  onCancel: () => void;
  submitLabel?: string;
  isSubmitting?: boolean;
}

export function FormActions({
  onCancel,
  submitLabel = "Save",
  isSubmitting,
}: FormActionsProps) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        disabled={isSubmitting}
        className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted ring-1 ring-border transition-colors hover:bg-surface-elevated hover:text-foreground disabled:opacity-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
      >
        {isSubmitting ? "Saving…" : submitLabel}
      </button>
    </div>
  );
}
