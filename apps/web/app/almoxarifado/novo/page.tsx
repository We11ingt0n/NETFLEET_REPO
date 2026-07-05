'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { WarehouseItem } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

export default function NewWarehouseItemPage() {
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
      sku: String(form.get('sku')),
      barcode: form.get('barcode') ? String(form.get('barcode')) : undefined,
      name: String(form.get('name')),
      description: form.get('description') ? String(form.get('description')) : undefined,
      unit: String(form.get('unit')),
      category: form.get('category') ? String(form.get('category')) : undefined,
      minStock: form.get('minStock') ? Number(form.get('minStock')) : undefined,
    };

    try {
      const item = await api.post<WarehouseItem>('/warehouse-items', payload, token);
      router.push(`/almoxarifado/${item.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível cadastrar o item.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold">Novo item de almoxarifado</h2>

      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input id="sku" name="sku" label="SKU" required />
            <Input id="barcode" name="barcode" label="Código de barras" placeholder="Opcional" />
          </div>

          <Input id="name" name="name" label="Nome" required />
          <Input id="description" name="description" label="Descrição" />

          <div className="grid grid-cols-3 gap-4">
            <Input id="unit" name="unit" label="Unidade (UN, L, KG...)" required />
            <Input id="category" name="category" label="Categoria" />
            <Input id="minStock" name="minStock" label="Estoque mínimo" type="number" min={0} step="0.01" />
          </div>

          {error && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/almoxarifado')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Cadastrar item'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
