'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { TollExpense, Vehicle, PaginatedResponse, TOLL_PAYMENT_METHOD_LABELS } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

export default function NewTollExpensePage() {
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
      plazaName: String(form.get('plazaName')),
      highway: form.get('highway') ? String(form.get('highway')) : undefined,
      amount: Number(form.get('amount')),
      paymentMethod: String(form.get('paymentMethod')),
      notes: form.get('notes') ? String(form.get('notes')) : undefined,
    };

    try {
      await api.post<TollExpense>('/toll-expenses', payload, token);
      router.push('/pedagios');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível registrar o pedágio.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold">Registrar pedágio</h2>

      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-4">
          <Select
            id="vehicleId"
            name="vehicleId"
            label="Veículo"
            required
            placeholder="Selecione um veículo"
            options={vehicles.map((v) => ({ value: v.id, label: v.plate }))}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input id="plazaName" name="plazaName" label="Praça de pedágio" required />
            <Input id="highway" name="highway" label="Rodovia" placeholder="Opcional" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input id="amount" name="amount" label="Valor (R$)" type="number" min={0.01} step="0.01" required />
            <Select
              id="paymentMethod"
              name="paymentMethod"
              label="Forma de pagamento"
              options={Object.entries(TOLL_PAYMENT_METHOD_LABELS).map(([value, label]) => ({ value, label }))}
              defaultValue="TAG"
            />
          </div>

          <Input id="notes" name="notes" label="Observações" />

          {error && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/pedagios')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Registrar pedágio'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
