# Mercado SaaS

Este projeto é uma loja online simples com frontend em HTML/CSS/JS e backend em Node.js + MySQL.

## Estrutura do projeto

- `index.html` - interface do usuário com navegação, carrinho, modal e painel de pedidos.
- `style.css` - regras visuais e responsivas para desktop e celular.
- `script.js` - lógica de produtos, carrinho, login, pedidos e integração com API.
- `server.js` - servidor Express que expõe endpoints para produtos, pedidos e painel administrativo.
- `package.json` - dependências e script de inicialização.
- `.env.example` - configuração do banco de dados MySQL.
- `db.sql` - script para criar o banco, tabelas e carregar produtos iniciais.

## Requisitos Funcionais (RF)

- RF1: O usuário deve ver a lista de produtos.
- RF2: O usuário pode filtrar por categoria e buscar por nome.
- RF3: O usuário pode adicionar/remover produtos do carrinho e alterar quantidades.
- RF4: O usuário autenticado pode finalizar pedido fornecendo endereço e pagamento.
- RF5: Ao confirmar pedido, o sistema deve persistir o pedido no MySQL e reduzir o estoque.
- RF6: Usuário com e-mail `gerente@mercado.com` tem acesso ao painel administrativo.
- RF7: O gerente pode visualizar resumo (nº produtos, pedidos, clientes, faturamento) e pedidos recentes.

## Requisitos Não Funcionais (RNF)

- RNF1 (Disponibilidade): O servidor deve responder às APIs básicas com latência aceitável (<500ms para consultas simples em ambiente local).
- RNF2 (Performance): Listagem de produtos e busca devem ser pagináveis quando o catálogo crescer.
- RNF3 (Segurança): Não armazenar senhas em plain text; o demo atual NÃO é produção — implementar autenticação real antes de publicar.
- RNF4 (Escalabilidade): Separar frontend estático e backend; utilizar pool de conexões para MySQL (já configurado em `server.js`).
- RNF5 (Responsividade): A interface deve ser usável em dispositivos móveis e desktops (CSS responsivo já aplicado).
- RNF6 (Acessibilidade): Modais e menus possuem atributos ARIA básicos; adicionar testes de teclado/Leitores de tela.
- RNF7 (Manutenibilidade): Código front-end organizado em funções; considerar modularização futura.

## Critérios de Aceitação

- CA1: Ao finalizar pedido, o registro aparece em `GET /api/orders?email=...` e o estoque foi reduzido.
- CA2: Interface funciona corretamente em tela mobile (ex.: produtos em 1 coluna) e desktop (4 colunas).
- CA3: Endpoints retornam códigos HTTP apropriados (200/201/400/500) e mensagens de erro claras.

## Arquitetura (resumo)

- Frontend: estático (`index.html`, `style.css`, `script.js`) consumindo API REST.
- Backend: Node.js + Express (`server.js`) com MySQL (`mysql2/promise`) como persistência.
- Banco: MySQL com tabelas `products`, `orders`, `order_items` (ver `db.sql`).

## API (especificação resumida)

- GET `/api/products`
	- Query: nenhuma
	- Retorno: 200 JSON lista de produtos [{id,name,category,price,stock,icon}, ...]

- GET `/api/orders?email={email}`
	- Query: `email` (obrigatório)
	- Retorno: 200 JSON lista de pedidos do cliente com `items` embutidos
	- Erros: 400 se `email` ausente

- POST `/api/orders`
	- Body JSON exemplo:

```json
{
	"customer": "Fulano",
	"customerEmail": "fulano@exemplo.com",
	"items": [{"id":1,"name":"Arroz 5kg","quantity":2,"price":24.9}],
	"subtotal":49.8,
	"delivery":8.9,
	"total":58.7,
	"address":"Rua X, 123",
	"neighborhood":"Centro",
	"city":"Cidade",
	"payment":"PIX",
	"notes":"Deixe na portaria",
	"status":"Pedido recebido",
	"date":"2026-08-12 12:00:00"
}
```

	- Retorno: 200/201 JSON do pedido salvo (com `id` gerado).
	- Efeitos colaterais: decrementa `products.stock` conforme `items`.

- GET `/api/admin/overview`
	- Retorno: 200 JSON com `{productCount, orderCount, customerCount, revenue, recentOrders}`

## Autenticação

- POST `/api/auth/register`
	- Body: `{ name, email, password, address? }`
	- Retorno: 200 JSON `{ user, token }` onde `token` é JWT a ser usado no header `Authorization: Bearer <token>`.

- POST `/api/auth/login`
	- Body: `{ email, password }`
	- Retorno: 200 JSON `{ user, token }`.

Observação: endpoints sensíveis (`/api/orders` e `/api/admin/overview`) requerem token JWT. Usuários só podem acessar seus próprios pedidos; apenas `role = manager` pode acessar o painel administrativo.

### Criar gerente (opcional)

1. Registre uma conta normalmente via `/api/auth/register` com o e-mail `gerente@mercado.com`.
2. No MySQL, atualize o papel do usuário:

