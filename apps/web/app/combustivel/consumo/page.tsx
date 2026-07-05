'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatCurrency } from '@/lib/format';
import { ConsumptionReport, PaginatedResponse, Vehicle } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';

export default function ConsumptionReportPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState('');
  const [report, setReport] = useState<ConsumptionReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api
      .get<PaginatedResponse<Vehicle>>('/vehicles?pageSize=100', token)
      .then((response) => setVehicles(response.items));
  }, [token]);

  const fetchReport = useCallback(async () => {
    if (!token || !vehicleId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<ConsumptionReport>(`/fuel/reports/consumption?vehicleId=${vehicleId}`, token);
      setReport(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível calcular o consumo.');
    } finally {
      setLoading(false);
    }
  }, [token, vehicleId]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Relatório de consumo</h2>
          <p className="text-sm text-ink-secondary">
            Calculado entre abastecimentos consecutivos de tanque cheio
          </p>
        </div>
        <Button variant="ghost" onClick={() => router.push('/combustivel')}>
          Voltar
        </Button>
      </div>

      <Card className="flex items-end gap-4">
        <div className="w-64">
          <Select
            id="vehicleId"
            label="Veículo"
            placeholder="Selecione um veículo"
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            options={vehicles.map((v) => ({ value: v.id, label: v.plate }))}
          />
        </div>
        <Button onClick={fetchReport} disabled={loading || !vehicleId}>
          {loading ? 'Calculando...' : 'Calcular consumo'}
        </Button>
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {report && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <span className="text-sm text-ink-secondary">Consumo médio</span>
              <div className="mt-2 text-3xl font-bold tracking-tight">
                {report.averageKmPerLiter != null ? `${report.averageKmPerLiter.toFixed(2)} km/l` : '—'}
              </div>
            </Card>
            <Card>
              <span className="text-sm text-ink-secondary">Custo médio por km</span>
              <div className="mt-2 text-3xl font-bold tracking-tight">
                {report.averageCostPerKm != null ? formatCurrency(report.averageCostPerKm) : '—'}
              </div>
            </Card>
          </div>

          {report.segments.length === 0 ? (
            <Card className="text-center text-ink-secondary">
              Não há abastecimentos de tanque cheio suficientes para calcular o consumo deste veículo.
            </Card>
          ) : (
            <Card className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-ink-secondary">
                    <th className="px-6 py-3.5 font-medium">Distância</th>
                    <th className="px-6 py-3.5 font-medium">Litros consumidos</th>
                    <th className="px-6 py-3.5 font-medium">Consumo</th>
                    <th className="px-6 py-3.5 font-medium">Custo/km</th>
                  </tr>
                </thead>
                <tbody>
                  {report.segments.map((segment, index) => (
                    <tr key={index} className="border-b border-border last:border-0">
                      <td className="px-6 py-4 font-medium">
                        {segment.distanceKm.toLocaleString('pt-BR')} km
                      </td>
                      <td className="px-6 py-4 text-ink-secondary">
                        {segment.litersConsumed.toLocaleString('pt-BR')} L
                      </td>
                      <td className="px-6 py-4 text-ink-secondary">{segment.kmPerLiter.toFixed(2)} km/l</td>
                      <td className="px-6 py-4 text-ink-secondary">{formatCurrency(segment.costPerKm)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
