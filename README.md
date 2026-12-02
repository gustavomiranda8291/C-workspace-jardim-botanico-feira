# Feira Jardim Botânico — Market Hub

Aplicação web da **Feira Jardim Botânico**, disponível em [feirajardimbotanico.store](https://www.feirajardimbotanico.store/).

## Sobre o Projeto

O **Feira Jardim Botânico Market Hub** reúne a vitrine pública da feira, áreas dedicadas aos expositores/feirantes, autenticação e gestão administrativa, além de suporte a SEO (`sitemap.xml`) e banco de dados.

### Principais Funcionalidades e Áreas
- **Página Inicial (`/`):** Apresentação da feira, hero e carrossel de fotos (`PhotoCarousel.tsx`).
- **Área de Feirantes (`/feirantes` e `/feirantes/manual`):** Informações para feirantes e manual estruturado (`manual-feirante.ts` e `manual-feirante-data.json`).
- **Autenticação e Administração (`/auth` e `/_authenticated/admin`):** Acesso de usuários e painel administrativo protegido por rota autenticada.
- **Gestão de Fotos da Feira:** Componentes e utilitários dedicados (`PhotosEditor.tsx`, `feira-fotos.ts` e migração `0001_feira_carrossel_fotos.sql`).
- **SEO:** Geração dinâmica de `sitemap.xml` (`src/routes/sitemap[.]xml.ts` e `src/lib/sitemap.ts`).

## Tecnologias e Stack

- **Frontend & Build:** Vite (`vite.config.ts`), TypeScript (`tsconfig.json`), `src/styles.css` e componentes em `src/components/ui/` e `src/components/feira/`
- **Roteamento & Servidor:** `src/router.tsx`, `src/routeTree.gen.ts`, `src/server.ts` e `src/start.ts`
- **Backend / Auth / Banco de Dados:** Supabase (`src/integrations/supabase/` e `supabase/config.toml`) e Drizzle ORM (`drizzle.config.ts`, `drizzle/schema.ts` e `drizzle/migrations/`)
- **Runtime / Gerenciamento de Pacotes:** Bun (`bun.lock`, `bunfig.toml`) / Node / npm
- **Testes & Qualidade de Código:** Vitest (`vitest.config.ts` e `src/test/`), ESLint (`eslint.config.js`) e Prettier (`.prettierrc`)

## Estrutura do Projeto

- `src/routes/` — Rotas da aplicação (`index.tsx`, `feirantes.tsx`, `feirantes_.manual.tsx`, `auth.tsx`, `_authenticated/admin.tsx`, `sitemap[.]xml.ts`)
- `src/components/feira/` — Componentes específicos da feira (`SiteHeader.tsx`, `SiteFooter.tsx`, `PhotoCarousel.tsx`, `PhotosEditor.tsx`)
- `src/components/ui/` — Componentes reutilizáveis de interface
- `src/lib/` — Regras de negócio, dados do manual do feirante, fotos, sitemap e tratamento de erros
- `src/integrations/supabase/` — Cliente Supabase, middlewares de autenticação e tipos
- `drizzle/` — Configuração, schema e migrações SQL do banco de dados
- `src/test/` — Suíte de testes automatizados com Vitest
- `public/` — Arquivos estáticos (`favicon.png`, `robots.txt`)

## Como Executar Localmente

1. **Instale as dependências:**
   ```bash
   bun install
