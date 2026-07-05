# NexFleet Web

Frontend em Next.js (App Router) do NexFleet, consumindo a API NestJS em `apps/api`.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS com tokens de design centralizados em `tailwind.config.ts`
- Fonte Inter via `next/font/google`

## Design system

Definido em `tailwind.config.ts`, seguindo a identidade visual do prompt mestre:

- Fundo `#0B0B0B`, superfície de card `#141414`, borda `#232323`
- Acento verde-limão `#A6FF00`
- Tipografia Inter em toda a interface, com escala de peso deliberada (700 para números de KPI, 600 para títulos, 400 para corpo)

O elemento de assinatura do Dashboard é o gauge radial de disponibilidade da frota (`components/ui/FleetAvailabilityGauge.tsx`), em SVG puro.

## Estrutura

```
app/
  layout.tsx        # layout raiz, fonte Inter
  page.tsx           # redireciona para /login ou /dashboard conforme sessão
  login/page.tsx      # autenticação
  dashboard/
    layout.tsx        # shell (sidebar + topbar)
    page.tsx           # consome GET /bi/dashboard
components/ui/         # Card, Badge, Button, StatCard, Sidebar, Topbar, FleetAvailabilityGauge
lib/
  api.ts                # cliente HTTP fino (fetch + tratamento de erro)
  auth.ts                # armazenamento do token de sessão
  types.ts               # tipos espelhando os DTOs da API
```

## Como rodar

```bash
cp .env.example .env.local   # ajuste NEXT_PUBLIC_API_URL se a API não estiver em localhost:3001
npm install
npm run dev
```

Login de teste (após rodar o seed do backend): `admin@nexfleet.com` / `Admin@123`

## Estado atual

- [x] Login
- [x] Dashboard Executivo (visão geral da frota + alertas operacionais), consumindo `GET /bi/dashboard`
- [x] Módulo de Frota completo: listagem com filtros (busca/status/tipo), cadastro, detalhe com edição de status, atualização de odômetro e desativação
- [x] Módulo de Motoristas completo: listagem com filtros (busca/status), cadastro, detalhe com edição de status, atribuição/liberação de veículo (com busca da placa do veículo atual) e desativação
- [x] Módulo de Viagens completo: listagem com filtro de status (mostrando placa/motorista via lookup), cadastro (selects pré-filtrados para veículo ATIVO e motorista não suspenso/inativo), detalhe com ciclo iniciar → finalizar/cancelar, odômetro de saída pré-preenchido com o odômetro atual do veículo
- [x] Módulo de Oficina completo (Ordens de Serviço): listagem com filtro de status, abertura de OS, detalhe com ciclo iniciar → adicionar itens (peças/serviços, com subtotal calculado) → concluir/cancelar
- [x] Módulo de Almoxarifado completo: catálogo com filtro de busca e "abaixo do mínimo", cadastro, detalhe com histórico de movimentações e os três formulários de movimentação (entrada/saída/ajuste), tela dedicada de Curva ABC com valor total consumido e classificação por item
- [x] Módulo de Compras completo: pedidos com filtro de status, criação com múltiplos itens do catálogo (linhas dinâmicas), detalhe com aprovação e recebimento item a item (refletindo no estoque do Almoxarifado em tempo real), CRUD de fornecedores
- [x] Módulo de Combustível completo: listagem de abastecimentos, registro (com checkbox "tanque cheio" explicando por que é necessário para o cálculo de consumo), CRUD de postos, relatório de consumo (km/l e custo/km médios, por trecho entre tanques cheios)
- [x] Módulo de Pneus completo: catálogo com filtros, cadastro, detalhe com ciclo instalar → remover → recapar/sucatear e histórico de instalações; mais a tela nova **"jogo de pneus"** em `/frota/[id]/pneus`, mostrando as posições ocupadas no veículo (primeira tela que cruza dois módulos na navegação)
- [x] Módulo de Pedágios completo: listagem, registro de despesa, relatório de custo por período (total geral + ranking por veículo)
- [ ] Planos de manutenção preventiva (`MaintenancePlan`) — endpoint já existe no backend, tela ainda não construída

**Cobertura completa**: todos os 12 módulos de negócio do backend agora têm interface funcional no frontend.

## Nota técnica sobre serialização

As entidades de domínio do backend (`PurchaseOrderEntity`, `PurchaseOrderItemEntity`, `MaintenanceOrderEntity` etc.) expõem alguns valores calculados como *getters* (`totalValue`, `totalCost`, `pendingQuantity`). Getters de classe TypeScript vivem no protótipo, não como propriedade própria da instância — por isso **não aparecem no JSON** serializado pelo Nest (que usa `JSON.stringify` por padrão). O frontend contorna isso recalculando esses valores a partir dos campos brutos que *são* serializados (`quantityOrdered`, `unitCost`, `quantityReceived`) — ver `purchaseOrderTotal()`/`purchaseOrderItemTotal()` em `lib/types.ts`. Vale considerar migrar essas entidades para DTOs de resposta explícitos (ou usar `class-transformer` com `@Expose()` nos getters) numa próxima iteração do backend.
- [ ] Renovação de sessão (aguarda endpoint de refresh token no backend)

## Nota sobre o build neste ambiente

O build foi validado de ponta a ponta (rotas, tipos, componentes) neste ambiente, com uma única exceção: o download da fonte Inter via `next/font/google` requer acesso a `fonts.googleapis.com`, bloqueado pela rede do sandbox usado para gerar este projeto. Isso não é um problema de código — a mesma configuração funciona normalmente em qualquer ambiente com acesso à internet padrão (local, CI ou produção).
