'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useRequireAuth } from '@/lib/useRequireAuth';
import { Supplier } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

export default function FornecedoresPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<Supplier[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchSuppliers = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<Supplier[]>('/suppliers', token);
      setSuppliers(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os fornecedores.');
    }
  }, [token]);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setFormError(null);
    setSaving(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get('name')),
      document: String(form.get('document')),
      email: form.get('email') ? String(form.get('email')) : undefined,
      phone: form.get('phone') ? String(form.get('phone')) : undefined,
      address: form.get('address') ? String(form.get('address')) : undefined,
    };

    try {
      await api.post('/suppliers', payload, token);
      event.currentTarget.reset();
      fetchSuppliers();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Não foi possível cadastrar o fornecedor.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(supplier: Supplier) {
    if (!token) return;
    if (!window.confirm(`Desativar o fornecedor ${supplier.name}?`)) return;
    try {
      await api.del(`/suppliers/${supplier.id}`, token);
      fetchSuppliers();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível desativar o fornecedor.');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Fornecedores</h2>
        <Button variant="ghost" onClick={() => router.push('/compras')}>
          Voltar
        </Button>
      </div>

      <form onSubmit={handleCreate}>
        <Card className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-ink-secondary">Novo fornecedor</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input id="name" name="name" label="Nome" required />
            <Input id="document" name="document" label="CNPJ/CPF" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input id="email" name="email" label="E-mail" type="email" />
            <Input id="phone" name="phone" label="Telefone" />
          </div>
          <Input id="address" name="address" label="Endereço" />
          {formError && (
            <p className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{formError}</p>
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Cadastrar fornecedor'}
            </Button>
          </div>
        </Card>
      </form>

      {error && (
        <Card className="text-danger">
          <p>{error}</p>
        </Card>
      )}

      {!suppliers && !error && <Card className="h-32 animate-pulse" />}

      {suppliers && suppliers.length === 0 && (
        <Card className="text-center text-ink-secondary">Nenhum fornecedor cadastrado ainda.</Card>
      )}

      {suppliers && suppliers.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-ink-secondary">
                <th className="px-6 py-3.5 font-medium">Nome</th>
                <th className="px-6 py-3.5 font-medium">CNPJ/CPF</th>
                <th className="px-6 py-3.5 font-medium">Contato</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
                <th className="px-6 py-3.5" />
              </tr>
            </thead>
            <tbody>
              {suppliers.map((supplier) => (
                <tr key={supplier.id} className="border-b border-border last:border-0">
                  <td className="px-6 py-4 font-medium">{supplier.name}</td>
                  <td className="px-6 py-4 text-ink-secondary">{supplier.document}</td>
                  <td className="px-6 py-4 text-ink-secondary">
                    {supplier.email ?? supplier.phone ?? '—'}
                  </td>
                  <td className="px-6 py-4">
                    <Badge tone={supplier.isActive ? 'accent' : 'neutral'}>
                      {supplier.isActive ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {supplier.isActive && (
                      <button
                        onClick={() => handleDeactivate(supplier)}
                        className="text-sm text-danger hover:underline"
                      >
                        Desativar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
