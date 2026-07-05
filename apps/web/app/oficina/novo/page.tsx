'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { MaintenanceOrder, MAINTENANCE_TYPE_LABELS, Vehicle, PaginatedResponse } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

export default function NewMaintenanceOrderPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    api
      .get<PaginatedResponse<Vehicle>>('/vehicles?pageSize=100', token)
      .then((response) => setVehicles(response.items));
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      vehicleId: String(form.get('vehicleId')),
      type: String(form.get('type')),
      problemDescription: String(form.get('problemDescription')),
      mechanicName: form.get('mechanicName') ? String(form.get('mechanicName')) : undefined,
      notes: form.get('notes') ? String(form.get('notes')) : undefined,
    };

    try {
      const order = await api.post<MaintenanceOrder>('/maintenance-orders', payload, token);
      router.push(`/oficina/${order.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível abrir a ordem de serviço.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold">Abrir ordem de serviço</h2>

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
              id="type"
              name="type"
              label="Tipo"
              required
              placeholder="Selecione"
              options={Object.entries(MAINTENANCE_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </div>

          <Input id="problemDescription" name="problemDescription" label="Descrição do problema" required />
          <Input id="mechanicName" name="mechanicName" label="Mecânico responsável" />
          <Input id="notes" name="notes" label="Observações" />

          {error && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
          )}

          <p className="text-xs text-ink-tertiary">
            Ao abrir a ordem, o veículo passa automaticamente para o status &quot;Em manutenção&quot;.
          </p>

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/oficina')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Abrindo...' : 'Abrir ordem de serviço'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
