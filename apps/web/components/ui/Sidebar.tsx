'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/**
 * Navegação lateral com todos os módulos do NexFleet. Módulos cuja tela
 * ainda não foi construída ficam visíveis (para dar visibilidade do
 * escopo completo do produto) mas marcados como "Em breve", em vez de
 * levar a uma rota quebrada.
 */
const NAV_ITEMS: Array<{ label: string; href: string; available: boolean }> = [
  { label: 'Dashboard', href: '/dashboard', available: true },
  { label: 'Frota', href: '/frota', available: true },
  { label: 'Motoristas', href: '/motoristas', available: true },
  { label: 'Viagens', href: '/viagens', available: true },
  { label: 'Oficina', href: '/oficina', available: true },
  { label: 'Almoxarifado', href: '/almoxarifado', available: true },
  { label: 'Compras', href: '/compras', available: true },
  { label: 'Combustível', href: '/combustivel', available: true },
  { label: 'Pneus', href: '/pneus', available: true },
  { label: 'Pedágios', href: '/pedagios', available: true },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-border bg-base px-4 py-6">
      <div className="mb-8 flex items-center gap-2 px-2">
        <span className="h-2.5 w-2.5 rounded-full bg-accent" />
        <span className="text-lg font-bold tracking-tight">NexFleet</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          if (!item.available) {
            return (
              <div
                key={item.href}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-ink-tertiary"
              >
                <span>{item.label}</span>
                <span className="text-[10px] uppercase tracking-wide">Em breve</span>
              </div>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-xl px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-accent-soft font-medium text-accent'
                  : 'text-ink-secondary hover:bg-base-hover hover:text-ink'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
