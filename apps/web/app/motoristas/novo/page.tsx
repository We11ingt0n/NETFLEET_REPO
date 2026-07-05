'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { Driver, CNH_CATEGORY_LABELS } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';

export default function NewDriverPage() {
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
      name: String(form.get('name')),
      cpf: String(form.get('cpf')),
      phone: String(form.get('phone')),
      birthDate: String(form.get('birthDate')),
      admissionDate: String(form.get('admissionDate')),
      cnhNumber: String(form.get('cnhNumber')),
      cnhCategory: String(form.get('cnhCategory')),
      cnhExpiration: String(form.get('cnhExpiration')),
    };

    try {
      const driver = await api.post<Driver>('/drivers', payload, token);
      router.push(`/motoristas/${driver.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível cadastrar o motorista.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-semibold">Novo motorista</h2>

      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-4">
          <Input id="name" name="name" label="Nome completo" required />

          <div className="grid grid-cols-2 gap-4">
            <Input id="cpf" name="cpf" label="CPF" required maxLength={14} />
            <Input id="phone" name="phone" label="Telefone" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input id="birthDate" name="birthDate" label="Data de nascimento" type="date" required />
            <Input id="admissionDate" name="admissionDate" label="Data de admissão" type="date" required />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Input id="cnhNumber" name="cnhNumber" label="Número da CNH" required />
            </div>
            <Select
              id="cnhCategory"
              name="cnhCategory"
              label="Categoria"
              required
              placeholder="Selecione"
              options={Object.entries(CNH_CATEGORY_LABELS).map(([value, label]) => ({ value, label }))}
            />
          </div>

          <Input id="cnhExpiration" name="cnhExpiration" label="Validade da CNH" type="date" required />

          {error && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push('/motoristas')}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Cadastrar motorista'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
