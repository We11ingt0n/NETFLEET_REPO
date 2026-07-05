/**
 * Elemento de assinatura do Dashboard: gauge radial de disponibilidade da frota.
 * É o indicador mais característico de um SaaS de gestão de frotas — "quantos
 * dos meus veículos estão prontos para rodar agora" — por isso ganha o
 * tratamento visual mais ousado da página (verde-limão grande sobre preto),
 * enquanto o resto da interface permanece disciplinado.
 */
export function FleetAvailabilityGauge({ percentage }: { percentage: number }) {
  const radius = 88;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-56 w-56 items-center justify-center">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="#1B1B1B"
          strokeWidth="14"
        />
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="#A6FF00"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 700ms ease-out' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-5xl font-bold tracking-tight text-ink">
          {clamped.toFixed(0)}%
        </span>
        <span className="mt-1 text-sm text-ink-secondary">Disponibilidade</span>
      </div>
    </div>
  );
}
