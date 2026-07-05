'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { formatCurrency } from '@/lib/format';
import { AbcClass, ABC_CLASS_LABELS, PaginatedResponse, WarehouseItem } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

interface AbcCurveResult {
  windowDays: number;
  totalValue: number;
  items: Array<{ itemId: string; totalValue: number; abcClass: AbcClass }>;
}

const ABC_BADGE_TONE: Record<AbcClass, 'accent' | 'warning' | 'neutral' | 'danger'> = {
  A: 'accent',
  B: 'warning',
  C: 'neutral',
  NAO_CLASSIFICADO: 'neutral',
};

export default function AbcCurvePage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [windowDays, setWindowDays] = useState(90);
  const [result, setResult] = useState<AbcCurveResult | null>(null);
  const [itemNames, setItemNames] = useState<Map<string, WarehouseItem>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [curveResponse, itemsResponse] = await Promise.all([
        api.get<AbcCurveResult>(`/warehouse/bi/abc-curve?windowDays=${windowDays}`, token),
        api.get<PaginatedResponse<WarehouseItem>>('/warehouse-items?pageSize=200', token),
      ]);
      setResult(curveResponse);
      setItemNames(new Map(itemsResponse.items.map((i) => [i.id, i])));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível calcular a Curva ABC.');
    } finally {
      setLoading(false);
    }
  }, [token, windowDays]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Curva ABC</h2>
          <p className="text-sm text-ink-secondary">
            Classificação dos itens pelo valor consumido (regra 80/15/5)
          </p>
        </div>
        <Button variant="ghost" onClick={() => router.push('/almoxarifado')}>
          Voltar
        </Button>
      </div>

      <Card className="flex items-end gap-4">
        <div className="w-48">
          <Input
            id="windowDays"
            label="Janela (dias)"
            type="number"
            min={1}
            value={windowDays}
            onChange={(e) => setWindowDays(Number(e.target.value))}
          />
        </div>
        <Button onClick={calculate} disabled={loading}>
          {loading ? 'Calculando...' : 'Calcular Curva ABC'}
        </Button>
      </Card>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {result && (
        <>
          <Card>
            <span className="text-sm text-ink-secondary">Valor total consumido no período</span>
            <div className="mt-2 text-3xl font-bold tracking-tight">
              {formatCurrency(result.totalValue)}
            </div>
          </Card>

          {result.items.length === 0 ? (
            <Card className="text-center text-ink-secondary">
              Nenhuma saída de estoque registrada nesse período.
            </Card>
          ) : (
            <Card className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-ink-secondary">
                    <th className="px-6 py-3.5 font-medium">Item</th>
                    <th className="px-6 py-3.5 font-medium">Valor consumido</th>
                    <th className="px-6 py-3.5 font-medium">Classe</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((entry) => (
                    <tr key={entry.itemId} className="border-b border-border last:border-0">
                      <td className="px-6 py-4 font-medium">
                        {itemNames.get(entry.itemId)?.name ?? entry.itemId}
                      </td>
                      <td className="px-6 py-4 text-ink-secondary">{formatCurrency(entry.totalValue)}</td>
                      <td className="px-6 py-4">
                        <Badge tone={ABC_BADGE_TONE[entry.abcClass]}>
                          {ABC_CLASS_LABELS[entry.abcClass]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
