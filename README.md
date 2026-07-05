# NexFleet — Fundação do Projeto

SaaS premium de gestão de frotas. Esta etapa entrega a **base arquitetural** sobre a qual todos os módulos de negócio (frota, oficina, almoxarifado, BI etc.) serão construídos.

## Stack desta etapa

- **Backend**: NestJS + TypeScript (strict mode)
- **Banco**: PostgreSQL + Prisma
- **Cache**: Redis (infra pronta via Docker; integração de cache virá no módulo que precisar)
- **Storage**: MinIO (infra pronta via Docker; integração virá no módulo de Documentação/Almoxarifado)
- **Monorepo**: pnpm workspaces + Turborepo

## Estrutura

```
nexfleet/
├── docker-compose.yml          # Postgres, Redis, MinIO
├── apps/
│   └── api/                    # Backend NestJS
│       ├── prisma/
│       │   ├── schema.prisma   # Company, User, Role, Permission, AuditLog...
│       │   └── seed.ts         # Dados iniciais (empresa demo + admin)
│       └── src/
│           ├── config/         # Configuração centralizada (env)
│           ├── shared/         # Código transversal reutilizável
│           │   ├── database/   # PrismaService/PrismaModule
│           │   ├── decorators/ # @Roles(), @CurrentUser()
│           │   ├── guards/     # JwtAuthGuard, RolesGuard (RBAC)
│           │   ├── filters/    # Tratamento global de erros
│           │   └── interceptors/ # Logging
│           └── modules/
│               ├── auth/       # Login, JWT, hashing de senha
│               ├── users/      # CRUD de usuários (Repository Pattern)
│               ├── roles/      # RBAC (roles/permissions)
│               └── companies/  # Multi-tenant
```

Cada módulo de negócio segue **Clean Architecture**:

- `domain/` — entidades e interfaces (contratos). Não depende de nada externo.
- `application/` — casos de uso (regra de negócio) e DTOs. Depende só do domínio.
- `infrastructure/` — implementações concretas (Prisma, bcrypt, etc). Implementa as interfaces do domínio.
- `presentation/` — controllers HTTP. Só orquestra: recebe request, chama use case, devolve resposta.

Isso garante que a regra de negócio nunca depende do Nest, do Prisma ou do protocolo HTTP — só de abstrações. Trocar o ORM ou expor a mesma lógica via GraphQL no futuro não exige tocar em `domain/` ou `application/`.

## Como rodar

```bash
# 1. Subir infraestrutura
docker compose up -d

# 2. Instalar dependências
pnpm install

# 3. Configurar variáveis de ambiente
cp .env.example apps/api/.env

# 4. Rodar migrations e seed
cd apps/api
pnpm prisma:migrate
pnpm prisma:seed

# 5. Subir a API
pnpm dev
```

Login de teste após o seed: `admin@nexfleet.com` / `Admin@123`

## O que foi concluído nesta etapa

