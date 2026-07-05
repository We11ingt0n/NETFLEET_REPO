'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import {
  FuelRecord,
  Vehicle,
  Driver,
  FuelStation,
  FUEL_TYPE_LABELS,
  PaginatedResponse,
} from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

export default function NewFuelRecordPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [stations, setStations] = useState<FuelStation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      api.get<PaginatedResponse<Vehicle>>('/vehicles?pageSize=100', token),
      api.get<PaginatedResponse<Driver>>('/drivers?pageSize=100', token),
      api.get<FuelStation[]>('/fuel-stations', token),
    ]).then(([vehiclesResponse, driversResponse, stationsData]) => {
      setVehicles(vehiclesResponse.items);
      setDrivers(driversResponse.items);
      setStations(stationsData);
    });
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      vehicleId: String(form.get('vehicleId')),
      driverId: form.get('driverId') ? String(form.get('driverId')) : undefined,
      stationId: form.get('stationId') ? String(form.get('stationId')) : undefined,
      fuelType: String(form.get('fuelType')),
      liters: Number(form.get('liters')),
      pricePerLiter: Number(form.get('pricePerLiter')),
      odometerKm: Number(form.get('odometerKm')),
      isFullTank: form.get('isFullTank') === 'on',
      notes: form.get('notes') ? String(form.get('notes')) : undefined,
    };

    try {
      await api.post<FuelRecord>('/fuel-records', payload, token);
      router.push('/combustivel');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível registrar o abastecimento.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold">Registrar abastecimento</h2>

      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              id="vehicleId"
              name="vehicleId"
              label="Veículo"
              required
              placeholder="Selecione um veículo"
              options={vehicles.map((v) => ({ value: v.id, label: v.plate }))}
            />
            <Select
              id="driverId"
              name="driverId"
              label="Motorista"
              placeholder="Opcional"
              options={drivers.map((d) => ({ value: d.id, label: d.name }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              id="stationId"
              name="stationId"
              label="Posto"
              placeholder="Opcional"
              options={stations.map((s) => ({ value: s.id, label: s.name }))}
            />
            <Select
              id="fuelType"
              name="fuelType"
              label="Combustível"
              required
              placeholder="Selecione"
              options={Object.entries(FUEL_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input id="liters" name="liters" label="Litros" type="number" min={0.01} step="0.01" required />
            <Input
              id="pricePerLiter"
              name="pricePerLiter"
              label="Preço por litro (R$)"
              type="number"
              min={0}
              step="0.001"
              required
            />
          </div>

          <Input id="odometerKm" name="odometerKm" label="Odômetro atual (km)" type="number" min={0} required />

          <label className="flex items-center gap-2 text-sm text-ink-secondary">
            <input
              type="checkbox"
              name="isFullTank"
              defaultChecked
              className="h-4 w-4 rounded border-border bg-base accent-accent"
            />
            Tanque cheio (necessário para o cálculo de consumo)
          </label>

          <Input id="notes" name="notes" label="Observações" />

          {error && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/combustivel')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Registrar abastecimento'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
