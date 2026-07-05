'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { PaginatedResponse, Tire, TireStatus, TIRE_STATUS_LABELS } from '@/lib/types';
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

export default function PneusListPage() {
  const token = useRequireAuth();
  const [tires, setTires] = useState<Tire[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const fetchTires = useCallback(async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status) params.set('status', status);

    try {
      const response = await api.get<PaginatedResponse<Tire>>(`/tires?${params.toString()}`, token);
      setTires(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os pneus.');
    }
  }, [token, search, status]);

  useEffect(() => {
    fetchTires();
  }, [fetchTires]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Pneus</h2>
          <p className="text-sm text-ink-secondary">{total} pneus cadastrados</p>
        </div>
        <Link href="/pneus/novo">
          <Button>Novo pneu</Button>
        </Link>
      </div>

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            id="search"
            label="Buscar por fogo ou marca"
            placeholder="AB1234"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            id="status"
            label="Status"
            placeholder="Todos"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={Object.entries(TIRE_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
          />
        </div>
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!tires && !error && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-16 animate-pulse" />
          ))}
        </div>
      )}

      {tires && tires.length === 0 && (
        <Card className="text-center text-ink-secondary">
          Nenhum pneu encontrado com os filtros atuais.
        </Card>
      )}

      {tires && tires.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Fogo</th>
                <th className="px-6 py-3.5 font-medium">Marca/Modelo</th>
                <th className="px-6 py-3.5 font-medium">Medida</th>
                <th className="px-6 py-3.5 font-medium">Vida útil</th>
                <th className="px-6 py-3.5 font-medium">Recapagens</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {tires.map((tire) => (
                <tr
                  key={tire.id}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-base-hover"
                  onClick={() => (window.location.href = `/pneus/${tire.id}`)}
                >
                  <td className="px-6 py-4 font-medium">{tire.serialNumber}</td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {tire.brand} {tire.model}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{tire.size}</td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {tire.totalLifeKm.toLocaleString('pt-BR')} km
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{tire.retreadCount}</td>
                  <td className="px-6 py-4">
                    <Badge tone={STATUS_BADGE_TONE[tire.status]}>{TIRE_STATUS_LABELS[tire.status]}</Badge>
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
