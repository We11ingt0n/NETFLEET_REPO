import { ReactNode } from 'react';
import { Card } from './Card';

/**
 * Cartão de indicador numérico — número grande em destaque (peso 700),
 * rótulo secundário discreto abaixo. É o bloco repetido do dashboard,
 * então mantém tipografia consistente com a escala definida no design system.
 */
export function StatCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string;
  value: string | number;
  helper?: string;
  icon?: ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <span className="text-sm text-ink-secondary">{label}</span>
        {icon}
      </div>
      <div className="mt-3 text-3xl font-bold tracking-tight">{value}</div>
      {helper && <div className="mt-1 text-xs text-ink-tertiary">{helper}</div>}
    </Card>
  );
}
