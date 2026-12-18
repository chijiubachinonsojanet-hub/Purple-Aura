import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "~/lib/cn";

const control =
  "w-full rounded-md border border-line bg-ivory-50 px-4 py-3 text-[0.9375rem] text-ink-900 placeholder:text-ink-300 transition-[border-color,box-shadow] duration-200 hover:border-aura-200 focus:border-aura-500 focus:outline-none focus:ring-4 focus:ring-aura-100 aria-invalid:border-error";

interface FieldShellProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (ids: { id: string; describedBy?: string }) => ReactNode;
  className?: string;
}

/** Label, hint and error wiring shared by every form control. */
function FieldShell({ label, hint, error, required, children, className }: FieldShellProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink-700">
        {label}
        {required && <span className="ml-1 text-aura-500" aria-hidden>*</span>}
      </label>
      {children({ id, describedBy })}
      {hint && !error && <p id={hintId} className="text-xs text-ink-500">{hint}</p>}
      {error && <p id={errorId} className="text-xs font-medium text-error">{error}</p>}
    </div>
  );
}

type Shared = { label: string; hint?: string; error?: string; className?: string };

export function TextField({
  label, hint, error, className, required, ...props
}: Shared & ComponentPropsWithoutRef<"input">) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required} className={className}>
      {({ id, describedBy }) => (
        <input id={id} required={required} aria-invalid={!!error || undefined}
          aria-describedby={describedBy} className={control} {...props} />
      )}
    </FieldShell>
  );
}

export function TextAreaField({
  label, hint, error, className, required, rows = 5, ...props
}: Shared & ComponentPropsWithoutRef<"textarea">) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required} className={className}>
      {({ id, describedBy }) => (
        <textarea id={id} rows={rows} required={required} aria-invalid={!!error || undefined}
          aria-describedby={describedBy} className={cn(control, "resize-y")} {...props} />
      )}
    </FieldShell>
  );
}

export function SelectField({
  label, hint, error, className, required, options, placeholder = "Select…", ...props
}: Shared & ComponentPropsWithoutRef<"select"> & {
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required} className={className}>
      {({ id, describedBy }) => (
        <select id={id} required={required} aria-invalid={!!error || undefined}
          aria-describedby={describedBy} defaultValue={props.value === undefined ? "" : undefined} className={cn(control, "appearance-none")} {...props}>
          <option value="" disabled>{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}
