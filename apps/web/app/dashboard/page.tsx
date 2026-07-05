'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { DashboardResponse } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { FleetAvailabilityGauge } from '@/components/ui/FleetAvailabilityGauge';

const STATUS_LABELS: Record<string, string> = {
  ATIVO: 'Ativos',
  EM_MANUTENCAO: 'Em manutenção',
  INATIVO: 'Inativos',
  VENDIDO: 'Vendidos',
};

export default function DashboardPage() {
  const token = useRequireAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api
      .get<DashboardResponse>('/bi/dashboard', token)
      .then(setData)
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os dados do dashboard.');
      });
  }, [token]);

  if (error) {
    return (
      <Card className="text-danger">
        <p>{error}</p>
      </Card>
    );
  }

  if (!data) {
    return <DashboardSkeleton />;
  }

  const { fleetOverview, alerts } = data;
  const alertCards = [
    {
      label: 'Motoristas com CNH vencendo',
      count: alerts.summary.driversWithExpiringCnhCount,
      tone: 'warning' as const,
    },
    {
      label: 'Itens abaixo do estoque mínimo',
      count: alerts.summary.itemsBelowMinimumCount,
      tone: 'warning' as const,
    },
    {
      label: 'Ordens de serviço em aberto',
      count: alerts.summary.openMaintenanceOrdersCount,
      tone: 'accent' as const,
    },
    {
      label: 'Manutenções preventivas vencidas',
      count: alerts.summary.dueMaintenancePlansCount,
      tone: 'danger' as const,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Hero: gauge de disponibilidade + resumo por status */}
      <Card className="flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col items-center gap-2 md:items-start">
          <span className="text-sm text-ink-secondary">Frota operacional</span>
          <h2 className="text-2xl font-bold">{fleetOverview.total} veículos cadastrados</h2>
          <p className="max-w-xs text-sm text-ink-tertiary">
            Disponibilidade calculada sobre veículos ativos e em manutenção
            (frota vendida ou inativa não entra na conta).
          </p>
        </div>
        <FleetAvailabilityGauge percentage={fleetOverview.availabilityPercentage} />
      </Card>

      {/* Distribuição por status */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Object.entries(fleetOverview.byStatus).map(([status, count]) => (
          <StatCard key={status} label={STATUS_LABELS[status] ?? status} value={count} />
        ))}
      </div>

      {/* Alertas operacionais */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Alertas operacionais</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {alertCards.map((alert) => (
            <Card key={alert.label} className="flex flex-col gap-3">
              <Badge tone={alert.count > 0 ? alert.tone : 'neutral'}>
                {alert.count > 0 ? 'Requer atenção' : 'Tudo certo'}
              </Badge>
              <div className="text-2xl font-bold">{alert.count}</div>
              <div className="text-sm text-ink-secondary">{alert.label}</div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Card className="h-56 animate-pulse" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="h-28 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
