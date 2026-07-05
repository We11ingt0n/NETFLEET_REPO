'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDateTime } from '@/lib/dates';
import { formatCurrency } from '@/lib/format';
import {
  PaginatedResponse,
  FuelRecord,
  Vehicle,
  Driver,
  FUEL_TYPE_LABELS,
  fuelRecordTotal,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function CombustivelListPage() {
  const token = useRequireAuth();
  const [records, setRecords] = useState<FuelRecord[] | null>(null);
  const [vehicleMap, setVehicleMap] = useState<Map<string, Vehicle>>(new Map());
  const [driverMap, setDriverMap] = useState<Map<string, Driver>>(new Map());
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    if (!token) return;
    try {
      const [recordsResponse, vehiclesResponse, driversResponse] = await Promise.all([
        api.get<PaginatedResponse<FuelRecord>>('/fuel-records', token),
        api.get<PaginatedResponse<Vehicle>>('/vehicles?pageSize=100', token),
        api.get<PaginatedResponse<Driver>>('/drivers?pageSize=100', token),
      ]);
      setRecords(recordsResponse.items);
      setTotal(recordsResponse.total);
      setVehicleMap(new Map(vehiclesResponse.items.map((v) => [v.id, v])));
      setDriverMap(new Map(driversResponse.items.map((d) => [d.id, d])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os abastecimentos.');
    }
  }, [token]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Abastecimentos</h2>
          <p className="text-sm text-ink-secondary">{total} abastecimentos registrados</p>
        </div>
        <div className="flex gap-3">
          <Link href="/combustivel/consumo">
            <Button variant="ghost">Relatório de consumo</Button>
          </Link>
          <Link href="/combustivel/postos">
            <Button variant="ghost">Postos</Button>
          </Link>
          <Link href="/combustivel/novo">
            <Button>Registrar abastecimento</Button>
          </Link>
        </div>
      </div>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!records && !error && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-16 animate-pulse" />
          ))}
        </div>
      )}

      {records && records.length === 0 && (
        <Card className="text-center text-ink-secondary">Nenhum abastecimento registrado ainda.</Card>
      )}

      {records && records.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Veículo</th>
                <th className="px-6 py-3.5 font-medium">Motorista</th>
                <th className="px-6 py-3.5 font-medium">Combustível</th>
                <th className="px-6 py-3.5 font-medium">Litros</th>
                <th className="px-6 py-3.5 font-medium">Custo total</th>
                <th className="px-6 py-3.5 font-medium">Data</th>
                <th className="px-6 py-3.5 font-medium" />
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-border last:border-0">
                  <td className="px-6 py-4 font-medium">
                    {vehicleMap.get(record.vehicleId)?.plate ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {record.driverId ? driverMap.get(record.driverId)?.name ?? '—' : '—'}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{FUEL_TYPE_LABELS[record.fuelType]}</td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {record.liters.toLocaleString('pt-BR')} L
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {formatCurrency(fuelRecordTotal(record))}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{formatDateTime(record.createdAt)}</td>
                  <td className="px-6 py-4">
                    {record.isFullTank && <Badge tone="accent">Tanque cheio</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
