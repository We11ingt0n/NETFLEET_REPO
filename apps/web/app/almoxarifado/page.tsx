'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatCurrency } from '@/lib/format';
import { PaginatedResponse, WarehouseItem, AbcClass, ABC_CLASS_LABELS } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

const ABC_BADGE_TONE: Record<AbcClass, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  A: 'accent',
  B: 'warning',
  C: 'neutral',
  NAO_CLASSIFICADO: 'neutral',
};

export default function AlmoxarifadoListPage() {
  const token = useRequireAuth();
  const [items, setItems] = useState<WarehouseItem[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [belowMinimum, setBelowMinimum] = useState(false);

  const fetchItems = useCallback(async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (belowMinimum) params.set('belowMinimum', 'true');

    try {
      const response = await api.get<PaginatedResponse<WarehouseItem>>(
        `/warehouse-items?${params.toString()}`,
        token,
      );
      setItems(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar o almoxarifado.');
    }
  }, [token, search, belowMinimum]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Itens de almoxarifado</h2>
          <p className="text-sm text-ink-secondary">{total} itens cadastrados</p>
        </div>
        <div className="flex gap-3">
          <Link href="/almoxarifado/curva-abc">
            <Button variant="ghost">Curva ABC</Button>
          </Link>
          <Link href="/almoxarifado/novo">
            <Button>Novo item</Button>
          </Link>
        </div>
      </div>

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            id="search"
            label="Buscar por nome, SKU ou código de barras"
            placeholder="Filtro de óleo"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 pb-2.5 text-sm text-ink-secondary">
          <input
            type="checkbox"
            checked={belowMinimum}
            onChange={(e) => setBelowMinimum(e.target.checked)}
            className="h-4 w-4 rounded border-border bg-base accent-accent"
          />
          Apenas abaixo do mínimo
        </label>
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!items && !error && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-16 animate-pulse" />
          ))}
        </div>
      )}

      {items && items.length === 0 && (
        <Card className="text-center text-ink-secondary">
          Nenhum item encontrado com os filtros atuais.
        </Card>
      )}

      {items && items.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">SKU</th>
                <th className="px-6 py-3.5 font-medium">Nome</th>
                <th className="px-6 py-3.5 font-medium">Estoque</th>
                <th className="px-6 py-3.5 font-medium">Custo médio</th>
                <th className="px-6 py-3.5 font-medium">Curva ABC</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isLow = item.currentStock < item.minStock;
                return (
                  <tr
                    key={item.id}
                    className="cursor-pointer border-b border-border last:border-0 hover:bg-base-hover"
                    onClick={() => (window.location.href = `/almoxarifado/${item.id}`)}
                  >
                    <td className="px-6 py-4 font-medium">{item.sku}</td>
                    <td className="px-6 py-4 text-ink-secondary">{item.name}</td>
                    <td className="px-6 py-4">
                      <span className={isLow ? 'font-medium text-danger' : 'text-ink-secondary'}>
                        {item.currentStock.toLocaleString('pt-BR')} {item.unit}
                      </span>
                      {isLow && (
                        <span className="ml-2">
                          <Badge tone="danger">Abaixo do mínimo</Badge>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-ink-secondary">{formatCurrency(item.averageCost)}</td>
                    <td className="px-6 py-4">
                      <Badge tone={ABC_BADGE_TONE[item.abcClass]}>{ABC_CLASS_LABELS[item.abcClass]}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
