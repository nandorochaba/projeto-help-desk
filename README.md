# SmartDesk — Central de Chamados e Inventário de TI

Aplicação web administrativa para gestão de chamados de suporte técnico, controle de inventário de equipamentos de TI e acompanhamento de indicadores operacionais em tempo real.

Desenvolvida com Next.js (App Router), TypeScript, Tailwind CSS e Supabase (PostgreSQL, Auth e Row Level Security).

## Demonstração publicada

- **URL pública:** https://smartdesk-helpdesk.vercel.app
- **Como acessar:** abra a URL, clique em **Preencher demo** na tela de login (ou informe as credenciais abaixo) e clique em **Entrar**.
- **Credenciais de demonstração (permissões limitadas):**
  - E-mail: `demo@smartdesk.app`
  - Senha: `Demo@SmartDesk2026`
- **Restrições da conta demo:** autenticada via Supabase Auth com perfil `demo`; pode abrir chamados, editar campos permitidos, alterar status, registrar comentários e cadastrar/editar equipamentos, mas está impedida via políticas RLS no PostgreSQL de excluir registros ou alterar perfis de acesso.

## Capturas da aplicação

| Dashboard operacional | Gestão de chamados | Inventário de TI |
| --- | --- | --- |
| ![Dashboard operacional](docs/screenshots/01-dashboard.png) | ![Listagem e filtros de chamados](docs/screenshots/02-chamados.png) | ![Inventário de equipamentos](docs/screenshots/03-inventario.png) |
| KPIs reais, fila por status/prioridade e MTTR | Busca por código/título e filtros por status e prioridade | Ativos vinculados a usuários, setores e status |

## Escopo do sistema

### Implementado

- **Autenticação e controle de sessão**
  - Login e cadastro de usuários com Supabase Auth (`@supabase/ssr`), sem armazenamento de senhas em tabelas próprias.
  - Proteção de rotas privadas (`/dashboard`, `/chamados`, `/chamados/[id]`, `/inventario`) via `proxy.ts`.
  - Criação automática de perfil em `public.profiles` por trigger no PostgreSQL (`on_auth_user_created`).
- **Módulo de chamados**
  - Abertura de chamados com código sequencial (`HD-1001`, `HD-1002`, ...), título, descrição, categoria, prioridade, solicitante, responsável e vínculo opcional com equipamento do inventário.
  - Listagem com busca por título ou código e filtros combinados por status (`aberto`, `em_andamento`, `aguardando`, `resolvido`, `fechado`) e prioridade (`baixa`, `media`, `alta`, `critica`).
  - Visualização individual (`/chamados/[id]`) com alteração rápida de status, edição de informações permitidas, histórico de comentários e linha do tempo de alterações (`ticket_events`).
  - Preenchimento automático de `resolved_at` e `closed_at` por trigger no banco ao mudar status.
- **Módulo de inventário**
  - Cadastro e edição de equipamentos com patrimônio único, nome, tipo, marca, modelo, número de série, usuário responsável, setor, status (`ativo`, `em_manutencao`, `estoque`, `inativo`, `descartado`) e observações.
  - Busca por patrimônio, nome, marca, modelo, número de série, responsável ou setor, além de filtros por status e setor.
- **Dashboard operacional**
  - Indicadores calculados a partir dos registros reais do PostgreSQL: total de chamados abertos, fila ativa, distribuição por status, distribuição por prioridade, resumo do inventário e tempo médio de resolução.
  - **Regra do tempo médio de resolução (MTTR):** média aritmética da diferença `resolved_at - created_at` em horas considerando exclusivamente chamados com status `resolvido` ou `fechado` e `resolved_at` preenchido (`lib/metrics.ts`).
- **Banco de dados e segurança**
  - Migrations SQL versionadas em `supabase/migrations/` com chaves estrangeiras, constraints `CHECK`, índices e triggers.
  - Políticas RLS em todas as tabelas (`profiles`, `equipment`, `tickets`, `ticket_comments`, `ticket_events`), bloqueando leitura/escrita anônima e restringindo exclusões ao perfil `admin`.
  - Chave `service_role` não utilizada nem exposta no frontend.

