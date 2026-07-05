'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatCurrency } from '@/lib/format';
import { TollCostReport, Vehicle, PaginatedResponse } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

function firstDayOfMonth(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function TollCostReportPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [dateFrom, setDateFrom] = useState(firstDayOfMonth());
  const [dateTo, setDateTo] = useState(today());
  const [report, setReport] = useState<TollCostReport | null>(null);
  const [vehicleMap, setVehicleMap] = useState<Map<string, Vehicle>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [reportData, vehiclesResponse] = await Promise.all([
        api.get<TollCostReport>(`/toll-expenses/reports/cost?dateFrom=${dateFrom}&dateTo=${dateTo}`, token),
        api.get<PaginatedResponse<Vehicle>>('/vehicles?pageSize=100', token),
      ]);
      setReport(reportData);
      setVehicleMap(new Map(vehiclesResponse.items.map((v) => [v.id, v])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível calcular o relatório.');
    } finally {
      setLoading(false);
    }
  }, [token, dateFrom, dateTo]);

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Relatório de custo de pedágio</h2>
        <Button variant="ghost" onClick={() => router.push('/pedagios')}>
          Voltar
        </Button>
      </div>

      <Card className="flex items-end gap-4">
        <Input
          id="dateFrom"
          label="De"
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
        />
        <Input id="dateTo" label="Até" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        <Button onClick={fetchReport} disabled={loading}>
          {loading ? 'Calculando...' : 'Calcular'}
        </Button>
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {report && (
        <>
          <Card>
            <span className="text-sm text-ink-secondary">Total no período</span>
            <div className="mt-2 text-3xl font-bold tracking-tight">
              {formatCurrency(report.totalAmount)}
            </div>
          </Card>

          {report.byVehicle.length === 0 ? (
            <Card className="text-center text-ink-secondary">
              Nenhum pedágio registrado nesse período.
            </Card>
          ) : (
            <Card className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-ink-secondary">
                    <th className="px-6 py-3.5 font-medium">Veículo</th>
                    <th className="px-6 py-3.5 font-medium">Total gasto</th>
                  </tr>
                </thead>
                <tbody>
                  {report.byVehicle
                    .sort((a, b) => b.totalAmount - a.totalAmount)
                    .map((entry) => (
                      <tr key={entry.vehicleId} className="border-b border-border last:border-0">
                        <td className="px-6 py-4 font-medium">
                          {vehicleMap.get(entry.vehicleId)?.plate ?? entry.vehicleId}
                        </td>
                        <td className="px-6 py-4 text-ink-secondary">{formatCurrency(entry.totalAmount)}</td>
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
