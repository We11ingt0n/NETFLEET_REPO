'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import {
  Vehicle,
  VehicleStatus,
  VEHICLE_STATUS_LABELS,
  VEHICLE_TYPE_LABELS,
  FUEL_TYPE_LABELS,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<VehicleStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  ATIVO: 'accent',
  EM_MANUTENCAO: 'warning',
  INATIVO: 'neutral',
  VENDIDO: 'neutral',
};

export default function VehicleDetailPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingOdometer, setSavingOdometer] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const fetchVehicle = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<Vehicle>(`/vehicles/${params.id}`, token);
      setVehicle(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar o veículo.');
    }
  }, [token, params.id]);

  useEffect(() => {
    fetchVehicle();
  }, [fetchVehicle]);

  async function handleOdometerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !vehicle) return;
    setActionError(null);
    setSavingOdometer(true);
    const form = new FormData(event.currentTarget);
    try {
      const updated = await api.patch<Vehicle>(
        `/vehicles/${vehicle.id}/odometer`,
        { odometerKm: Number(form.get('odometerKm')) },
        token,
      );
      setVehicle(updated);
      event.currentTarget.reset();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível atualizar o odômetro.');
    } finally {
      setSavingOdometer(false);
    }
  }

  async function handleStatusChange(newStatus: VehicleStatus) {
    if (!token || !vehicle) return;
    setActionError(null);
    setSavingStatus(true);
    try {
      const updated = await api.patch<Vehicle>(`/vehicles/${vehicle.id}/status`, { status: newStatus }, token);
      setVehicle(updated);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível alterar o status.');
    } finally {
      setSavingStatus(false);
    }
  }

  async function handleDeactivate() {
    if (!token || !vehicle) return;
    if (!window.confirm(`Desativar o veículo ${vehicle.plate}? Ele deixará de aparecer na frota ativa.`)) {
      return;
    }
    setActionError(null);
    setDeactivating(true);
    try {
      await api.del(`/vehicles/${vehicle.id}`, token);
      router.push('/frota');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível desativar o veículo.');
      setDeactivating(false);
    }
  }

  if (error) {
    return (
      <Card className="text-danger">
        <p>{error}</p>
      </Card>
    );
  }

  if (!vehicle) {
    return <Card className="h-40 animate-pulse" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{vehicle.plate}</h2>
            <Badge tone={STATUS_BADGE_TONE[vehicle.status]}>
              {VEHICLE_STATUS_LABELS[vehicle.status]}
            </Badge>
          </div>
          <p className="text-sm text-ink-secondary">
            {vehicle.brand} {vehicle.model} · {vehicle.manufactureYear}/{vehicle.modelYear}
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => router.push(`/frota/${vehicle.id}/pneus`)}>
            Ver pneus
          </Button>
          <Button variant="ghost" onClick={() => router.push('/frota')}>
            Voltar
          </Button>
        </div>
      </div>

      {actionError && (
        <Card className="text-danger">
          <p>{actionError}</p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Dados do veículo */}
        <Card className="lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Dados do veículo</h3>
          <dl className="grid grid-cols-2 gap-y-4 text-sm">
            <DetailItem label="RENAVAM" value={vehicle.renavam} />
            <DetailItem label="Chassi" value={vehicle.chassis} />
            <DetailItem label="Tipo" value={VEHICLE_TYPE_LABELS[vehicle.type]} />
            <DetailItem label="Combustível" value={FUEL_TYPE_LABELS[vehicle.fuelType]} />
            <DetailItem
              label="Capacidade"
              value={vehicle.capacityKg ? `${vehicle.capacityKg.toLocaleString('pt-BR')} kg` : '—'}
            />
            <DetailItem label="Odômetro atual" value={`${vehicle.odometerKm.toLocaleString('pt-BR')} km`} />
          </dl>
        </Card>

        {/* Ações */}
        <div className="flex flex-col gap-6">
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Alterar status</h3>
            <Select
              id="status"
              label=""
              value={vehicle.status}
              disabled={savingStatus || vehicle.status === 'VENDIDO'}
              onChange={(e) => handleStatusChange(e.target.value as VehicleStatus)}
              options={Object.entries(VEHICLE_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
            />
            {vehicle.status === 'VENDIDO' && (
              <p className="mt-2 text-xs text-ink-tertiary">
                Veículos vendidos não podem mais ter o status alterado.
              </p>
            )}
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Atualizar odômetro</h3>
            <form onSubmit={handleOdometerSubmit} className="flex flex-col gap-3">
              <Input
                id="odometerKm"
                name="odometerKm"
                label=""
                type="number"
                min={vehicle.odometerKm}
                placeholder={`Atual: ${vehicle.odometerKm.toLocaleString('pt-BR')} km`}
                required
              />
              <Button type="submit" disabled={savingOdometer} className="w-full">
                {savingOdometer ? 'Salvando...' : 'Registrar leitura'}
              </Button>
            </form>
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Zona de risco</h3>
            <Button
              variant="danger"
              className="w-full"
              onClick={handleDeactivate}
              disabled={deactivating}
            >
              {deactivating ? 'Desativando...' : 'Desativar veículo'}
            </Button>
          </Card>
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
