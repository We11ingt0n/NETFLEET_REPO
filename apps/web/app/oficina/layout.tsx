import { AppShell } from '@/components/ui/AppShell';

export default function OficinaLayout({ children }: { children: React.ReactNode }) {
  return <AppShell title="Oficina">{children}</AppShell>;
}
