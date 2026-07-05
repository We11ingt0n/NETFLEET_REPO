import { AppShell } from '@/components/ui/AppShell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AppShell title="Dashboard Executivo">{children}</AppShell>;
}