```sql
UPDATE users SET role = 'manager' WHERE email = 'gerente@mercado.com';
```

Isso habilita o acesso ao painel do gerente.

### Script de criação/atualização do gerente (recomendado)

Há um script Node que cria ou atualiza um usuário com papel `manager` e senha hasheada: `seed_manager.js`.

Como usar:

1. Defina variáveis de ambiente opcionais (ou edite `.env`):

```bash
MANAGER_EMAIL=gerente@mercado.com
MANAGER_PASSWORD=123456
MANAGER_NAME=Gerente
```

2. Execute (após instalar dependências e configurar `.env`):

```bash
npm run seed-manager
```

O script usa as credenciais do `.env` para conectar ao banco e inserirá/atualizará o usuário gerente.

## Banco de Dados (resumo)

- `products` (id, name, category, price, stock, icon)
- `orders` (id, customer_name, customer_email, subtotal, delivery, total, address, neighborhood, city, payment, notes, status, date)
- `order_items` (id, order_id, product_id, name, quantity, price)

Crie o banco com `db.sql` (contém criação e inserts iniciais).

## Variáveis de ambiente

- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, `PORT`
- Copie `.env.example` → `.env` e ajuste.

Adicione também uma chave secreta para JWT:

- `JWT_SECRET`: valor aleatório e forte usado para assinar tokens JWT. Não compartilhe este valor.

Você pode gerar um valor seguro com `openssl rand -hex 32` ou outro gerador de entropia.

## Como rodar localmente

1. Instale dependências:

```bash
npm install
```

2. Configure o banco (MySQL) e execute:

```bash
mysql -u <usuario> -p < db.sql
```

3. Copie `.env.example` para `.env` e ajuste credenciais.

4. Inicie o servidor:

```bash
npm start
```

5. Acesse `http://localhost:3000` no navegador.

## Testes básicos e verificação

- Verificar produtos:

```bash
curl http://localhost:3000/api/products
```

- Criar pedido (exemplo rápido):

```bash
curl -X POST http://localhost:3000/api/orders \
	-H 'Content-Type: application/json' \
	-d '{"customer":"Teste","customerEmail":"teste@t.com","items":[{"id":1,"name":"Arroz 5kg","quantity":1,"price":24.9}],"subtotal":24.9,"delivery":8.9,"total":33.8,"address":"Rua","neighborhood":"Bairro","city":"Cidade","payment":"PIX","notes":"","status":"Pedido recebido","date":"2026-08-12 12:00:00"}'
```

## Credenciais demo (offline/local)

O frontend tem contas demo que são semeadas no `localStorage` para testes rápidos (sem backend):

- Cliente: `cliente@mercado.com` / `cliente123` (role: `customer`)
- Funcionário: `funcionario@mercado.com` / `funcionario123` (role: `employee`)
- Gerente: `gerente@mercado.com` / `gerente123` (role: `manager`)

Abra o modal de login e use os botões "Entrar como ..." para entrar rapidamente.

## Melhoria sugeridas / próximos passos

- Implementar autenticação real (JWT + senhas hasheadas).
- Paginação e cache para lista de produtos.
- Validação mais robusta no backend (ex.: `Joi` ou `express-validator`).
 - Validação de entrada implementada com `express-validator` nas rotas de `register`, `login` e `orders`.
- Testes automatizados (unit + integration) e pipeline CI.

## Onde procurar cada coisa

- Frontend: `index.html`, `style.css`, `script.js`
- Backend: `server.js`
- DB: `db.sql`
- Configuração: `.env.example`

Se quiser, aplico agora validação de entrada no backend e adiciono um endpoint de documentação OpenAPI/Swagger.
## Como usar

1. Instale as dependências:

```bash
npm install
```

2. Copie `.env.example` para `.env` e ajuste os dados do MySQL:

```bash
cp .env.example .env
```

3. Crie o banco de dados no MySQL:

```bash
mysql -u <usuario> -p < db.sql
```

4. Inicie o servidor:

```bash
npm start
```

5. Abra no navegador:

```text
http://localhost:3000
```

## Endpoints

- `GET /api/products` - retorna todos os produtos.
- `GET /api/orders?email=...` - retorna pedidos do cliente pelo e-mail.
- `POST /api/orders` - cria um novo pedido e diminui o estoque.
- `GET /api/admin/overview` - retorna dados de dashboard para o gerente.

## Comportamento móvel

A interface foi atualizada para ser compatível com celular e computador:

- menu móvel com botão hambúrguer
- grade de produtos adaptável
- layout de seção e formulário empilhado em telas pequenas
- carrinho e modal otimizado para telas menores

## Notas importantes

- O cadastro/login não usa autenticação real: o usuário é salvo no `localStorage`.
- O backend usa MySQL e grava pedidos em tabelas normalizadas.
- Para fins de demonstração, o gerente é identificado pelo e-mail `gerente@mercado.com`.
