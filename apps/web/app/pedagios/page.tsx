'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatDateTime } from '@/lib/dates';
import { formatCurrency } from '@/lib/format';
import {
  PaginatedResponse,
  TollExpense,
  Vehicle,
  TOLL_PAYMENT_METHOD_LABELS,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function PedagiosListPage() {
  const token = useRequireAuth();
  const [expenses, setExpenses] = useState<TollExpense[] | null>(null);
  const [vehicleMap, setVehicleMap] = useState<Map<string, Vehicle>>(new Map());
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    if (!token) return;
    try {
      const [expensesResponse, vehiclesResponse] = await Promise.all([
        api.get<PaginatedResponse<TollExpense>>('/toll-expenses', token),
        api.get<PaginatedResponse<Vehicle>>('/vehicles?pageSize=100', token),
      ]);
      setExpenses(expensesResponse.items);
      setTotal(expensesResponse.total);
      setVehicleMap(new Map(vehiclesResponse.items.map((v) => [v.id, v])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os pedágios.');
    }
  }, [token]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Pedágios</h2>
          <p className="text-sm text-ink-secondary">{total} despesas registradas</p>
        </div>
        <div className="flex gap-3">
          <Link href="/pedagios/relatorio">
            <Button variant="ghost">Relatório de custo</Button>
          </Link>
          <Link href="/pedagios/novo">
            <Button>Registrar pedágio</Button>
          </Link>
        </div>
      </div>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!expenses && !error && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-16 animate-pulse" />
          ))}
        </div>
      )}

      {expenses && expenses.length === 0 && (
        <Card className="text-center text-ink-secondary">Nenhum pedágio registrado ainda.</Card>
      )}

      {expenses && expenses.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Veículo</th>
                <th className="px-6 py-3.5 font-medium">Praça</th>
                <th className="px-6 py-3.5 font-medium">Rodovia</th>
                <th className="px-6 py-3.5 font-medium">Valor</th>
                <th className="px-6 py-3.5 font-medium">Pagamento</th>
                <th className="px-6 py-3.5 font-medium">Data</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className="border-b border-border last:border-0">
                  <td className="px-6 py-4 font-medium">
                    {vehicleMap.get(expense.vehicleId)?.plate ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{expense.plazaName}</td>
                  <td className="px-6 py-4 text-ink-secondary">{expense.highway ?? '—'}</td>
                  <td className="px-6 py-4 text-ink-secondary">{formatCurrency(expense.amount)}</td>
                  <td className="px-6 py-4">
                    <Badge tone="neutral">{TOLL_PAYMENT_METHOD_LABELS[expense.paymentMethod]}</Badge>
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{formatDateTime(expense.occurredAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
