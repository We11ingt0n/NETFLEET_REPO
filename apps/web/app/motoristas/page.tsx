'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { getCnhBadgeTone, formatDate } from '@/lib/dates';
import {
  PaginatedResponse,
  Driver,
  DriverStatus,
  DRIVER_STATUS_LABELS,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<DriverStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  DISPONIVEL: 'accent',
  EM_VIAGEM: 'accent',
  FOLGA: 'neutral',
  FERIAS: 'neutral',
  SUSPENSO: 'danger',
  INATIVO: 'neutral',
};

export default function MotoristasListPage() {
  const token = useRequireAuth();
  const [drivers, setDrivers] = useState<Driver[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const fetchDrivers = useCallback(async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status) params.set('status', status);

    try {
      const response = await api.get<PaginatedResponse<Driver>>(
        `/drivers?${params.toString()}`,
        token,
      );
      setDrivers(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os motoristas.');
    }
  }, [token, search, status]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Motoristas</h2>
          <p className="text-sm text-ink-secondary">{total} motoristas cadastrados</p>
        </div>
        <Link href="/motoristas/novo">
          <Button>Novo motorista</Button>
        </Link>
      </div>

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            id="search"
            label="Buscar por nome ou CPF"
            placeholder="João da Silva"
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
            options={Object.entries(DRIVER_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
          />
        </div>
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!drivers && !error && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-16 animate-pulse" />
          ))}
        </div>
      )}

      {drivers && drivers.length === 0 && (
        <Card className="text-center text-ink-secondary">
          Nenhum motorista encontrado com os filtros atuais.
        </Card>
      )}

      {drivers && drivers.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Nome</th>
                <th className="px-6 py-3.5 font-medium">CPF</th>
                <th className="px-6 py-3.5 font-medium">CNH</th>
                <th className="px-6 py-3.5 font-medium">Validade CNH</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((driver) => (
                <tr
                  key={driver.id}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-base-hover"
                  onClick={() => (window.location.href = `/motoristas/${driver.id}`)}
                >
                  <td className="px-6 py-4 font-medium">{driver.name}</td>
                  <td className="px-6 py-4 text-ink-secondary">{driver.cpf}</td>
                  <td className="px-6 py-4 text-ink-secondary">{driver.cnhCategory}</td>
                  <td className="px-6 py-4">
                    <Badge tone={getCnhBadgeTone(driver.cnhExpiration)}>
                      {formatDate(driver.cnhExpiration)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge tone={STATUS_BADGE_TONE[driver.status]}>
                      {DRIVER_STATUS_LABELS[driver.status]}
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
