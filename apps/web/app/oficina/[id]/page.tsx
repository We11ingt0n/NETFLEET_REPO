'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDateTime } from '@/lib/dates';
import { formatCurrency } from '@/lib/format';
import {
  MaintenanceOrder,
  MaintenanceOrderStatus,
  Vehicle,
  MAINTENANCE_TYPE_LABELS,
  MAINTENANCE_ORDER_STATUS_LABELS,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<MaintenanceOrderStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  ABERTA: 'warning',
  EM_EXECUCAO: 'warning',
  CONCLUIDA: 'accent',
  CANCELADA: 'danger',
};

export default function MaintenanceOrderDetailPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [order, setOrder] = useState<MaintenanceOrder | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<MaintenanceOrder>(`/maintenance-orders/${params.id}`, token);
      setOrder(data);
      const vehicleData = await api.get<Vehicle>(`/vehicles/${data.vehicleId}`, token);
      setVehicle(vehicleData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar a ordem de serviço.');
    }
  }, [token, params.id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  async function handleStart() {
    if (!token || !order) return;
    setActionError(null);
    setSaving(true);
    try {
      const updated = await api.patch<MaintenanceOrder>(`/maintenance-orders/${order.id}/start`, {}, token);
      setOrder(updated);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível iniciar a ordem de serviço.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !order) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      const updated = await api.post<MaintenanceOrder>(
        `/maintenance-orders/${order.id}/items`,
        {
          name: String(form.get('name')),
          quantity: Number(form.get('quantity')),
          unitCost: Number(form.get('unitCost')),
        },
        token,
      );
      setOrder(updated);
      event.currentTarget.reset();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível adicionar o item.');
    } finally {
      setSaving(false);
    }
  }

  async function handleComplete() {
    if (!token || !order) return;
    setActionError(null);
    setSaving(true);
    try {
      const updated = await api.patch<MaintenanceOrder>(`/maintenance-orders/${order.id}/complete`, {}, token);
      setOrder(updated);
      fetchOrder(); // recarrega o veículo, que volta a ficar ATIVO
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível concluir a ordem de serviço.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel() {
    if (!token || !order) return;
    if (!window.confirm('Cancelar esta ordem de serviço?')) return;
    setActionError(null);
    setSaving(true);
    try {
      const updated = await api.patch<MaintenanceOrder>(`/maintenance-orders/${order.id}/cancel`, {}, token);
      setOrder(updated);
      fetchOrder();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível cancelar a ordem de serviço.');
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

  if (!order) {
    return <Card className="h-40 animate-pulse" />;
  }

  const isFinished = order.status === 'CONCLUIDA' || order.status === 'CANCELADA';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{vehicle?.plate ?? '—'}</h2>
            <Badge tone={STATUS_BADGE_TONE[order.status]}>
              {MAINTENANCE_ORDER_STATUS_LABELS[order.status]}
            </Badge>
          </div>
          <p className="text-sm text-ink-secondary">
            {MAINTENANCE_TYPE_LABELS[order.type]} · {order.problemDescription}
          </p>
        </div>
        <Button variant="ghost" onClick={() => router.push('/oficina')}>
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
          {/* Dados da OS */}
          <Card>
            <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Dados da ordem de serviço</h3>
            <dl className="grid grid-cols-2 gap-y-4 text-sm">
              <DetailItem label="Aberta em" value={formatDateTime(order.openedAt)} />
              <DetailItem label="Iniciada em" value={order.startedAt ? formatDateTime(order.startedAt) : '—'} />
              <DetailItem
                label="Concluída em"
                value={order.completedAt ? formatDateTime(order.completedAt) : '—'}
              />
              <DetailItem label="Mecânico" value={order.mechanicName ?? '—'} />
              <DetailItem
                label="Odômetro na abertura"
                value={order.odometerKm != null ? `${order.odometerKm.toLocaleString('pt-BR')} km` : '—'}
              />
              <DetailItem label="Custo total" value={formatCurrency(order.totalCost)} />
            </dl>
          </Card>

          {/* Itens (peças/serviços) */}
          <Card>
            <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Peças e serviços</h3>
            {order.items.length === 0 ? (
              <p className="text-sm text-ink-tertiary">Nenhum item adicionado ainda.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-ink-secondary">
                    <th className="py-2 font-medium">Item</th>
                    <th className="py-2 font-medium">Qtd.</th>
                    <th className="py-2 font-medium">Valor unit.</th>
                    <th className="py-2 text-right font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-b border-border last:border-0">
                      <td className="py-2.5">{item.name}</td>
                      <td className="py-2.5 text-ink-secondary">{item.quantity}</td>
                      <td className="py-2.5 text-ink-secondary">{formatCurrency(item.unitCost)}</td>
                      <td className="py-2.5 text-right font-medium">
                        {formatCurrency(item.quantity * item.unitCost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {!isFinished && (
              <form onSubmit={handleAddItem} className="mt-4 grid grid-cols-4 items-end gap-3 border-t border-border pt-4">
                <div className="col-span-2">
                  <Input id="name" name="name" label="Item" required />
                </div>
                <Input id="quantity" name="quantity" label="Qtd." type="number" min={0.01} step="0.01" required />
                <Input id="unitCost" name="unitCost" label="Valor unit. (R$)" type="number" min={0} step="0.01" required />
                <div className="col-span-4">
                  <Button type="submit" variant="ghost" disabled={saving}>
                    {saving ? 'Adicionando...' : 'Adicionar item'}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>

        {/* Ações */}
        <div className="flex flex-col gap-6">
          {order.status === 'ABERTA' && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Iniciar execução</h3>
              <Button className="w-full" onClick={handleStart} disabled={saving}>
                {saving ? 'Iniciando...' : 'Iniciar ordem de serviço'}
              </Button>
            </Card>
          )}

          {order.status === 'EM_EXECUCAO' && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Concluir</h3>
              <p className="mb-3 text-xs text-ink-tertiary">
                O veículo volta ao status &quot;Ativo&quot; automaticamente ao concluir.
              </p>
              <Button className="w-full" onClick={handleComplete} disabled={saving}>
                {saving ? 'Concluindo...' : 'Concluir ordem de serviço'}
              </Button>
            </Card>
          )}

          {!isFinished && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Zona de risco</h3>
              <Button variant="danger" className="w-full" onClick={handleCancel} disabled={saving}>
                Cancelar ordem de serviço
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