- [x] Monorepo (pnpm + Turborepo)
- [x] Docker Compose (Postgres, Redis, MinIO)
- [x] Schema Prisma base: `Company` (tenant), `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `RefreshToken`, `AuditLog`
- [x] Soft delete (`deletedAt`) em entidades sensíveis
- [x] Autenticação JWT (login, access + refresh token)
- [x] RBAC (`@Roles()` + `RolesGuard`)
- [x] Hashing de senha (bcrypt) desacoplado via interface de domínio
- [x] Auditoria básica (log de login)
- [x] Tratamento global de erros + logging de requests
- [x] Seed com empresa demo, roles padrão e usuário admin
- [x] Módulo Users com Repository Pattern completo (referência para os próximos módulos)
- [x] Módulo de Gestão de Frota (`Vehicle`, `Implement`) com regras de negócio (odômetro não regride, veículo vendido não muda status, implemento não acopla duas vezes)
- [x] Módulo de Motoristas (`Driver`) com regras de CNH válida/vencida e atribuição de veículo, endpoint `/drivers/me` para o app do motorista
- [x] Módulo de Viagens (`Trip`) — ciclo de vida completo (planejar → iniciar → finalizar/cancelar), orquestrando Trip + Driver + Vehicle via interfaces de domínio (sem acoplamento direto entre módulos)
- [x] Módulo de Oficina/Manutenção (`MaintenancePlan`, `MaintenanceOrder`, `MaintenanceItem`) — ciclo de OS (abrir → iniciar → concluir/cancelar), atualiza `Vehicle.status` automaticamente e recalcula a próxima manutenção preventiva por km/data ao concluir
- [x] Módulo de Almoxarifado (`WarehouseItem`, `StockLocation`, `StockMovement`) — controle de estoque com custo médio ponderado, movimentações rastreáveis (entrada/saída/ajuste) e cálculo de Curva ABC (regra 80/15/5) sobre o consumo real
- [x] Módulo de Compras (`Supplier`, `PurchaseOrder`, `PurchaseOrderItem`) — fecha o ciclo de suprimentos: pedido → aprovação → recebimento (parcial ou total) gerando entrada de estoque real, reaproveitando o `RegisterStockEntryUseCase` do Almoxarifado
- [x] Módulo de Combustível (`FuelStation`, `FuelRecord`) — registra abastecimentos, atualiza o odômetro do veículo automaticamente, debita tanque próprio via `RegisterStockExitUseCase` quando aplicável, e calcula relatório de consumo (km/l e custo/km) por veículo a partir de tanques cheios consecutivos
- [x] Módulo de Pneus (`Tire`, `TireInstallation`) — ciclo completo (novo → instalar → remover → recapar/sucatear), histórico de posição/rodízio por veículo, acumula vida útil real em km rodados por trecho
- [x] Módulo de Pedágios (`TollExpense`) — registro de despesas por veículo/viagem e relatório de custo por período
- [x] Módulo de Dashboard/BI Executivo (`BiModule`) — consolida leituras de todos os módulos de negócio: visão geral da frota (disponibilidade %), custo por km por veículo (combustível + manutenção + pedágio ÷ km rodado em viagens), e painel de alertas operacionais (CNH vencendo, estoque abaixo do mínimo, OS em aberto, manutenção preventiva vencida)

**Marco arquitetural**: o `BiModule` não possui `domain/` nem `infrastructure/` próprios — ele não gerencia nenhuma entidade nova, apenas orquestra as interfaces de repositório que os outros 11 módulos já expõem. Isso só foi possível porque cada módulo, desde a Fundação, expôs suas regras de negócio via interface de domínio (Repository Pattern) em vez de acesso direto ao Prisma — o BI é a prova de que a arquitetura escalou como planejado.
- [x] **Frontend Web** (`apps/web`) — Next.js 15 + React 19 + TypeScript + Tailwind, tema escuro premium (#0B0B0B / #A6FF00) conforme especificado, fonte Inter. Login funcional e Dashboard Executivo consumindo `GET /bi/dashboard` de verdade, com gauge radial de disponibilidade da frota como elemento de assinatura visual. Build validado de ponta a ponta.
- [x] **Frontend — módulo de Frota completo**: listagem com filtros (busca/status/tipo), cadastro, tela de detalhe com edição de status, atualização de odômetro e desativação — todas as telas consumindo os endpoints REST já existentes no backend, sem nenhuma alteração necessária nele. Componentes `Input`/`Select`/`AppShell` extraídos para reuso nos próximos módulos.
- [x] **Frontend — módulo de Motoristas completo**: listagem com filtros (busca/status), badge de validade de CNH (vencida/vencendo/válida, espelhando no cliente a mesma janela de 30 dias do backend), cadastro, detalhe com mudança de status, atribuição/liberação de veículo e desativação
- [x] **Frontend — módulo de Viagens completo**: listagem com lookup de placa/motorista, cadastro com selects pré-filtrados (veículo ATIVO, motorista não suspenso/inativo), detalhe exercitando o ciclo real iniciar → finalizar/cancelar, com odômetro de saída pré-preenchido a partir do odômetro atual do veículo
- [x] **Frontend — módulo de Oficina completo**: listagem de OS com filtro de status, abertura de OS, detalhe com tabela de itens (subtotal calculado por linha, custo total exibido em tempo real) e o ciclo iniciar → adicionar itens → concluir/cancelar
- [x] **Frontend — módulo de Almoxarifado completo**: catálogo com busca e filtro "abaixo do mínimo" (destacado visualmente na listagem), cadastro, detalhe com histórico de movimentações e os três formulários de movimentação (entrada com custo unitário, saída limitada ao saldo disponível, ajuste de inventário), tela dedicada de Curva ABC mostrando valor total consumido e classificação por item
- [x] **Frontend — módulo de Compras completo**: pedidos com filtro de status, criação com linhas de item dinâmicas (adicionar/remover), detalhe com aprovação e recebimento item a item — recebendo um item, o estoque do Almoxarifado sobe de verdade, fechando visualmente o ciclo de suprimentos — e CRUD simples de fornecedores
- [x] **Frontend — módulo de Combustível completo**: listagem de abastecimentos, registro (com checkbox "tanque cheio" explicando por que é necessário para o cálculo de consumo), CRUD de postos, relatório de consumo (km/l e custo/km médios por trecho entre tanques cheios)
- [x] **Frontend — módulo de Pneus completo**: catálogo com filtros, cadastro, detalhe com ciclo instalar → remover → recapar/sucatear e histórico de instalações; e a tela **"jogo de pneus"** em `/frota/[id]/pneus` — a primeira tela do frontend a cruzar dois módulos (Frota + Pneus), mostrando visualmente quais posições do veículo estão ocupadas agora
- [x] **Frontend — módulo de Pedágios completo**: listagem, registro de despesa, relatório de custo por período com ranking por veículo

**Marco: cobertura completa do frontend.** Os 12 módulos de negócio do backend (Frota, Motoristas, Viagens, Oficina, Almoxarifado, Compras, Combustível, Pneus, Pedágios, além de Auth/Users/Companies/Roles da Fundação e o Dashboard/BI) têm interface funcional, todas validadas com `npm run build` real — 34 rotas ao todo.

## Nota técnica descoberta durante a construção do frontend

As entidades de domínio do backend (`PurchaseOrderEntity`, `PurchaseOrderItemEntity`, `MaintenanceOrderEntity`, `FuelRecordEntity`, `TireInstallationEntity` etc.) expõem valores calculados como *getters* de classe. Getters TypeScript vivem no protótipo, não como propriedade própria da instância, então **não são serializados no JSON** que o Nest devolve por padrão (via `JSON.stringify`). O frontend contorna isso recalculando esses valores a partir dos campos brutos que o backend realmente serializa — documentado em `lib/types.ts`. Vale considerar, numa próxima iteração do backend, migrar para DTOs de resposta explícitos ou usar `class-transformer` com `@Expose()` nos getters.

## O que falta (próximas etapas)

1. **Refresh token endpoint** + revogação (logout) no backend, e renovação de sessão automática no frontend
2. **Tela de Planos de Manutenção Preventiva** — endpoint já existe no backend (`/maintenance-plans`)
1. **Refresh token endpoint** + revogação (logout) no backend, e renovação de sessão automática no frontend
2. **Tela de Planos de Manutenção Preventiva** — endpoint já existe no backend (`/maintenance-plans`)
3. **Integrações de borda do Almoxarifado**: leitura de código de barras/QR via coletor, importação de XML de NF-e
4. **App Mobile** (React Native) — Portal do Motorista
5. WebSocket Gateway para rastreamento em tempo real (GPS) e geofencing
6. Integração MinIO (upload de documentos)
7. Integração Redis (cache do `/bi/dashboard` e `/bi/cost-per-km`)
8. Estrutura de IA (previsão de manutenção, detecção de anomalias) — o BI já fornece os dados históricos necessários como base
9. Integrações externas: Rodopar, SAP, TOTVS, Senior, Oracle ERP

## Próximo passo sugerido

Com os 12 módulos de negócio cobertos em backend e frontend, o projeto passa de "construir funcionalidades" para "endurecer a plataforma". As três frentes de maior valor agora: (1) **refresh token + logout de verdade**, hoje a lacuna de segurança mais visível; (2) **WebSocket Gateway para rastreamento em tempo real**, o recurso mais citado no prompt mestre que ainda não existe; (3) **App Mobile** para o Portal do Motorista, já que hoje o motorista depende do navegador. Qualquer uma delas é um bom próximo passo — a escolha depende de qual risco (segurança, produto ou alcance) importa mais agora.
