# Guia de Desenvolvimento do SaaS de Mercado

Este documento descreve um plano de desenvolvimento em etapas para o projeto de SaaS de gestão e vendas para mercados.
Ele foi criado para ser usado como guia quando você voltar ao projeto.

## 1. Visão Geral do Projeto

- Arquitetura: Monolito NestJS + TypeScript
- Banco de Dados: MySQL
- Frontend: PWA Offline-First com SSR (NestJS MVC)
- Modelo de Negócio: SaaS Multi-tenant
- Objetivo inicial: entregar MVP com cadastro de tenant, produtos, PDV offline, clientes, compras básicas e relatórios essenciais.

## 2. Etapas de Desenvolvimento

### Etapa 1: Base do Projeto e Infraestrutura
1. Validar ambiente Node.js e VSCode.
2. Criar estrutura de projeto com NestJS, TypeScript e configuração TypeORM para MySQL.
3. Implementar bootstrap do app (`src/main.ts`, `src/app.module.ts`, `src/app.controller.ts`, `src/app.service.ts`).
4. Configurar `ormconfig.ts` e `nest-cli.json`.
5. Adicionar scripts `npm install`, `npm run start:dev`, `npm run build`.
6. Criar `README.md` com visão geral do projeto.

### Etapa 2: Multi-tenancy e Autenticação
1. Definir middleware de tenant para extrair `tenantId` de `x-tenant-id` ou variável de ambiente.
2. Criar base de entidade `TenantBaseEntity` com `tenant_id` e `id`.
3. Implementar módulo de tenants com entidade, serviço e controlador.
4. Implementar módulo de usuários com entidade, serviço, controlador e CRUD básico.
5. Adicionar autenticação JWT: `AuthModule`, `AuthService`, `JwtStrategy`, `AuthController`.
6. Implementar RBAC básico com decorators `Roles` e `RolesGuard`.
7. Garantir que todo CRUD de tenant e usuário usa `tenant_id`.

### Etapa 3: Catálogo de Produtos e Estoque Básico
1. Criar entidade `Product` com campos: nome, descrição, barcode, SKU, preço de custo, preço de venda, margem, preço promocional, estoque e local de armazenamento.
2. Adicionar módulo de produtos com serviço e controlador.
3. Implementar validação de código de barras EAN-13/DUN-14 no cadastro.
4. Criar endpoints para cadastro de produto e listagem por tenant.
5. Definir fluxo mínimo de ajuste de estoque e transferência de local.

### Etapa 4: PDV Offline-First e Operação de Caixa
1. Criar módulo PDV com serviço e controlador.
2. Implementar endpoints para abrir caixa, registrar sangria/reforço, criar venda e sincronizar venda.
3. Preparar lógica de vendas offline pendentes e status de sincronização.
4. Adicionar validação de perfis do operador de caixa via RBAC.
5. Criar esboço do PWA: `public/manifest.json`, `public/sw.js` e assets básicos.
6. Garantir suporte a leitura de código de barras via câmera/leitor no frontend futuro.

### Etapa 5: Gestão de Clientes e Fidelidade
1. Criar entidade de cliente com CPF, nome, telefone e segmentação.
2. Implementar cadastro de clientes e vinculação de CPF no PDV.
3. Criar regras básicas de fidelidade: pontos, cashback e preço especial.
4. Implementar fiado/caderneta com limite de crédito, saldo devedor e extrato.

### Etapa 6: Compras e Fornecedores
1. Criar entidade de fornecedor e cadastro básico.
2. Implementar importação básica de XML de NF-e.
3. Criar fluxo de entrada de mercadorias, atualização de estoque e preço de custo.
4. Implementar sugestão de pedido de compra por estoque mínimo e curva ABC.
5. Registrar histórico de compras e preços por fornecedor.

### Etapa 7: Financeiro e Relatórios
1. Criar entidades e endpoints para fluxo de caixa diário e mensal.
2. Implementar contas a pagar e contas a receber.
3. Criar relatórios básicos: vendas por hora, produtos mais vendidos, lucratividade e movimentação de caixa.
4. Adicionar exportação simples de relatórios em CSV/PDF.

### Etapa 8: PWA Offline Avançado e Operação de Sincronização
1. Completar service worker com cache de assets e dados essenciais.
2. Implementar IndexedDB no frontend para vendas offline, clientes e produtos.
3. Criar mecanismo de sincronização automática ao reconectar.
4. Adicionar políticas de retenção de dados offline e limites de transações.

### Etapa 9: Ajustes SaaS e Operação Comercial
1. Implementar planos de assinatura com limites de uso (produtos, caixas, usuários, clientes).
2. Adicionar controle de ciclo de cobrança, renovação e bloqueio por inadimplência.
3. Criar painel de uso do tenant e status de assinatura.
4. Adicionar auditoria de eventos críticos por tenant.

## 3. Priorização do MVP

1. Módulos de multi-tenancy, autenticação e RBAC.
2. Cadastro de produtos e estoque básico.
3. Operação de PDV com vendas e caixa.
4. PWA inicial com service worker.
5. Cadastro de clientes e fiado.
6. Compras básicas e importação de notas fiscais.
7. Relatórios essenciais.

## 4. Como usar este guia ao retornar

- Comece pela etapa mais avançada já concluída no projeto.
- Verifique se os módulos existentes estão consistentes com a estrutura do plano.
- Continue a partir da próxima etapa incompleta, seguindo a ordem acima.
- Atualize este guia quando novas decisões ou ajustes arquiteturais forem feitos.

## 5. Sugestões de próxima ação imediata

- Instalar dependências: `npm install`
- Rodar aplicação em desenvolvimento: `npm run start:dev`
- Criar um card ou issue para cada etapa acima no seu gestor de tarefas.
- Quando voltar, revise `src/app.module.ts` e `src/ormconfig.ts` antes de continuar.
