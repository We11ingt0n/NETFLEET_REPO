'use client';

import { useRouter } from 'next/navigation';
import { clearToken } from '@/lib/auth';
import { Button } from './Button';

export function Topbar({ title }: { title: string }) {
  const router = useRouter();

  function handleLogout() {
    clearToken();
    router.push('/login');
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border px-8">
      <h1 className="text-lg font-semibold">{title}</h1>
      <Button variant="ghost" onClick={handleLogout}>
        Sair
      </Button>
    </header>
  );
}
