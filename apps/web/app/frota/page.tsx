'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import {
  PaginatedResponse,
  Vehicle,
  VehicleStatus,
  VEHICLE_STATUS_LABELS,
  VEHICLE_TYPE_LABELS,
  VehicleType,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

const STATUS_BADGE_TONE: Record<VehicleStatus, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  ATIVO: 'accent',
  EM_MANUTENCAO: 'warning',
  INATIVO: 'neutral',
  VENDIDO: 'neutral',
};

export default function FrotaListPage() {
  const token = useRequireAuth();
  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');

  const fetchVehicles = useCallback(async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (type) params.set('type', type);

    try {
      const response = await api.get<PaginatedResponse<Vehicle>>(
        `/vehicles?${params.toString()}`,
        token,
      );
      setVehicles(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar a frota.');
    }
  }, [token, search, status, type]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Veículos</h2>
          <p className="text-sm text-ink-secondary">{total} veículos cadastrados</p>
        </div>
        <Link href="/frota/novo">
          <Button>Novo veículo</Button>
        </Link>
      </div>

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            id="search"
            label="Buscar por placa"
            placeholder="ABC1D23"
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
            options={Object.entries(VEHICLE_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            id="type"
            label="Tipo"
            placeholder="Todos"
            value={type}
            onChange={(e) => setType(e.target.value)}
            options={Object.entries(VEHICLE_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
          />
        </div>
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!vehicles && !error && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-16 animate-pulse" />
          ))}
        </div>
      )}

      {vehicles && vehicles.length === 0 && (
        <Card className="text-center text-ink-secondary">
          Nenhum veículo encontrado com os filtros atuais.
        </Card>
      )}

      {vehicles && vehicles.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Placa</th>
                <th className="px-6 py-3.5 font-medium">Marca/Modelo</th>
                <th className="px-6 py-3.5 font-medium">Tipo</th>
                <th className="px-6 py-3.5 font-medium">Odômetro</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((vehicle) => (
                <tr
                  key={vehicle.id}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-base-hover"
                  onClick={() => (window.location.href = `/frota/${vehicle.id}`)}
                >
                  <td className="px-6 py-4 font-medium">{vehicle.plate}</td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {vehicle.brand} {vehicle.model}
                  </td>
                  <td className="px-6 py-4 text-ink-secondary">{VEHICLE_TYPE_LABELS[vehicle.type]}</td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {vehicle.odometerKm.toLocaleString('pt-BR')} km
                  </td>
                  <td className="px-6 py-4">
                    <Badge tone={STATUS_BADGE_TONE[vehicle.status]}>
                      {VEHICLE_STATUS_LABELS[vehicle.status]}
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
