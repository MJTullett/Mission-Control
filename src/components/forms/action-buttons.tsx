"use client";

import { Plus } from "@/components/icons";
import { cn } from "@/lib/utils";

interface AddButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export function AddButton({ onClick, label = "Add", className }: AddButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500",
        className
      )}
    >
      <Plus className="h-4 w-4" />
      {label}
    </button>
  );
}

interface IconButtonProps {
  onClick: () => void;
  label: string;
  variant?: "edit" | "delete";
  className?: string;
}

export function IconButton({
  onClick,
  label,
  variant = "edit",
  className,
}: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "rounded-lg p-2 text-muted transition-colors ring-1 ring-border hover:text-foreground",
        variant === "edit" && "hover:bg-surface-elevated hover:ring-border-subtle",
        variant === "delete" && "hover:bg-rose-500/10 hover:text-rose-400 hover:ring-rose-500/20",
        className
      )}
    >
      {variant === "edit" ? (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ) : (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      )}
    </button>
  );
}
