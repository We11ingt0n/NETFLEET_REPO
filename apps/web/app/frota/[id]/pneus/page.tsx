'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDate } from '@/lib/dates';
import {
  Vehicle,
  Tire,
  TireInstallation,
  PaginatedResponse,
  isInstallationActive,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

/**
 * O "jogo de pneus" do veículo: quais posições estão ocupadas agora e por qual pneu.
 * Esta tela não existe em nenhum outro módulo — é a primeira vez que cruzamos
 * Frota com Pneus na interface, reaproveitando GET /vehicles/:vehicleId/tires.
 */
export default function VehicleTiresPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [installations, setInstallations] = useState<TireInstallation[]>([]);
  const [tireMap, setTireMap] = useState<Map<string, Tire>>(new Map());
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      const [vehicleData, installationsData, tiresResponse] = await Promise.all([
        api.get<Vehicle>(`/vehicles/${params.id}`, token),
        api.get<TireInstallation[]>(`/vehicles/${params.id}/tires`, token),
        api.get<PaginatedResponse<Tire>>('/tires?pageSize=200', token),
      ]);
      setVehicle(vehicleData);
      setInstallations(installationsData);
      setTireMap(new Map(tiresResponse.items.map((t) => [t.id, t])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os pneus do veículo.');
    }
  }, [token, params.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const active = installations.filter(isInstallationActive);
  const historical = installations.filter((i) => !isInstallationActive(i));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Jogo de pneus — {vehicle ? vehicle.plate : '...'}</h2>
          <p className="text-sm text-ink-secondary">Posições ocupadas atualmente</p>
        </div>
        <Button variant="ghost" onClick={() => router.push(`/frota/${params.id}`)}>
          Voltar ao veículo
        </Button>
      </div>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!vehicle && !error && <Card className="h-32 animate-pulse" />}

      {vehicle && active.length === 0 && (
        <Card className="text-center text-ink-secondary">
          Nenhum pneu instalado neste veículo no momento.
        </Card>
      )}

      {active.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((installation) => {
            const tire = tireMap.get(installation.tireId);
            return (
              <Card
                key={installation.id}
                className="cursor-pointer hover:bg-base-hover"
                onClick={() => (window.location.href = `/pneus/${installation.tireId}`)}
              >
                <Badge tone="accent">{installation.position}</Badge>
                <div className="mt-3 text-lg font-semibold">{tire?.serialNumber ?? '—'}</div>
                <div className="text-sm text-ink-secondary">
                  {tire ? `${tire.brand} ${tire.model}` : ''}
                </div>
                <div className="mt-2 text-xs text-ink-tertiary">
                  Instalado em {formatDate(installation.installedAt)}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {historical.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Histórico de pneus já removidos</h3>
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-ink-secondary">
                  <th className="px-6 py-3 font-medium">Pneu</th>
                  <th className="px-6 py-3 font-medium">Posição</th>
                  <th className="px-6 py-3 font-medium">Instalado em</th>
                  <th className="px-6 py-3 font-medium">Removido em</th>
                </tr>
              </thead>
              <tbody>
                {historical.map((installation) => (
                  <tr key={installation.id} className="border-b border-border last:border-0">
                    <td className="px-6 py-4 font-medium">
                      {tireMap.get(installation.tireId)?.serialNumber ?? '—'}
                    </td>
                    <td className="px-6 py-4 text-ink-secondary">{installation.position}</td>
                    <td className="px-6 py-4 text-ink-secondary">{formatDate(installation.installedAt)}</td>
                    <td className="px-6 py-4 text-ink-secondary">
                      {installation.removedAt ? formatDate(installation.removedAt) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}
