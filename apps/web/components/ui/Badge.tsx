import { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'accent' | 'danger' | 'warning';

const toneStyles: Record<BadgeTone, string> = {
  neutral: 'bg-white/5 text-ink-secondary',
  accent: 'bg-accent-soft text-accent',
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
};

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${toneStyles[tone]}`}
    >
      {children}
    </span>
  );
}
