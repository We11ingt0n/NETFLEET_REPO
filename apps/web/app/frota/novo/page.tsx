'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { Vehicle, VEHICLE_TYPE_LABELS, FUEL_TYPE_LABELS } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

export default function NewVehiclePage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      plate: String(form.get('plate')),
      renavam: String(form.get('renavam')),
      chassis: String(form.get('chassis')),
      brand: String(form.get('brand')),
      model: String(form.get('model')),
      manufactureYear: Number(form.get('manufactureYear')),
      modelYear: Number(form.get('modelYear')),
      type: String(form.get('type')),
      fuelType: String(form.get('fuelType')),
      capacityKg: form.get('capacityKg') ? Number(form.get('capacityKg')) : undefined,
      odometerKm: form.get('odometerKm') ? Number(form.get('odometerKm')) : undefined,
    };

    try {
      const vehicle = await api.post<Vehicle>('/vehicles', payload, token);
      router.push(`/frota/${vehicle.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível cadastrar o veículo.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold">Novo veículo</h2>

      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input id="plate" name="plate" label="Placa" required maxLength={10} />
            <Input id="renavam" name="renavam" label="RENAVAM" required />
          </div>

          <Input id="chassis" name="chassis" label="Chassi" required />

          <div className="grid grid-cols-2 gap-4">
            <Input id="brand" name="brand" label="Marca" required />
            <Input id="model" name="model" label="Modelo" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="manufactureYear"
              name="manufactureYear"
              label="Ano de fabricação"
              type="number"
              required
            />
            <Input id="modelYear" name="modelYear" label="Ano do modelo" type="number" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              id="type"
              name="type"
              label="Tipo"
              required
              placeholder="Selecione"
              options={Object.entries(VEHICLE_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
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
            <Input id="capacityKg" name="capacityKg" label="Capacidade (kg)" type="number" min={0} />
            <Input id="odometerKm" name="odometerKm" label="Odômetro inicial (km)" type="number" min={0} />
          </div>

          {error && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/frota')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Cadastrar veículo'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