### Evoluções futuras

Funcionalidades planejadas para etapas posteriores (ainda não implementadas no código atual):

- Base de conhecimento com busca semântica e sugestões assistidas por IA.
- Notificações por e-mail ou webhook na atribuição e mudança de status de chamados.
- Anexos de arquivos (capturas de erro e notas fiscais de ativos) via Supabase Storage.
- Regras de SLA por prioridade com alertas de vencimento.
- Painel administrativo de gestão de usuários e perfis.

## Tecnologias utilizadas

- **Framework:** Next.js 16 (App Router + Server Actions + Proxy)
- **Linguagem:** TypeScript 5 (strict mode)
- **Interface:** React 19, Tailwind CSS v4, Lucide React, Fontsource (Inter e JetBrains Mono)
- **Validação:** Zod
- **Banco de dados e Auth:** Supabase (PostgreSQL 17, Auth, RLS)
- **Deploy:** Vercel

## Estrutura do projeto

```text
├── app/
│   ├── (app)/                # rotas autenticadas (dashboard, chamados, inventário)
│   ├── actions/              # Server Actions com validação Zod e auditoria
│   ├── login/ e cadastro/    # fluxo de autenticação Supabase Auth
│   ├── layout.tsx            # layout raiz e tipografia
│   └── page.tsx              # redirecionamento baseado em sessão
├── components/               # UI reutilizável, layout, chamados e inventário
├── lib/
│   ├── data/queries.ts       # consultas autenticadas ao Supabase
│   ├── supabase/             # clientes browser, server e proxy SSR
│   ├── validation/schemas.ts # schemas Zod compartilhados
│   └── metrics.ts            # regras de cálculo do dashboard e MTTR
├── supabase/
│   ├── migrations/           # DDL versionado e políticas RLS
│   └── seed.sql              # dados fictícios para desenvolvimento/demo
├── tests/                    # testes unitários das regras de negócio e validação
└── proxy.ts                  # proteção de rotas e renovação de sessão
```

## Como executar localmente

### Pré-requisitos

- Node.js 20+
- Um projeto no Supabase (PostgreSQL + Auth habilitado)

### 1. Instalar dependências

```bash
git clone https://github.com/nandorochaba/projeto-help-desk.git
cd projeto-help-desk
npm install
```

### 2. Configurar banco de dados

Execute no SQL Editor do seu projeto Supabase (ou via Supabase CLI), nesta ordem:

1. `supabase/migrations/202612150001_initial_schema.sql`
2. `supabase/migrations/202612150002_rls_policies.sql`
3. `supabase/seed.sql` (opcional, para popular equipamentos, chamados e comentários fictícios)

Para criar uma conta de demonstração limitada, cadastre um usuário no Supabase Auth e atualize o perfil em `public.profiles` com `role = 'demo'`.

### 3. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_publica_anon_ou_publishable
NEXT_PUBLIC_DEMO_EMAIL=demo@smartdesk.app
NEXT_PUBLIC_DEMO_PASSWORD=
```

### 4. Executar e testar

```bash
npm run dev        # ambiente local em http://localhost:3000
npm run typecheck  # verificação TypeScript
npm run lint       # ESLint
npm test           # testes unitários (regras de métricas e schemas Zod)
npm run build      # build de produção
```

## Limitações conhecidas

- A exclusão de chamados e equipamentos é bloqueada por RLS para usuários não administradores e não há tela de gestão de papéis no frontend (promoção para `admin` é feita diretamente no banco).
- Os registros criados na conta de demonstração são compartilhados entre visitantes do ambiente demo público.
- A busca textual utiliza `ILIKE` no PostgreSQL, suficiente para o volume atual sem necessidade de motor de busca dedicado.

---

Desenvolvido por Fernando Rocha — [Sanyr Tecnologia](https://sanyr.com.br).
