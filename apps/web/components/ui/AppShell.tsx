import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

/**
 * Shell compartilhado (sidebar + topbar) usado por todas as telas autenticadas.
 * Cada módulo só precisa envolver seu conteúdo com <AppShell title="...">.
 */
export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar title={title} />
        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  );
}
