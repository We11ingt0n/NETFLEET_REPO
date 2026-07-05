'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDateTime } from '@/lib/dates';
import { Trip, TripStatus, Vehicle, Driver, TRIP_STATUS_LABELS } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<TripStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  PLANEJADA: 'neutral',
  EM_ANDAMENTO: 'warning',
  CONCLUIDA: 'accent',
  CANCELADA: 'danger',
};

export default function TripDetailPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [driver, setDriver] = useState<Driver | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchTrip = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<Trip>(`/trips/${params.id}`, token);
      setTrip(data);
      const [vehicleData, driverData] = await Promise.all([
        api.get<Vehicle>(`/vehicles/${data.vehicleId}`, token),
        api.get<Driver>(`/drivers/${data.driverId}`, token),
      ]);
      setVehicle(vehicleData);
      setDriver(driverData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar a viagem.');
    }
  }, [token, params.id]);

  useEffect(() => {
    fetchTrip();
  }, [fetchTrip]);

  async function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !trip) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      const updated = await api.patch<Trip>(
        `/trips/${trip.id}/start`,
        { startOdometerKm: Number(form.get('startOdometerKm')) },
        token,
      );
      setTrip(updated);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível iniciar a viagem.');
    } finally {
      setSaving(false);
    }
  }

  async function handleFinish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !trip) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      const updated = await api.patch<Trip>(
        `/trips/${trip.id}/finish`,
        { endOdometerKm: Number(form.get('endOdometerKm')) },
        token,
      );
      setTrip(updated);
      fetchTrip(); // recarrega veículo/motorista, que voltam a ficar disponíveis
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível finalizar a viagem.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel() {
    if (!token || !trip) return;
    if (!window.confirm('Cancelar esta viagem?')) return;
    setActionError(null);
    setSaving(true);
    try {
      const updated = await api.patch<Trip>(`/trips/${trip.id}/cancel`, {}, token);
      setTrip(updated);
      fetchTrip();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível cancelar a viagem.');
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <Card className="text-danger">
        <p>{error}</p>
      </Card>
    );
  }

  if (!trip) {
    return <Card className="h-40 animate-pulse" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">
              {trip.originAddress} → {trip.destinationAddress}
            </h2>
            <Badge tone={STATUS_BADGE_TONE[trip.status]}>{TRIP_STATUS_LABELS[trip.status]}</Badge>
          </div>
          <p className="text-sm text-ink-secondary">
            {vehicle?.plate ?? '—'} · {driver?.name ?? '—'}
          </p>
        </div>
        <Button variant="ghost" onClick={() => router.push('/viagens')}>
          Voltar
        </Button>
      </div>

      {actionError && (
        <Card className="text-danger">
          <p>{actionError}</p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Dados da viagem</h3>
          <dl className="grid grid-cols-2 gap-y-4 text-sm">
            <DetailItem label="Saída prevista" value={formatDateTime(trip.scheduledStart)} />
            <DetailItem
              label="Chegada prevista"
              value={trip.scheduledEnd ? formatDateTime(trip.scheduledEnd) : '—'}
            />
            <DetailItem
              label="Saída real"
              value={trip.actualStart ? formatDateTime(trip.actualStart) : '—'}
            />
            <DetailItem
              label="Chegada real"
              value={trip.actualEnd ? formatDateTime(trip.actualEnd) : '—'}
            />
            <DetailItem
              label="Carga"
              value={
                trip.cargoDescription
                  ? `${trip.cargoDescription}${trip.cargoWeightKg ? ` (${trip.cargoWeightKg.toLocaleString('pt-BR')} kg)` : ''}`
                  : '—'
              }
            />
            <DetailItem
              label="Distância percorrida"
              value={trip.distanceKm != null ? `${trip.distanceKm.toLocaleString('pt-BR')} km` : '—'}
            />
          </dl>
        </Card>

        <div className="flex flex-col gap-6">
          {trip.status === 'PLANEJADA' && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Iniciar viagem</h3>
              <form onSubmit={handleStart} className="flex flex-col gap-3">
                <Input
                  id="startOdometerKm"
                  name="startOdometerKm"
                  label="Odômetro de saída (km)"
                  type="number"
                  min={vehicle?.odometerKm ?? 0}
                  defaultValue={vehicle?.odometerKm}
                  required
                />
                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? 'Iniciando...' : 'Iniciar viagem'}
                </Button>
              </form>
            </Card>
          )}

          {trip.status === 'EM_ANDAMENTO' && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Finalizar viagem</h3>
              <form onSubmit={handleFinish} className="flex flex-col gap-3">
                <Input
                  id="endOdometerKm"
                  name="endOdometerKm"
                  label="Odômetro de chegada (km)"
                  type="number"
                  min={trip.startOdometerKm ?? 0}
                  required
                />
                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? 'Finalizando...' : 'Finalizar viagem'}
                </Button>
              </form>
            </Card>
          )}

          {(trip.status === 'PLANEJADA' || trip.status === 'EM_ANDAMENTO') && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Zona de risco</h3>
              <Button variant="danger" className="w-full" onClick={handleCancel} disabled={saving}>
                Cancelar viagem
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-ink-tertiary">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}
