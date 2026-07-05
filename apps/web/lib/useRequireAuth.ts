'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from './auth';

/**
 * Garante que a página só renderiza com um token de sessão válido presente,
 * redirecionando para /login caso contrário. Evita repetir esse boilerplate
 * em toda página autenticada do dashboard.
 */
export function useRequireAuth(): string | null {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const existing = getToken();
    if (!existing) {
      router.push('/login');
      return;
    }
    setToken(existing);
  }, [router]);

  return token;
}
