'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { getCnhBadgeTone, formatDate } from '@/lib/dates';
import {
  Driver,
  DriverStatus,
  Vehicle,
  DRIVER_STATUS_LABELS,
  CNH_CATEGORY_LABELS,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<DriverStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  DISPONIVEL: 'accent',
  EM_VIAGEM: 'accent',
  FOLGA: 'neutral',
  FERIAS: 'neutral',
  SUSPENSO: 'danger',
  INATIVO: 'neutral',
};

export default function DriverDetailPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [driver, setDriver] = useState<Driver | null>(null);
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([]);
  const [currentVehicle, setCurrentVehicle] = useState<Vehicle | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const fetchDriver = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<Driver>(`/drivers/${params.id}`, token);
      setDriver(data);

      if (data.currentVehicleId) {
        const vehicle = await api.get<Vehicle>(`/vehicles/${data.currentVehicleId}`, token);
        setCurrentVehicle(vehicle);
      } else {
        setCurrentVehicle(null);
        const response = await api.get<{ items: Vehicle[] }>('/vehicles?status=ATIVO&pageSize=100', token);
        setAvailableVehicles(response.items);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar o motorista.');
    }
  }, [token, params.id]);

  useEffect(() => {
    fetchDriver();
  }, [fetchDriver]);

  async function handleStatusChange(newStatus: DriverStatus) {
    if (!token || !driver) return;
    setActionError(null);
    setSavingStatus(true);
    try {
      const updated = await api.patch<Driver>(`/drivers/${driver.id}/status`, { status: newStatus }, token);
      setDriver(updated);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível alterar o status.');
    } finally {
      setSavingStatus(false);
    }
  }

  async function handleAssignVehicle() {
    if (!token || !driver || !selectedVehicleId) return;
    setActionError(null);
    setSavingVehicle(true);
    try {
      const updated = await api.patch<Driver>(
        `/drivers/${driver.id}/assign-vehicle`,
        { vehicleId: selectedVehicleId },
        token,
      );
      setDriver(updated);
      fetchDriver();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível atribuir o veículo.');
    } finally {
      setSavingVehicle(false);
    }
  }

  async function handleUnassignVehicle() {
    if (!token || !driver) return;
    setActionError(null);
    setSavingVehicle(true);
    try {
      const updated = await api.patch<Driver>(`/drivers/${driver.id}/unassign-vehicle`, {}, token);
      setDriver(updated);
      fetchDriver();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível liberar o veículo.');
    } finally {
      setSavingVehicle(false);
    }
  }

  async function handleDeactivate() {
    if (!token || !driver) return;
    if (!window.confirm(`Desativar o motorista ${driver.name}?`)) return;
    setActionError(null);
    setDeactivating(true);
    try {
      await api.del(`/drivers/${driver.id}`, token);
      router.push('/motoristas');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível desativar o motorista.');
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

  if (!driver) {
    return <Card className="h-40 animate-pulse" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{driver.name}</h2>
            <Badge tone={STATUS_BADGE_TONE[driver.status]}>{DRIVER_STATUS_LABELS[driver.status]}</Badge>
          </div>
          <p className="text-sm text-ink-secondary">CPF {driver.cpf}</p>
        </div>
        <Button variant="ghost" onClick={() => router.push('/motoristas')}>
          Voltar
        </Button>
      </div>

      {actionError && (
        <Card className="text-danger">
          <p>{actionError}</p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Dados do motorista */}
        <Card className="lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Dados do motorista</h3>
          <dl className="grid grid-cols-2 gap-y-4 text-sm">
            <DetailItem label="Telefone" value={driver.phone} />
            <DetailItem label="Data de nascimento" value={formatDate(driver.birthDate)} />
            <DetailItem label="Data de admissão" value={formatDate(driver.admissionDate)} />
            <DetailItem label="CNH" value={`${driver.cnhNumber} · Cat. ${driver.cnhCategory}`} />
            <div>
              <dt className="text-ink-tertiary">Validade da CNH</dt>
              <dd className="mt-1">
                <Badge tone={getCnhBadgeTone(driver.cnhExpiration)}>
                  {formatDate(driver.cnhExpiration)}
                </Badge>
              </dd>
            </div>
            <DetailItem
              label="Veículo atual"
              value={currentVehicle ? currentVehicle.plate : 'Nenhum'}
            />
          </dl>
        </Card>

        {/* Ações */}
        <div className="flex flex-col gap-6">
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Alterar status</h3>
            <Select
              id="status"
              label=""
              value={driver.status}
              disabled={savingStatus}
              onChange={(e) => handleStatusChange(e.target.value as DriverStatus)}
              options={Object.entries(DRIVER_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Veículo atribuído</h3>
            {currentVehicle ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm">
                  Atualmente dirigindo <span className="font-medium">{currentVehicle.plate}</span>
                </p>
                <Button variant="ghost" onClick={handleUnassignVehicle} disabled={savingVehicle}>
                  {savingVehicle ? 'Liberando...' : 'Liberar veículo'}
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Select
                  id="vehicle"
                  label=""
                  placeholder="Selecione um veículo ativo"
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  options={availableVehicles.map((v) => ({ value: v.id, label: v.plate }))}
                />
                <Button onClick={handleAssignVehicle} disabled={savingVehicle || !selectedVehicleId}>
                  {savingVehicle ? 'Atribuindo...' : 'Atribuir veículo'}
                </Button>
                {availableVehicles.length === 0 && (
                  <p className="text-xs text-ink-tertiary">Nenhum veículo ativo disponível.</p>
                )}
              </div>
            )}
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Zona de risco</h3>
            <Button variant="danger" className="w-full" onClick={handleDeactivate} disabled={deactivating}>
              {deactivating ? 'Desativando...' : 'Desativar motorista'}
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
