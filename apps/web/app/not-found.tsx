import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <span className="h-2.5 w-2.5 rounded-full bg-accent" />
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="max-w-sm text-sm text-ink-secondary">
        O endereço que você acessou não existe ou foi movido.
      </p>
      <Link href="/dashboard" className="mt-2 text-sm font-medium text-accent hover:underline">
        Voltar ao dashboard
      </Link>
    </main>
  );
}
