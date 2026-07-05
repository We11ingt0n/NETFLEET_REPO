'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { saveToken } from '@/lib/auth';
import { LoginResponse } from '@/lib/types';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await api.post<LoginResponse>('/auth/login', { email, password });
      saveToken(response.accessToken);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível entrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center gap-2">
          <span className="h-3 w-3 rounded-full bg-accent" />
          <span className="text-2xl font-bold tracking-tight">NexFleet</span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-base-raised p-8"
        >
          <h1 className="mb-1 text-xl font-semibold">Entrar</h1>
          <p className="mb-6 text-sm text-ink-secondary">
            Acesse o painel de gestão da sua frota.
          </p>

          <label className="mb-1.5 block text-sm text-ink-secondary" htmlFor="email">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded-xl border border-border bg-base px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            placeholder="voce@empresa.com"
          />

          <label className="mb-1.5 block text-sm text-ink-secondary" htmlFor="password">
            Senha
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-6 w-full rounded-xl border border-border bg-base px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            placeholder="••••••••"
          />

          {error && (
            <p className="mb-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>
      </div>
    </main>
  );
}
