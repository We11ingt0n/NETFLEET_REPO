import { AppShell } from '@/components/ui/AppShell';

export default function ViagensLayout({ children }: { children: React.ReactNode }) {
  return <AppShell title="Viagens">{children}</AppShell>;
}
