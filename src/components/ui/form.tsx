"use client";

import { cn } from "@/lib/utils/cn";

/** A labelled form field with an optional hint and error message. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      {error ? <span className="block text-sm text-red-700">{error}</span> : hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-ink placeholder:text-muted/60 transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(inputClass, props.className)} />;
}

/** A pill-shaped option the user can switch on and off. */
export function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors",
        selected ? "bg-brand-700 text-white ring-brand-700" : "bg-white text-ink ring-black/10 hover:bg-brand-50 hover:ring-brand-200",
      )}
    >
      {children}
    </button>
  );
}

/** A group of chips where exactly one is chosen. */
export function ChoiceGroup<T extends string>({
  value,
  options,
  onChange,
}: {
  /** null means nothing is chosen yet. */
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Chip key={o.value} selected={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </Chip>
      ))}
    </div>
  );
}
