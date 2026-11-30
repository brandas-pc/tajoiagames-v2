# TaJoia Games 🎮 (v2.0 - Fork Melhorado)

O **TaJoia Games** é uma loja virtual de jogos digitais desenvolvida com **Node.js, Express, EJS, Bootstrap 5 e MySQL** (com motor de persistência embarcado em JSON quando o MySQL local não está ativo).

---

## ✨ O que foi implementado e aprimorado na v2.0

1. **Banco de Dados & Scripts SQL Completos**
   - [database/schema.sql](database/schema.sql): Criação de todas as tabelas (`Usuarios`, `Enderecos`, `Jogos`, `Reviews`, `itens_carrinho`, `Pedidos`, `itens_pedido`) e *Stored Procedures* (`procedure_usuarios_registrados`, `procedure_pedidos_geral`, `procedure_pedidos_cliente`).
   - [database/seed.sql](database/seed.sql) & [database/seedData.js](database/seedData.js): Catálogo completo com os **15 jogos originais**, usuários, pedidos e avaliações iniciais.
   - **Modo Híbrido Automático** em [database/database.js](database/database.js): Conecta automaticamente ao MySQL se estiver ativo ou utiliza o banco embarcado persistente (`database/local_store.json`) sem precisar configurar nada para testar.

2. **Segurança e Autenticação Completa**
   - Hash de senhas com `SHA-256` (`hashPassword`).
   - Rota de **Cadastro de Usuários** (`POST /cadastrar`) funcional nos formulários de Login e da Home.
   - Rota de **Logout** (`GET /logout`) e indicadores de sessão ativa no cabeçalho.
   - Middlewares `requireAuth` e `requireAdmin` protegendo todas as rotas administrativas e do cliente.
   - Correção de vulnerabilidade de *SQL Injection* na chamada da procedure de pedidos do cliente.

3. **Carrinho de Compras, Wishlist e Checkout Dinâmicos**
   - Carrinho lateral (`offcanvasCart`) 100% dinâmico em todas as páginas (funciona tanto para visitantes quanto para clientes logados, migrando os itens automaticamente ao fazer login).
   - Remoção de itens do carrinho (`POST /carrinho/remover`) e **Checkout com geração de chaves de ativação digitais** (`POST /carrinho/finalizar`).
   - Botão de Favoritos (*Wishlist*) persistente na sessão com notificações *Toastr*.

4. **Catálogo, Busca, Filtros por Plataforma e Avaliações**
   - Busca por nome, categoria, plataforma ou desenvolvedora (`GET /?q=...`).
   - Filtros por categoria e faixa de preço no menu superior (`GET /?categoria=...` e `GET /?ate=...`).
   - Filtro dinâmico do *Isotope* na Home por plataforma (`PC`, `X-BOX`, `PLAYSTATION`, `NINTENDO`).
   - Página de produto com listagem de **todas** as avaliações do jogo, cálculo de média real de estrelas e seletor de nota (1 a 5 estrelas).

5. **Painéis de Cliente e Administrador Modernizados (Dark Gamer UI)**
   - **Painel do Cliente** ([views/painel-cliente.ejs](views/painel-cliente.ejs)): Exibe os pedidos realizados automaticamente com as chaves digitais (`TJGM-XXXX-XXXX-XXXX`) prontas para ativação.
   - **Painel do Administrador** ([views/painel-adm.ejs](views/painel-adm.ejs)): Visão geral do catálogo com botões de edição rápida (que carregam os dados do jogo automaticamente no formulário), cadastro com upload único de imagem, exclusão com confirmação, listagem de clientes e relatório de receita de pedidos.

---

## 🚀 Como Executar

```bash
# 1. Instalar dependências (caso necessário)
npm install

# 2. Iniciar o servidor na porta 9999
npm start
# ou em modo desenvolvimento:
npm run dev
```

Acesse no navegador: **`http://localhost:9999`**

### 🔑 Contas de Acesso Rápido (Seed)
- **Administrador**: `admin@tajoiagames.com` | Senha: `admin123` (ou acesse `/admin`)
- **Cliente**: `gabriel@tajoiagames.com` | Senha: `123456` (ou acesse `/login`)
