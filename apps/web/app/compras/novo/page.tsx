'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { PurchaseOrder, Supplier, WarehouseItem, PaginatedResponse } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

interface DraftItem {
  itemId: string;
  quantityOrdered: string;
  unitCost: string;
}

export default function NewPurchaseOrderPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [warehouseItems, setWarehouseItems] = useState<WarehouseItem[]>([]);
  const [supplierId, setSupplierId] = useState('');
  const [notes, setNotes] = useState('');
  const [draftItems, setDraftItems] = useState<DraftItem[]>([
    { itemId: '', quantityOrdered: '', unitCost: '' },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      api.get<Supplier[]>('/suppliers', token),
      api.get<PaginatedResponse<WarehouseItem>>('/warehouse-items?pageSize=200', token),
    ]).then(([suppliersData, itemsResponse]) => {
      setSuppliers(suppliersData.filter((s) => s.isActive));
      setWarehouseItems(itemsResponse.items);
    });
  }, [token]);

  function updateDraftItem(index: number, field: keyof DraftItem, value: string) {
    setDraftItems((current) =>
      current.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  function addDraftItem() {
    setDraftItems((current) => [...current, { itemId: '', quantityOrdered: '', unitCost: '' }]);
  }

  function removeDraftItem(index: number) {
    setDraftItems((current) => current.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setLoading(true);

    const payload = {
      supplierId,
      notes: notes || undefined,
      items: draftItems
        .filter((item) => item.itemId)
        .map((item) => ({
          itemId: item.itemId,
          quantityOrdered: Number(item.quantityOrdered),
          unitCost: Number(item.unitCost),
        })),
    };

    try {
      const order = await api.post<PurchaseOrder>('/purchase-orders', payload, token);
      router.push(`/compras/${order.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível criar o pedido de compra.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="mb-6 text-xl font-semibold">Novo pedido de compra</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card className="flex flex-col gap-4">
          <Select
            id="supplierId"
            label="Fornecedor"
            required
            placeholder="Selecione um fornecedor"
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
          />
          <Input
            id="notes"
            label="Observações"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink-secondary">Itens do pedido</h3>
            <Button type="button" variant="ghost" onClick={addDraftItem}>
              + Adicionar item
            </Button>
          </div>

          {draftItems.map((draft, index) => (
            <div key={index} className="grid grid-cols-12 items-end gap-3 border-t border-border pt-4 first:border-0 first:pt-0">
              <div className="col-span-6">
                <Select
                  id={`item-${index}`}
                  label="Item"
                  required
                  placeholder="Selecione"
                  value={draft.itemId}
                  onChange={(e) => updateDraftItem(index, 'itemId', e.target.value)}
                  options={warehouseItems.map((i) => ({ value: i.id, label: `${i.sku} — ${i.name}` }))}
                />
              </div>
              <div className="col-span-2">
                <Input
                  id={`qty-${index}`}
                  label="Qtd."
                  type="number"
                  min={0.001}
                  step="0.001"
                  required
                  value={draft.quantityOrdered}
                  onChange={(e) => updateDraftItem(index, 'quantityOrdered', e.target.value)}
                />
              </div>
              <div className="col-span-3">
                <Input
                  id={`cost-${index}`}
                  label="Custo unit. (R$)"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={draft.unitCost}
                  onChange={(e) => updateDraftItem(index, 'unitCost', e.target.value)}
                />
              </div>
              <div className="col-span-1">
                {draftItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDraftItem(index)}
                    className="mb-2.5 text-sm text-danger hover:underline"
                  >
                    Remover
                  </button>
                )}
              </div>
            </div>
          ))}
        </Card>

        {error && (
          <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
        )}

        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => router.push('/compras')}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Salvando...' : 'Criar pedido'}
          </Button>
        </div>
      </form>
    </div>
  );
}
