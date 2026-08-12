# Mercado SaaS

MVP de um SaaS de mercado em arquitetura monolítica:

- Backend: NestJS + TypeScript
- Banco: MySQL
- ORM: TypeORM
- Autenticação: JWT + bcrypt
- Perfis: CLIENT, EMPLOYEE, MANAGER
- PWA: manifest + service worker
- Frontend: HTML/CSS + TypeScript compilado
- IDE: VS Code

## 1. Criar o banco

No MySQL:

```sql
CREATE DATABASE mercado_saas
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

## 2. Configurar

Copie `.env.example` para `.env` e ajuste usuário/senha do MySQL.

## 3. Instalar

```bash
npm install
```

## 4. Rodar

Terminal 1:

```bash
npm run build:frontend
npm run start:dev
```

Acesse:

http://localhost:3000

## Importante

`Synchronize: true` está ligado para facilitar o desenvolvimento inicial. Antes de produção, troque por migrations do TypeORM.

## Perfis

O cadastro público cria somente CLIENT.

Para criar EMPLOYEE ou MANAGER, faça isso pelo banco durante o desenvolvimento ou crie posteriormente um módulo administrativo seguro.

Exemplo:

```sql
UPDATE users
SET role = 'MANAGER'
WHERE email = 'seu-email@exemplo.com';
```

## Próxima evolução recomendada

1. Dashboard do gerente.
2. Tela de funcionários.
3. CRUD completo de produtos/categorias.
4. Controle de estoque e histórico.
5. Gestão de pedidos em tempo real.
6. Cadastro de endereços do cliente.
7. Cálculo de entrega por bairro/CEP.
8. Integração real com PIX.
9. Integração com gateway de cartão.
10. Cupons e promoções.
11. Relatórios de vendas.
12. Auditoria.
13. Testes automatizados.
14. Migrations.
15. Docker para aplicação + MySQL.
16. HTTPS, rate limit, logs e backups para produção.
