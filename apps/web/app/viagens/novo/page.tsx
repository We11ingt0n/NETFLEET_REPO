'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { Trip, Vehicle, Driver, PaginatedResponse } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

export default function NewTripPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      api.get<PaginatedResponse<Vehicle>>('/vehicles?status=ATIVO&pageSize=100', token),
      api.get<PaginatedResponse<Driver>>('/drivers?pageSize=100', token),
    ]).then(([vehiclesResponse, driversResponse]) => {
      setVehicles(vehiclesResponse.items);
      // Motoristas suspensos/inativos não podem ser escalados para uma viagem
      // (mesma regra já aplicada pelo backend em CreateTripUseCase) — filtrado
      // aqui só para poupar o usuário de tentar uma combinação que sabemos que falha.
      setDrivers(driversResponse.items.filter((d) => d.status !== 'SUSPENSO' && d.status !== 'INATIVO'));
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
      driverId: String(form.get('driverId')),
      originAddress: String(form.get('originAddress')),
      destinationAddress: String(form.get('destinationAddress')),
      cargoDescription: form.get('cargoDescription') ? String(form.get('cargoDescription')) : undefined,
      cargoWeightKg: form.get('cargoWeightKg') ? Number(form.get('cargoWeightKg')) : undefined,
      scheduledStart: new Date(String(form.get('scheduledStart'))).toISOString(),
      scheduledEnd: form.get('scheduledEnd')
        ? new Date(String(form.get('scheduledEnd'))).toISOString()
        : undefined,
      notes: form.get('notes') ? String(form.get('notes')) : undefined,
    };

    try {
      const trip = await api.post<Trip>('/trips', payload, token);
      router.push(`/viagens/${trip.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível criar a viagem.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold">Nova viagem</h2>

      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              id="vehicleId"
              name="vehicleId"
              label="Veículo"
              required
              placeholder="Selecione um veículo ativo"
              options={vehicles.map((v) => ({ value: v.id, label: v.plate }))}
            />
            <Select
              id="driverId"
              name="driverId"
              label="Motorista"
              required
              placeholder="Selecione um motorista"
              options={drivers.map((d) => ({ value: d.id, label: d.name }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input id="originAddress" name="originAddress" label="Origem" required />
            <Input id="destinationAddress" name="destinationAddress" label="Destino" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input id="cargoDescription" name="cargoDescription" label="Descrição da carga" />
            <Input id="cargoWeightKg" name="cargoWeightKg" label="Peso da carga (kg)" type="number" min={0} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="scheduledStart"
              name="scheduledStart"
              label="Saída prevista"
              type="datetime-local"
              required
            />
            <Input id="scheduledEnd" name="scheduledEnd" label="Chegada prevista" type="datetime-local" />
          </div>

          <Input id="notes" name="notes" label="Observações" />

          {error && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/viagens')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Criar viagem'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
