import { HTMLAttributes } from 'react';

/**
 * Card grande, cantos suaves, borda de 1px sutil — a superfície base de
 * praticamente toda a interface do NexFleet (spec do prompt mestre: "cards grandes").
 */
export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-border bg-base-raised p-6 ${className}`}
      {...props}
    />
  );
}
