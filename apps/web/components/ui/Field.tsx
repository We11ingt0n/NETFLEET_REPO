import { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

/**
 * Wrapper de rótulo + controle, usado por Input e Select para manter
 * espaçamento e tipografia consistentes em todos os formulários do NexFleet.
 */
function FieldShell({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm text-ink-secondary">
          {label}
        </label>
      )}
      {children}
    </div>
  );
}

const controlClass =
  'w-full rounded-xl border border-border bg-base px-3.5 py-2.5 text-sm outline-none focus:border-accent disabled:opacity-50';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Input({ label, id, className = '', ...props }: InputProps) {
  return (
    <FieldShell label={label} htmlFor={id!}>
      <input id={id} className={`${controlClass} ${className}`} {...props} />
    </FieldShell>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export function Select({ label, id, options, placeholder, className = '', ...props }: SelectProps) {
  return (
    <FieldShell label={label} htmlFor={id!}>
      <select id={id} className={`${controlClass} ${className}`} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
