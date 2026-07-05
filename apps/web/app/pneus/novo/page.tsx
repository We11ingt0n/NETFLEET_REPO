'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { Tire } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

export default function NewTirePage() {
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
      serialNumber: String(form.get('serialNumber')),
      brand: String(form.get('brand')),
      model: String(form.get('model')),
      size: String(form.get('size')),
      purchaseCost: Number(form.get('purchaseCost')),
      purchaseDate: String(form.get('purchaseDate')),
    };

    try {
      const tire = await api.post<Tire>('/tires', payload, token);
      router.push(`/pneus/${tire.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível cadastrar o pneu.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold">Novo pneu</h2>

      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-4">
          <Input id="serialNumber" name="serialNumber" label="Número de série (fogo)" required />

          <div className="grid grid-cols-2 gap-4">
            <Input id="brand" name="brand" label="Marca" required />
            <Input id="model" name="model" label="Modelo" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input id="size" name="size" label="Medida" placeholder="295/80R22.5" required />
            <Input
              id="purchaseCost"
              name="purchaseCost"
              label="Custo de compra (R$)"
              type="number"
              min={0}
              step="0.01"
              required
            />
          </div>

          <Input id="purchaseDate" name="purchaseDate" label="Data da compra" type="date" required />

          {error && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/pneus')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Cadastrar pneu'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
