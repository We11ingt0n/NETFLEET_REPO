import { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'ghost' | 'danger';

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-base font-semibold hover:bg-accent-dim',
  ghost: 'bg-transparent text-ink border border-border hover:bg-base-hover',
  danger: 'bg-transparent text-danger border border-danger/40 hover:bg-danger-soft',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`rounded-xl px-4 py-2.5 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}
