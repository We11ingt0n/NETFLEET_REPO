'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDate, formatDateTime } from '@/lib/dates';
import {
  Tire,
  TireStatus,
  TireInstallation,
  Vehicle,
  TIRE_STATUS_LABELS,
  PaginatedResponse,
  isInstallationActive,
  installationDistanceRodded,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<TireStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  NOVO: 'neutral',
  EM_USO: 'accent',
  RECAPADO: 'warning',
  SUCATEADO: 'danger',
};

export default function TireDetailPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [tire, setTire] = useState<Tire | null>(null);
  const [history, setHistory] = useState<TireInstallation[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleMap, setVehicleMap] = useState<Map<string, Vehicle>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      const [tireData, historyData, vehiclesResponse] = await Promise.all([
        api.get<Tire>(`/tires/${params.id}`, token),
        api.get<TireInstallation[]>(`/tires/${params.id}/history`, token),
        api.get<PaginatedResponse<Vehicle>>('/vehicles?status=ATIVO&pageSize=100', token),
      ]);
      setTire(tireData);
      setHistory(historyData);
      setVehicles(vehiclesResponse.items);
      setVehicleMap(new Map(vehiclesResponse.items.map((v) => [v.id, v])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar o pneu.');
    }
  }, [token, params.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleInstall(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !tire) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await api.patch(
        `/tires/${tire.id}/install`,
        {
          vehicleId: String(form.get('vehicleId')),
          position: String(form.get('position')),
          kmAtInstall: Number(form.get('kmAtInstall')),
        },
        token,
      );
      fetchData();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível instalar o pneu.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !tire) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await api.patch(`/tires/${tire.id}/remove`, { kmAtRemoval: Number(form.get('kmAtRemoval')) }, token);
      fetchData();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível remover o pneu.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRetread() {
    if (!token || !tire) return;
    setActionError(null);
    setSaving(true);
    try {
      await api.patch(`/tires/${tire.id}/retread`, {}, token);
      fetchData();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível recapar o pneu.');
    } finally {
      setSaving(false);
    }
  }

  async function handleScrap() {
    if (!token || !tire) return;
    if (!window.confirm('Sucatear este pneu? Ele não poderá mais ser instalado.')) return;
    setActionError(null);
    setSaving(true);
    try {
      await api.patch(`/tires/${tire.id}/scrap`, {}, token);
      fetchData();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível sucatear o pneu.');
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

  if (!tire) {
    return <Card className="h-40 animate-pulse" />;
  }

  const activeInstallation = history.find(isInstallationActive);
  const canInstall = tire.status !== 'EM_USO' && tire.status !== 'SUCATEADO';
  const canRetreadOrScrap = tire.status !== 'EM_USO' && tire.status !== 'SUCATEADO';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{tire.serialNumber}</h2>
            <Badge tone={STATUS_BADGE_TONE[tire.status]}>{TIRE_STATUS_LABELS[tire.status]}</Badge>
          </div>
          <p className="text-sm text-ink-secondary">
            {tire.brand} {tire.model} · {tire.size}
          </p>
        </div>
        <Button variant="ghost" onClick={() => router.push('/pneus')}>
          Voltar
        </Button>
      </div>

      {actionError && (
        <Card className="text-danger">
          <p>{actionError}</p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Dados do pneu</h3>
            <dl className="grid grid-cols-2 gap-y-4 text-sm">
              <DetailItem label="Data da compra" value={formatDate(tire.purchaseDate)} />
              <DetailItem label="Custo de compra" value={`R$ ${tire.purchaseCost.toLocaleString('pt-BR')}`} />
              <DetailItem label="Vida útil acumulada" value={`${tire.totalLifeKm.toLocaleString('pt-BR')} km`} />
              <DetailItem label="Recapagens" value={String(tire.retreadCount)} />
              <DetailItem
                label="Veículo atual"
                value={
                  activeInstallation
                    ? `${vehicleMap.get(activeInstallation.vehicleId)?.plate ?? '—'} (${activeInstallation.position})`
                    : 'Não instalado'
                }
              />
            </dl>
          </Card>

          <Card>
            <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Histórico de instalações</h3>
            {history.length === 0 ? (
              <p className="text-sm text-ink-tertiary">Este pneu ainda não foi instalado.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-ink-secondary">
                    <th className="py-2 font-medium">Veículo</th>
                    <th className="py-2 font-medium">Posição</th>
                    <th className="py-2 font-medium">Instalado em</th>
                    <th className="py-2 font-medium">Removido em</th>
                    <th className="py-2 text-right font-medium">Km rodado</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((installation) => (
                    <tr key={installation.id} className="border-b border-border last:border-0">
                      <td className="py-2.5 font-medium">
                        {vehicleMap.get(installation.vehicleId)?.plate ?? '—'}
                      </td>
                      <td className="py-2.5 text-ink-secondary">{installation.position}</td>
                      <td className="py-2.5 text-ink-secondary">{formatDateTime(installation.installedAt)}</td>
                      <td className="py-2.5 text-ink-secondary">
                        {installation.removedAt ? formatDateTime(installation.removedAt) : '—'}
                      </td>
                      <td className="py-2.5 text-right text-ink-secondary">
                        {installation.removedAt
                          ? `${installationDistanceRodded(installation).toLocaleString('pt-BR')} km`
                          : 'Em uso'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          {tire.status === 'EM_USO' && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Remover pneu</h3>
              <form onSubmit={handleRemove} className="flex flex-col gap-3">
                <Input
                  id="kmAtRemoval"
                  name="kmAtRemoval"
                  label="Odômetro na remoção (km)"
                  type="number"
                  min={activeInstallation?.kmAtInstall ?? 0}
                  required
                />
                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? 'Removendo...' : 'Remover pneu'}
                </Button>
              </form>
            </Card>
          )}

          {canInstall && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Instalar em veículo</h3>
              <form onSubmit={handleInstall} className="flex flex-col gap-3">
                <Select
                  id="vehicleId"
                  name="vehicleId"
                  label="Veículo"
                  required
                  placeholder="Selecione um veículo ativo"
                  options={vehicles.map((v) => ({ value: v.id, label: v.plate }))}
                />
                <Input
                  id="position"
                  name="position"
                  label="Posição"
                  placeholder="DIANTEIRA_ESQUERDA"
                  required
                />
                <Input id="kmAtInstall" name="kmAtInstall" label="Odômetro na instalação (km)" type="number" min={0} required />
                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? 'Instalando...' : 'Instalar pneu'}
                </Button>
              </form>
            </Card>
          )}

          {canRetreadOrScrap && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Outras ações</h3>
              <div className="flex flex-col gap-3">
                <Button variant="ghost" onClick={handleRetread} disabled={saving}>
                  Marcar como recapado
                </Button>
                <Button variant="danger" onClick={handleScrap} disabled={saving}>
                  Sucatear pneu
                </Button>
              </div>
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
