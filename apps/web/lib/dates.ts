/**
 * Espelha no cliente a mesma janela de alerta usada pelo backend
 * (DriverEntity.isCnhExpiringSoon, 30 dias) apenas para decidir a cor do badge —
 * a regra de negócio de verdade continua vivendo no backend.
 */
export function getCnhBadgeTone(cnhExpiration: string): 'accent' | 'warning' | 'danger' {
  const expiration = new Date(cnhExpiration);
  const now = new Date();
  const in30Days = new Date();
  in30Days.setDate(now.getDate() + 30);

  if (expiration.getTime() < now.getTime()) return 'danger';
  if (expiration.getTime() <= in30Days.getTime()) return 'warning';
  return 'accent';
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR');
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
