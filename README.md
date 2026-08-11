# Mercado SaaS Monolito

Aplicação backend/frontend monolítica em NestJS para gestão de mercados, com PWA offline-first e MySQL multi-tenant.

## Estrutura inicial

- `src/main.ts` - bootstrapping do NestJS.
- `src/app.module.ts` - módulo principal.
- `src/auth` - autenticação JWT.
- `src/users` - usuários e papéis.
- `src/tenants` - multi-tenancy.
- `src/products` - catálogo de produtos.
- `src/pdv` - operações de PDV.
- `public` - assets de PWA e service worker.

## Comandos

```bash
npm install
npm run start:dev
```

## Observação

Esta base contém a estrutura inicial necessária para desenvolver o SaaS de mercado com NestJS, MySQL e PWA.
