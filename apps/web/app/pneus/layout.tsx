import { AppShell } from '@/components/ui/AppShell';

export default function PneusLayout({ children }: { children: React.ReactNode }) {
  return <AppShell title="Pneus">{children}</AppShell>;
}
