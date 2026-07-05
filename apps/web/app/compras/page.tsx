'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatCurrency } from '@/lib/format';
import {
  PaginatedResponse,
  PurchaseOrder,
  PurchaseOrderStatus,
  PURCHASE_ORDER_STATUS_LABELS,
  Supplier,
  purchaseOrderTotal,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<PurchaseOrderStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  RASCUNHO: 'neutral',
  APROVADO: 'warning',
  PARCIALMENTE_RECEBIDO: 'warning',
  RECEBIDO: 'accent',
  CANCELADO: 'danger',
};

export default function ComprasListPage() {
  const token = useRequireAuth();
  const [orders, setOrders] = useState<PurchaseOrder[] | null>(null);
  const [supplierMap, setSupplierMap] = useState<Map<string, Supplier>>(new Map());
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (status) params.set('status', status);

    try {
      const [ordersResponse, suppliers] = await Promise.all([
        api.get<PaginatedResponse<PurchaseOrder>>(`/purchase-orders?${params.toString()}`, token),
        api.get<Supplier[]>('/suppliers', token),
      ]);
      setOrders(ordersResponse.items);
      setTotal(ordersResponse.total);
      setSupplierMap(new Map(suppliers.map((s) => [s.id, s])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os pedidos de compra.');
    }
  }, [token, status]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Pedidos de compra</h2>
          <p className="text-sm text-ink-secondary">{total} pedidos registrados</p>
        </div>
        <div className="flex gap-3">
          <Link href="/compras/fornecedores">
            <Button variant="ghost">Fornecedores</Button>
          </Link>
          <Link href="/compras/novo">
            <Button>Novo pedido</Button>
          </Link>
        </div>
      </div>

      <Card className="sm:w-64">
        <Select
          id="status"
          label="Status"
          placeholder="Todos"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={Object.entries(PURCHASE_ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
        />
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!orders && !error && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-16 animate-pulse" />
          ))}
        </div>
      )}

      {orders && orders.length === 0 && (
        <Card className="text-center text-ink-secondary">
          Nenhum pedido encontrado com os filtros atuais.
        </Card>
      )}

      {orders && orders.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Fornecedor</th>
                <th className="px-6 py-3.5 font-medium">Itens</th>
                <th className="px-6 py-3.5 font-medium">Valor total</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-base-hover"
                  onClick={() => (window.location.href = `/compras/${order.id}`)}
                >
                  <td className="px-6 py-4 font-medium">
                    {supplierMap.get(order.supplierId)?.name ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{order.items.length}</td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {formatCurrency(purchaseOrderTotal(order))}
                  </td>
                  <td className="px-6 py-4">
                    <Badge tone={STATUS_BADGE_TONE[order.status]}>
                      {PURCHASE_ORDER_STATUS_LABELS[order.status]}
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
