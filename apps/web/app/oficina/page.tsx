'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDateTime } from '@/lib/dates';
import { formatCurrency } from '@/lib/format';
import {
  PaginatedResponse,
  MaintenanceOrder,
  MaintenanceOrderStatus,
  MAINTENANCE_ORDER_STATUS_LABELS,
  MAINTENANCE_TYPE_LABELS,
  Vehicle,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<MaintenanceOrderStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  ABERTA: 'warning',
  EM_EXECUCAO: 'warning',
  CONCLUIDA: 'accent',
  CANCELADA: 'danger',
};

export default function OficinaListPage() {
  const token = useRequireAuth();
  const [orders, setOrders] = useState<MaintenanceOrder[] | null>(null);
  const [vehicleMap, setVehicleMap] = useState<Map<string, Vehicle>>(new Map());
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (status) params.set('status', status);

    try {
      const [ordersResponse, vehiclesResponse] = await Promise.all([
        api.get<PaginatedResponse<MaintenanceOrder>>(`/maintenance-orders?${params.toString()}`, token),
        api.get<PaginatedResponse<Vehicle>>('/vehicles?pageSize=100', token),
      ]);
      setOrders(ordersResponse.items);
      setTotal(ordersResponse.total);
      setVehicleMap(new Map(vehiclesResponse.items.map((v) => [v.id, v])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar as ordens de serviço.');
    }
  }, [token, status]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Ordens de serviço</h2>
          <p className="text-sm text-ink-secondary">{total} ordens registradas</p>
        </div>
        <Link href="/oficina/novo">
          <Button>Abrir ordem de serviço</Button>
        </Link>
      </div>

      <Card className="sm:w-64">
        <Select
          id="status"
          label="Status"
          placeholder="Todos"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={Object.entries(MAINTENANCE_ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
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
          Nenhuma ordem de serviço encontrada com os filtros atuais.
        </Card>
      )}

      {orders && orders.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Veículo</th>
                <th className="px-6 py-3.5 font-medium">Tipo</th>
                <th className="px-6 py-3.5 font-medium">Problema</th>
                <th className="px-6 py-3.5 font-medium">Aberta em</th>
                <th className="px-6 py-3.5 font-medium">Custo total</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-base-hover"
                  onClick={() => (window.location.href = `/oficina/${order.id}`)}
                >
                  <td className="px-6 py-4 font-medium">
                    {vehicleMap.get(order.vehicleId)?.plate ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{MAINTENANCE_TYPE_LABELS[order.type]}</td>
                  <td className="px-6 py-4 text-ink-secondary">{order.problemDescription}</td>
                  <td className="px-6 py-4 text-ink-secondary">{formatDateTime(order.openedAt)}</td>
                  <td className="px-6 py-4 text-ink-secondary">{formatCurrency(order.totalCost)}</td>
                  <td className="px-6 py-4">
                    <Badge tone={STATUS_BADGE_TONE[order.status]}>
                      {MAINTENANCE_ORDER_STATUS_LABELS[order.status]}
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
