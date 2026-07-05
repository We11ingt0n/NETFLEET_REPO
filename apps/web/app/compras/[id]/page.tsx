'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatCurrency } from '@/lib/format';
import {
  PurchaseOrder,
  PurchaseOrderStatus,
  Supplier,
  WarehouseItem,
  PURCHASE_ORDER_STATUS_LABELS,
  purchaseOrderItemTotal,
  purchaseOrderTotal,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<PurchaseOrderStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  RASCUNHO: 'neutral',
  APROVADO: 'warning',
  PARCIALMENTE_RECEBIDO: 'warning',
  RECEBIDO: 'accent',
  CANCELADO: 'danger',
};

export default function PurchaseOrderDetailPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [order, setOrder] = useState<PurchaseOrder | null>(null);
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [itemMap, setItemMap] = useState<Map<string, WarehouseItem>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<PurchaseOrder>(`/purchase-orders/${params.id}`, token);
      setOrder(data);
      const [supplierData, itemsResponse] = await Promise.all([
        api.get<Supplier>(`/suppliers/${data.supplierId}`, token),
        api.get<{ items: WarehouseItem[] }>('/warehouse-items?pageSize=200', token),
      ]);
      setSupplier(supplierData);
      setItemMap(new Map(itemsResponse.items.map((i) => [i.id, i])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar o pedido.');
    }
  }, [token, params.id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  async function handleApprove() {
    if (!token || !order) return;
    setActionError(null);
    setSaving(true);
    try {
      const updated = await api.patch<PurchaseOrder>(`/purchase-orders/${order.id}/approve`, {}, token);
      setOrder(updated);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível aprovar o pedido.');
    } finally {
      setSaving(false);
    }
  }

  async function handleReceiveItem(event: FormEvent<HTMLFormElement>, orderItemId: string) {
    event.preventDefault();
    if (!token || !order) return;
    setActionError(null);
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      const updated = await api.patch<PurchaseOrder>(
        `/purchase-orders/${order.id}/receive-item`,
        { orderItemId, quantity: Number(form.get('quantity')) },
        token,
      );
      setOrder(updated);
      fetchOrder(); // recarrega o item de almoxarifado, cujo estoque acabou de subir
      event.currentTarget.reset();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível registrar o recebimento.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel() {
    if (!token || !order) return;
    if (!window.confirm('Cancelar este pedido de compra?')) return;
    setActionError(null);
    setSaving(true);
    try {
      const updated = await api.patch<PurchaseOrder>(`/purchase-orders/${order.id}/cancel`, {}, token);
      setOrder(updated);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível cancelar o pedido.');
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

  const canReceive = order.status === 'APROVADO' || order.status === 'PARCIALMENTE_RECEBIDO';
  const canCancel = order.status === 'RASCUNHO' || order.status === 'APROVADO';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{supplier?.name ?? '—'}</h2>
            <Badge tone={STATUS_BADGE_TONE[order.status]}>
              {PURCHASE_ORDER_STATUS_LABELS[order.status]}
            </Badge>
          </div>
          {order.notes && <p className="text-sm text-ink-secondary">{order.notes}</p>}
        </div>
        <Button variant="ghost" onClick={() => router.push('/compras')}>
          Voltar
        </Button>
      </div>

      {actionError && (
        <Card className="text-danger">
          <p>{actionError}</p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-0">
          <div className="p-6 pb-0">
            <h3 className="mb-4 text-sm font-semibold text-ink-secondary">Itens do pedido</h3>
          </div>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3 font-medium">Item</th>
                <th className="px-6 py-3 font-medium">Pedido</th>
                <th className="px-6 py-3 font-medium">Recebido</th>
                <th className="px-6 py-3 font-medium">Subtotal</th>
                {canReceive && <th className="px-6 py-3 font-medium">Receber</th>}
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => {
                const pending = item.quantityOrdered - item.quantityReceived;
                return (
                  <tr key={item.id} className="border-b border-border last:border-0">
                    <td className="px-6 py-4 font-medium">
                      {itemMap.get(item.itemId)?.name ?? item.itemId}
                    </td>
                    <td className="px-6 py-4 text-ink-secondary">{item.quantityOrdered}</td>
                    <td className="px-6 py-4 text-ink-secondary">{item.quantityReceived}</td>
                    <td className="px-6 py-4 text-ink-secondary">
                      {formatCurrency(purchaseOrderItemTotal(item))}
                    </td>
                    {canReceive && (
                      <td className="px-6 py-4">
                        {pending > 0 ? (
                          <form
                            onSubmit={(e) => handleReceiveItem(e, item.id)}
                            className="flex items-center gap-2"
                          >
                            <input
                              name="quantity"
                              type="number"
                              min={0.001}
                              max={pending}
                              step="0.001"
                              placeholder={`até ${pending}`}
                              required
                              className="w-24 rounded-lg border border-border bg-base px-2 py-1.5 text-sm outline-none focus:border-accent"
                            />
                            <button
                              type="submit"
                              disabled={saving}
                              className="text-sm font-medium text-accent hover:underline disabled:opacity-50"
                            >
                              Receber
                            </button>
                          </form>
                        ) : (
                          <Badge tone="accent">Completo</Badge>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="flex justify-end border-t border-border px-6 py-4">
            <span className="text-sm text-ink-secondary">Total do pedido:&nbsp;</span>
            <span className="font-semibold">{formatCurrency(purchaseOrderTotal(order))}</span>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          {order.status === 'RASCUNHO' && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Aprovar pedido</h3>
              <Button className="w-full" onClick={handleApprove} disabled={saving}>
                {saving ? 'Aprovando...' : 'Aprovar pedido'}
              </Button>
            </Card>
          )}

          {canCancel && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-ink-secondary">Zona de risco</h3>
              <Button variant="danger" className="w-full" onClick={handleCancel} disabled={saving}>
                Cancelar pedido
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
