'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDateTime } from '@/lib/dates';
import { formatCurrency } from '@/lib/format';
import {
  WarehouseItem,
  StockMovement,
  AbcClass,
  ABC_CLASS_LABELS,
  STOCK_MOVEMENT_TYPE_LABELS,
  StockMovementType,
  PaginatedResponse,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

const ABC_BADGE_TONE: Record<AbcClass, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  A: 'accent',
  B: 'warning',
  C: 'neutral',
  NAO_CLASSIFICADO: 'neutral',
};

const MOVEMENT_BADGE_TONE: Record<StockMovementType, 'accent' | 'warning' | 'neutral'> = {
  ENTRADA: 'accent',
  SAIDA: 'warning',
  AJUSTE: 'neutral',
};

export default function WarehouseItemDetailPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [item, setItem] = useState<WarehouseItem | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      const [itemData, movementsResponse] = await Promise.all([
        api.get<WarehouseItem>(`/warehouse-items/${params.id}`, token),
        api.get<PaginatedResponse<StockMovement>>(`/stock-movements?itemId=${params.id}`, token),
      ]);
      setItem(itemData);
      setMovements(movementsResponse.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar o item.');
    }
  }, [token, params.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !item) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await api.post(
        '/stock-movements/entry',
        {
          itemId: item.id,
          quantity: Number(form.get('quantity')),
          unitCost: Number(form.get('unitCost')),
          reason: form.get('reason') ? String(form.get('reason')) : undefined,
        },
        token,
      );
      event.currentTarget.reset();
      fetchData();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível registrar a entrada.');
    } finally {
      setSaving(false);
    }
  }

  async function handleExit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !item) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await api.post(
        '/stock-movements/exit',
        {
          itemId: item.id,
          quantity: Number(form.get('quantity')),
          reason: form.get('reason') ? String(form.get('reason')) : undefined,
        },
        token,
      );
      event.currentTarget.reset();
      fetchData();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível registrar a saída.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAdjustment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !item) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await api.post(
        '/stock-movements/adjustment',
        {
          itemId: item.id,
          newStock: Number(form.get('newStock')),
          reason: form.get('reason') ? String(form.get('reason')) : undefined,
        },
        token,
      );
      event.currentTarget.reset();
      fetchData();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível registrar o ajuste.');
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

  if (!item) {
    return <Card className="h-40 animate-pulse" />;
  }

  const isLow = item.currentStock < item.minStock;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{item.name}</h2>
            <Badge tone={ABC_BADGE_TONE[item.abcClass]}>{ABC_CLASS_LABELS[item.abcClass]}</Badge>
            {isLow && <Badge tone="danger">Abaixo do mínimo</Badge>}
          </div>
          <p className="text-sm text-ink-secondary">SKU {item.sku}</p>
        </div>
        <Button variant="ghost" onClick={() => router.push('/almoxarifado')}>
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
            <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Dados do item</h3>
            <dl className="grid grid-cols-2 gap-y-4 text-sm">
              <DetailItem label="Código de barras" value={item.barcode ?? '—'} />
              <DetailItem label="Categoria" value={item.category ?? '—'} />
              <DetailItem label="Estoque atual" value={`${item.currentStock.toLocaleString('pt-BR')} ${item.unit}`} />
              <DetailItem label="Estoque mínimo" value={`${item.minStock.toLocaleString('pt-BR')} ${item.unit}`} />
              <DetailItem label="Custo médio" value={formatCurrency(item.averageCost)} />
              <DetailItem
                label="Valor em estoque"
                value={formatCurrency(item.currentStock * item.averageCost)}
              />
            </dl>
          </Card>

          <Card>
            <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Histórico de movimentações</h3>
            {movements.length === 0 ? (
              <p className="text-sm text-ink-tertiary">Nenhuma movimentação registrada ainda.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-ink-secondary">
                    <th className="py-2 font-medium">Tipo</th>
                    <th className="py-2 font-medium">Quantidade</th>
                    <th className="py-2 font-medium">Motivo</th>
                    <th className="py-2 text-right font-medium">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((movement) => (
                    <tr key={movement.id} className="border-b border-border last:border-0">
                      <td className="py-2.5">
                        <Badge tone={MOVEMENT_BADGE_TONE[movement.type]}>
                          {STOCK_MOVEMENT_TYPE_LABELS[movement.type]}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-ink-secondary">
                        {movement.quantity.toLocaleString('pt-BR')} {item.unit}
                      </td>
                      <td className="py-2.5 text-ink-secondary">{movement.reason ?? '—'}</td>
                      <td className="py-2.5 text-right text-ink-secondary">
                        {formatDateTime(movement.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>

        {/* Movimentações */}
        <div className="flex flex-col gap-6">
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Registrar entrada</h3>
            <form onSubmit={handleEntry} className="flex flex-col gap-3">
              <Input id="entry-quantity" name="quantity" label="Quantidade" type="number" min={0.001} step="0.001" required />
              <Input id="entry-unitCost" name="unitCost" label="Custo unitário (R$)" type="number" min={0} step="0.01" required />
              <Input id="entry-reason" name="reason" label="Motivo" placeholder="Opcional" />
              <Button type="submit" disabled={saving} className="w-full">
                {saving ? 'Registrando...' : 'Registrar entrada'}
              </Button>
            </form>
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Registrar saída</h3>
            <form onSubmit={handleExit} className="flex flex-col gap-3">
              <Input id="exit-quantity" name="quantity" label="Quantidade" type="number" min={0.001} step="0.001" max={item.currentStock} required />
              <Input id="exit-reason" name="reason" label="Motivo" placeholder="Opcional" />
              <Button type="submit" variant="ghost" disabled={saving} className="w-full">
                {saving ? 'Registrando...' : 'Registrar saída'}
              </Button>
            </form>
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Ajuste de inventário</h3>
            <form onSubmit={handleAdjustment} className="flex flex-col gap-3">
              <Input
                id="newStock"
                name="newStock"
                label="Novo saldo"
                type="number"
                min={0}
                step="0.001"
                placeholder={`Atual: ${item.currentStock.toLocaleString('pt-BR')} ${item.unit}`}
                required
              />
              <Input id="adjustment-reason" name="reason" label="Motivo" placeholder="Ex: contagem física" />
              <Button type="submit" variant="ghost" disabled={saving} className="w-full">
                {saving ? 'Ajustando...' : 'Registrar ajuste'}
              </Button>
            </form>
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
