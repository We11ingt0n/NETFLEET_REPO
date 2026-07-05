import { AppShell } from '@/components/ui/AppShell';

export default function FrotaLayout({ children }: { children: React.ReactNode }) {
  return <AppShell title="Frota">{children}</AppShell>;
}
