'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDateTime } from '@/lib/dates';
import {
  PaginatedResponse,
  Trip,
  TripStatus,
  TRIP_STATUS_LABELS,
  Vehicle,
  Driver,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<TripStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  PLANEJADA: 'neutral',
  EM_ANDAMENTO: 'warning',
  CONCLUIDA: 'accent',
  CANCELADA: 'danger',
};

export default function ViagensListPage() {
  const token = useRequireAuth();
  const [trips, setTrips] = useState<Trip[] | null>(null);
  const [vehicleMap, setVehicleMap] = useState<Map<string, Vehicle>>(new Map());
  const [driverMap, setDriverMap] = useState<Map<string, Driver>>(new Map());
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const fetchTrips = useCallback(async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (status) params.set('status', status);

    try {
      const [tripsResponse, vehiclesResponse, driversResponse] = await Promise.all([
        api.get<PaginatedResponse<Trip>>(`/trips?${params.toString()}`, token),
        api.get<PaginatedResponse<Vehicle>>('/vehicles?pageSize=100', token),
        api.get<PaginatedResponse<Driver>>('/drivers?pageSize=100', token),
      ]);
      setTrips(tripsResponse.items);
      setTotal(tripsResponse.total);
      setVehicleMap(new Map(vehiclesResponse.items.map((v) => [v.id, v])));
      setDriverMap(new Map(driversResponse.items.map((d) => [d.id, d])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar as viagens.');
    }
  }, [token, status]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Viagens</h2>
          <p className="text-sm text-ink-secondary">{total} viagens registradas</p>
        </div>
        <Link href="/viagens/novo">
          <Button>Nova viagem</Button>
        </Link>
      </div>

      <Card className="sm:w-64">
        <Select
          id="status"
          label="Status"
          placeholder="Todos"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={Object.entries(TRIP_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
        />
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!trips && !error && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-16 animate-pulse" />
          ))}
        </div>
      )}

      {trips && trips.length === 0 && (
        <Card className="text-center text-ink-secondary">
          Nenhuma viagem encontrada com os filtros atuais.
        </Card>
      )}

      {trips && trips.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Rota</th>
                <th className="px-6 py-3.5 font-medium">Veículo</th>
                <th className="px-6 py-3.5 font-medium">Motorista</th>
                <th className="px-6 py-3.5 font-medium">Saída prevista</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => (
                <tr
                  key={trip.id}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-base-hover"
                  onClick={() => (window.location.href = `/viagens/${trip.id}`)}
                >
                  <td className="px-6 py-4 font-medium">
                    {trip.originAddress} → {trip.destinationAddress}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {vehicleMap.get(trip.vehicleId)?.plate ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {driverMap.get(trip.driverId)?.name ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {formatDateTime(trip.scheduledStart)}
                  </td>
                  <td className="px-6 py-4">
                    <Badge tone={STATUS_BADGE_TONE[trip.status]}>
                      {TRIP_STATUS_LABELS[trip.status]}
                    </Badge>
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
