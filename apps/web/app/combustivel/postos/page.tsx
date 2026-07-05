'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { FuelStation } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

export default function PostosPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [stations, setStations] = useState<FuelStation[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchStations = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<FuelStation[]>('/fuel-stations', token);
      setStations(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os postos.');
    }
  }, [token]);

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setFormError(null);
    setSaving(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get('name')),
      document: form.get('document') ? String(form.get('document')) : undefined,
      address: form.get('address') ? String(form.get('address')) : undefined,
    };

    try {
      await api.post('/fuel-stations', payload, token);
      event.currentTarget.reset();
      fetchStations();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Não foi possível cadastrar o posto.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Postos de combustível</h2>
        <Button variant="ghost" onClick={() => router.push('/combustivel')}>
          Voltar
        </Button>
      </div>

      <form onSubmit={handleCreate}>
        <Card className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-ink-secondary">Novo posto</h3>
          <Input id="name" name="name" label="Nome" required />
          <div className="grid grid-cols-2 gap-4">
            <Input id="document" name="document" label="CNPJ" placeholder="Opcional (posto interno)" />
            <Input id="address" name="address" label="Endereço" />
          </div>
          {formError && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{formError}</p>
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Cadastrar posto'}
            </Button>
          </div>
        </Card>
      </form>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!stations && !error && <Card className="h-32 animate-pulse" />}

      {stations && stations.length === 0 && (
        <Card className="text-center text-ink-secondary">Nenhum posto cadastrado ainda.</Card>
      )}

      {stations && stations.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Nome</th>
                <th className="px-6 py-3.5 font-medium">CNPJ</th>
                <th className="px-6 py-3.5 font-medium">Endereço</th>
              </tr>
            </thead>
            <tbody>
              {stations.map((station) => (
                <tr key={station.id} className="border-b border-border last:border-0">
                  <td className="px-6 py-4 font-medium">{station.name}</td>
                  <td className="px-6 py-4 text-ink-secondary">{station.document ?? '—'}</td>
                  <td className="px-6 py-4 text-ink-secondary">{station.address ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
