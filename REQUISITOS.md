# Financy: requisitos e especificação

Aplicação full stack de finanças pessoais, com gestão de transações e categorias. API em GraphQL e front-end em React.

**Fontes**

- Desafio: https://ftr.rocketseat.com.br/projects/td-360-desafio-pratico-da-fase-3-financy
- Layout: https://www.figma.com/community/file/1580994817007013257

**Origem de cada regra**

| Marca | Significado |
| --- | --- |
| [D] | Exigido no texto do desafio |
| [F] | Extraído do Figma (o desafio exige seguir o layout) |
| [R] | Decisão já tomada pelo Romulo |
| [P] | Proposta para preencher lacuna; pode mudar |

> **Prazo:** a página do desafio marca o envio de 13/07/26 a 13/08/26 como encerrado. Confirmar com a Rocketseat se ainda aceitam a entrega.

---

## 1. Requisitos funcionais [D]

Valem para o back-end **e** para o front-end.

- [ ] **RF01** O usuário pode criar uma conta e fazer login
- [ ] **RF02** O usuário vê e gerencia apenas as transações e categorias criadas por ele
- [ ] **RF03** Criar transação
- [ ] **RF04** Deletar transação
- [ ] **RF05** Editar transação
- [ ] **RF06** Listar todas as transações
- [ ] **RF07** Criar categoria
- [ ] **RF08** Deletar categoria
- [ ] **RF09** Editar categoria
- [ ] **RF10** Listar todas as categorias

Somente front-end:

- [ ] **RF11** Aplicação React com Vite como bundler, consultando a API por GraphQL
- [ ] **RF12** Seguir o layout do Figma o mais fielmente possível

## 2. Stack e ambiente

| | Back-end | Front-end |
| --- | --- | --- |
| Obrigatório [D] | TypeScript, GraphQL, Prisma, SQLite | TypeScript, React, Vite sem framework, GraphQL |
| Escolhido [R] | | TailwindCSS, Shadcn, React Hook Form, Zod |
| Opcional [D] | Postgres no lugar do SQLite | React Query |

Regras do ambiente [D]:

- CORS habilitado na API.
- `.env.example` obrigatório nos dois projetos, com todas as chaves usadas, inclusive as que forem adicionadas depois.
- A aplicação precisa rodar localmente.

`backend/.env.example`

```env
JWT_SECRET=
DATABASE_URL=
```

`frontend/.env.example`

```env
VITE_BACKEND_URL=
```

## 3. Entrega [D]

- [ ] Repositório público no GitHub, com o link enviado na plataforma
- [ ] Pasta `backend/` com a resolução completa da API
- [ ] Pasta `frontend/` com a resolução completa da interface
- [ ] Funcionalidades extras somente em outra branch, preservando o código original do desafio

Extra sugerido, fora da correção: upload de imagem para o avatar do usuário.

---

## 4. Regras de negócio

### Conta e sessão

- Cadastro pede nome completo, e-mail e senha [F].
- A senha tem no mínimo 8 caracteres [F].
- O e-mail não pode ser alterado depois do cadastro; o nome pode [F].
- E-mail único; senha gravada como hash [P].
- "Lembrar-me" marcado mantém a sessão após fechar o navegador; desmarcado, encerra [P].
- "Recuperar senha" existe no layout, mas não tem tela nem requisito. Manter o link visual, sem fluxo [P].

### Isolamento por usuário

- Toda operação, exceto cadastro e login, exige JWT válido e filtra pelo usuário do token [P, para atender o RF02].
- Ao salvar uma transação, a API confere se a categoria pertence ao mesmo usuário [P].

### Transações

- Tipo: despesa ou receita [F].
- Campos: tipo, descrição, data, valor e categoria [F]. Todos obrigatórios [P].
- Valor maior que zero, gravado em centavos (inteiro); o sinal vem do tipo [P].
- 10 itens por página, da data mais recente para a mais antiga [P]. O rodapé do layout diz "1 a 10", embora desenhe 8 linhas.

### Categorias

- Campos: título, descrição, ícone e cor [F]. Só a descrição é marcada como opcional [F].
- **Excluir categoria que tem transações: bloquear e mostrar um toast [R, provisório].** A validação fica na API; o front-end exibe o erro. Texto sugerido [P]: "Esta categoria possui transações e não pode ser excluída."
- **Vínculo com o tipo de transação [R]:** cada categoria é de despesa ou de receita, nunca das duas, gravado na tabela `CategoryTransactionType`. Ao lançar uma transação, só aparecem as categorias do tipo escolhido, e a API recusa as demais. O tipo de uma categoria com transações não pode mudar.
- Listagem em ordem alfabética, como no layout [F].

### Exclusão e edição

- O layout não tem tela de confirmação de exclusão. Adicionar uma confirmação simples [P].
- O layout não tem modal de edição. Reutilizar os modais de criação, preenchidos [P].

### Formatação [F]

- Moeda em pt-BR: `R$ 12.847,32`. Em listas, com sinal e espaço: `+ R$ 4.250,00` e `- R$ 89,50`.
- Data: `dd/MM/aa`, como `30/11/25`.
- Período: `Novembro / 2025`.
- Contagem: `1 item`, `12 itens`, `0 itens`.

---

## 5. API [P]

O desafio não define modelo nem schema. Tudo nesta seção foi deduzido das telas.

### Modelo de dados

| Entidade | Campos |
| --- | --- |
| User | id, name, email (único), password (hash), createdAt, updatedAt |
| Category | id, title, description?, icon, color, userId, createdAt, updatedAt |
| CategoryTransactionType | categoryId (chave: um tipo por categoria), type |
| Transaction | id, description, type (`INCOME` ou `EXPENSE`), amount (centavos), date, categoryId, userId, createdAt, updatedAt |

O conector SQLite do Prisma pode não aceitar `enum`, conforme a versão. Se for o caso, gravar `type` como texto e validar na API.

### Operações

| Operação | Tipo | Atende |
| --- | --- | --- |
| `register`, `login` | Mutation | RF01 |
| `me` | Query | Barra superior e Perfil |
| `updateProfile` | Mutation | Perfil |
| `createTransaction`, `updateTransaction`, `deleteTransaction` | Mutation | RF03 a RF05 |
| `transactions` (busca, tipo, categoria, mês/ano, página) | Query | RF06 |
| `createCategory`, `updateCategory`, `deleteCategory` | Mutation | RF07 a RF09 |
| `categories` (com quantidade de itens e valor somado) | Query | RF10, Dashboard |
| `dashboardSummary` (saldo total, receitas e despesas do mês) | Query | Dashboard |

---

## 6. Telas

São 6 páginas e 2 modais. O layout é desktop, com quadros de 1280 px.

| Tela | Rota |
| --- | --- |
| Login (deslogado) e Dashboard (logado) | `/` [D] |
| Cadastro | `/cadastro` [P] |
| Transações | `/transacoes` [P] |
| Categorias | `/categorias` [P] |
| Perfil | `/perfil` [P] |

### Estrutura comum [F]

- Fundo das páginas gray-100, padding de 48 px.
- Barra superior: fundo branco, 69 px de altura, padding 16/48 px, borda inferior gray-200.
    - Logo de 100×24 px à esquerda.
    - Links Dashboard, Transações e Categorias no centro, com 20 px entre eles. Ativo em brand-base semi bold; demais em gray-600.
    - Avatar circular de 36 px à direita, fundo gray-300, com as iniciais do usuário. Leva ao Perfil [P].
- Cartões e seções: fundo branco, borda gray-200, raio 12 px.

### Login [F]

- Logo de 134×32 px acima do cartão, com 32 px de distância. Cartão com 448 px de largura e padding de 32 px.
- Título "Fazer login", subtítulo "Entre na sua conta para continuar".
- E-mail: ícone `mail`, placeholder "mail@exemplo.com".
- Senha: ícone `lock`, placeholder "Digite sua senha", botão de mostrar/ocultar (`eye` e `eye-closed`).
- Checkbox "Lembrar-me" e link "Recuperar senha" na mesma linha.
- Botão "Entrar" (Solid Md), divisor "ou", texto "Ainda não tem uma conta?" e botão "Criar conta" (Outline Md, ícone `user-round-plus`).

### Cadastro [F]

- Mesma estrutura do Login.
- Título "Criar conta", subtítulo "Comece a controlar suas finanças ainda hoje".
- Nome completo: ícone `user-round`, placeholder "Seu nome completo".
- E-mail e senha como no Login. Ajuda da senha: "A senha deve ter no mínimo 8 caracteres".
- Botão "Cadastrar", divisor "ou", texto "Já tem uma conta?" e botão "Fazer login" (Outline Md, ícone `log-in`).

### Dashboard [F]

Grade de 3 colunas com 24 px de espaço. A lista de transações ocupa 2 colunas e a de categorias, 1.

**Cartões** (118 px de altura, padding 24 px)

| Cartão | Ícone | Cor do ícone |
| --- | --- | --- |
| Saldo total | `wallet` | roxo |
| Receitas do mês | `circle-arrow-up` | verde |
| Despesas do mês | `circle-arrow-down` | vermelho |

**Transações recentes**

- Cabeçalho com link "Ver todas" (`chevron-right`), que leva a Transações.
- 5 linhas de 80 px: ícone da categoria, descrição, data abaixo da descrição, tag, valor com sinal e seta do tipo.
- Rodapé com link "Nova transação" (`plus`), que abre o modal.
- No layout, o salário aparece com a tag "Receita". Mostrar sempre a categoria [P].

**Categorias**

- Cabeçalho com link "Gerenciar" (`chevron-right`), que leva a Categorias.
- 5 linhas com tag, quantidade de itens e valor somado. O critério de escolha não é informado; usar as de maior valor [P].

### Transações [F]

- Título "Transações", subtítulo "Gerencie todas as suas transações financeiras", botão "Nova transação" (Solid Sm, `plus`).
- Filtros em uma linha de 4 colunas, com 16 px de espaço:

| Filtro | Controle | Padrão |
| --- | --- | --- |
| Buscar | Texto com ícone `search`, placeholder "Buscar por descrição" | vazio |
| Tipo | Select | Todos |
| Categoria | Select | Todas |
| Período | Select de mês e ano | "Novembro / 2025" no layout; mês atual [P] |

- Tabela com cabeçalho de 57 px e linhas de 72 px, separadas por borda gray-200:

| Coluna | Largura (px) | Conteúdo |
| --- | --- | --- |
| Descrição | 414 | Ícone da categoria e texto |
| Data | 112 | `dd/MM/aa`, centralizada |
| Categoria | 200 | Tag, centralizada |
| Tipo | 136 | Entrada (verde) ou Saída (vermelho), centralizado |
| Valor | 200 | Com sinal, semi bold, à direita |
| Ações | 120 | Excluir (Danger, `trash`) e editar (Outline, `square-pen`) |

- Rodapé de 72 px: "1 a 10 | 27 resultados" à esquerda; à direita, seta anterior, páginas numeradas e seta próxima. A seta fica desabilitada na primeira página.

### Categorias [F]

- Título "Categorias", subtítulo "Organize suas transações por categorias", botão "Nova categoria" (Solid Sm, `plus`).
- 3 cartões de 106 px, com 24 px de espaço: total de categorias (`tag`), total de transações (`arrow-up-down`, roxo) e categoria mais utilizada (ícone e cor da própria categoria).
- Grade de 4 colunas com 16 px de espaço. Cada cartão tem 284×226 px e padding de 24 px:
    - Topo: ícone da categoria à esquerda; excluir e editar à direita.
    - Meio: título e descrição, com até 2 linhas no layout.
    - Base: tag colorida à esquerda e quantidade de itens à direita.

### Perfil [F]

- Cartão centralizado, 448 px de largura, padding de 32 px.
- Avatar de 64 px com iniciais, nome e e-mail. Divisor abaixo.
- Nome completo editável (`user-round`).
- E-mail desabilitado (`mail`), com a ajuda "O e-mail não pode ser alterado".
- Botões "Salvar alterações" (Solid Md) e "Sair da conta" (Outline Md, `log-out` em vermelho).

### Modais [F]

Comum aos dois: fundo preto a 20%, caixa de 448 px, padding 24 px, raio 12 px, botão de fechar de 32 px (`x`) e botão "Salvar" (Solid Md) na largura toda.

**Nova transação**: "Registre sua despesa ou receita"

| Campo | Controle | Detalhe |
| --- | --- | --- |
| Tipo | Alternador de 2 opções | Despesa (`circle-arrow-down`), selecionada no layout, ou Receita (`circle-arrow-up`) |
| Descrição | Texto | Placeholder "Ex. Almoço no restaurante" |
| Data | Seletor de data | Placeholder "Selecione"; divide a linha com Valor |
| Valor | Moeda | Prefixo "R$", inicial "0,00" |
| Categoria | Select | Placeholder "Selecione" |

O alternador tem borda gray-200, raio 12 px e padding 8 px. A opção Despesa selecionada tem fundo gray-100 e borda red-base. Para Receita selecionada, usar green-base [P].

**Nova categoria**: "Organize suas transações com categorias"

| Campo | Controle | Detalhe |
| --- | --- | --- |
| Título | Texto | Placeholder "Ex. Alimentação" |
| Descrição | Texto | Placeholder "Descrição da categoria"; ajuda "Opcional" |
| Ícone | Escolha única | 16 botões de 42 px, 8 por linha, 8 px de espaço |
| Cor | Escolha única | 7 botões de 50×30 px com amostra de 40×20 px |

Ícone ou cor selecionados: borda brand-base e fundo gray-100.

---

## 7. Style guide [F]

O desafio recomenda começar por aqui.

### Cores

| Token | Hex | Token | Hex |
| --- | --- | --- | --- |
| brand-dark | `#124B2B` | brand-base | `#1F6F43` |
| gray-800 | `#111827` | gray-700 | `#374151` |
| gray-600 | `#4B5563` | gray-500 | `#6B7280` |
| gray-400 | `#9CA3AF` | gray-300 | `#D1D5DB` |
| gray-200 | `#E5E7EB` | gray-100 | `#F8F9FA` |
| black | `#000000` | white | `#FFFFFF` |
| danger | `#EF4444` | success | `#19AD70` |

| Cor de categoria | dark | base | light |
| --- | --- | --- | --- |
| blue | `#1D4ED8` | `#2563EB` | `#DBEAFE` |
| green | `#15803D` | `#16A34A` | `#E0FAE9` |
| orange | `#C2410C` | `#EA580C` | `#FFEDD5` |
| pink | `#BE185D` | `#DB2777` | `#FCE7F3` |
| purple | `#7E22CE` | `#9333EA` | `#F3E8FF` |
| red | `#B91C1C` | `#DC2626` | `#FEE2E2` |
| yellow | `#A16207` | `#CA8A04` | `#F7F3CA` |

Uso: texto da tag em `dark`, ícone em `base`, fundo da tag e do ícone em `light`.

Alguns tons têm o mesmo nome e valor diferente do Tailwind padrão, como gray-100 e green-light. Definir os tokens no tema em vez de usar a paleta padrão.

### Tokens para Tailwind v4 [P]

```css
@theme {
  --font-sans: "Inter", sans-serif;

  --color-brand-dark: #124b2b;
  --color-brand-base: #1f6f43;

  --color-gray-800: #111827;
  --color-gray-700: #374151;
  --color-gray-600: #4b5563;
  --color-gray-500: #6b7280;
  --color-gray-400: #9ca3af;
  --color-gray-300: #d1d5db;
  --color-gray-200: #e5e7eb;
  --color-gray-100: #f8f9fa;

  --color-danger: #ef4444;
  --color-success: #19ad70;

  --color-blue-dark: #1d4ed8;
  --color-blue-base: #2563eb;
  --color-blue-light: #dbeafe;
  --color-green-dark: #15803d;
  --color-green-base: #16a34a;
  --color-green-light: #e0fae9;
  --color-orange-dark: #c2410c;
  --color-orange-base: #ea580c;
  --color-orange-light: #ffedd5;
  --color-pink-dark: #be185d;
  --color-pink-base: #db2777;
  --color-pink-light: #fce7f3;
  --color-purple-dark: #7e22ce;
  --color-purple-base: #9333ea;
  --color-purple-light: #f3e8ff;
  --color-red-dark: #b91c1c;
  --color-red-base: #dc2626;
  --color-red-light: #fee2e2;
  --color-yellow-dark: #a16207;
  --color-yellow-base: #ca8a04;
  --color-yellow-light: #f7f3ca;
}
```

### Tipografia

Fonte: Inter.

| Uso | Peso | Tamanho/linha (px) | Cor |
| --- | --- | --- | --- |
| Números dos cartões | 700 | 28/32 | gray-800 |
| Título de página | 700 | 24/32 | gray-800 |
| Título de login e cadastro | 700 | 20/28 | gray-800 |
| Nome no Perfil | 600 | 20/28 | gray-800 |
| Título de categoria e de modal | 600 | 16/24 | gray-800 |
| Descrição da transação e botão Md | 500 | 16/24 | gray-800 na descrição |
| Subtítulo de página | 400 | 16/24 | gray-600 |
| Texto dos campos | 400 | 16/18 | gray-800; placeholder gray-400 |
| Rótulo de campo, tag, link e botão Sm | 500 | 14/20 | gray-700 no rótulo |
| Valor em listas | 600 | 14/20 | gray-800 |
| Datas, contagens e texto de apoio | 400 | 14/20 | gray-600 |
| Rótulo de cartão e cabeçalho de tabela | 500, maiúsculas | 12/16 | gray-500 |
| Ajuda de campo | 400 | 12/16 | gray-500 |

### Raios e espaçamentos

| Elemento | Raio | Padding (vertical/horizontal) |
| --- | --- | --- |
| Cartão, seção e modal | 12 px | 24 px; 32 px em login, cadastro e perfil |
| Input | 8 px | 14/12 px, 12 px entre ícone e texto |
| Botão Md | 8 px | 12/16 px, 8 px entre ícone e texto |
| Botão Sm | 8 px | 8/12 px, 8 px entre ícone e texto |
| Fundo do ícone de categoria (40 px, ícone de 16 px) | 8 px | |
| Tag | total | 4/12 px |

Entre campos de formulário: 16 px. Entre rótulo, campo e ajuda: 8 px.

### Componentes

**Input** (48 px de altura, borda gray-300, fundo branco)

| Estado | Aparência |
| --- | --- |
| Empty | Ícone e placeholder em gray-400 |
| Active | Rótulo e ícone em brand-base |
| Filled | Ícone e texto em gray-800 |
| Error | Rótulo e ícone em danger |
| Disabled | Campo com 50% de opacidade |
| Select | Seta `chevron-down`, ou `chevron-up` quando aberto; opção escolhida com `check` verde |

**Label Button** (Md com 48 px de altura, Sm com 36 px)

| Estado | Solid | Outline |
| --- | --- | --- |
| Default | Fundo brand-base, texto branco | Fundo branco, borda gray-300, texto gray-700 |
| Hover | Fundo brand-dark | Fundo gray-200 |
| Disabled | 50% de opacidade | 50% de opacidade |

**Icon Button** (32 px, ícone de 16 px, borda gray-300)

- Outline: ícone gray-700. Danger: ícone danger.
- Hover: fundo gray-200. Disabled: 50% de opacidade.

**Pagination Button** (32 px)

- Default: fundo branco, borda gray-300. Hover: fundo gray-200.
- Active: fundo brand-base, texto branco. Disabled: 50% de opacidade.

**Link**: brand-base; sublinhado no hover.

**Tag** (28 px de altura): cinza (gray-200 com texto gray-700) e as 7 cores de categoria.

**Type**: "Entrada" em verde com `circle-arrow-up`; "Saída" em vermelho com `circle-arrow-down`.

**Toast**: não existe no Figma. Usar o do Shadcn com os tokens danger e success [P].

As cores de estado de Label Button, Icon Button, Pagination Button, Input e Tag foram identificadas visualmente e associadas ao token mais próximo. Conferir no Figma se algo parecer diferente.

### Ícones

Os nomes seguem a biblioteca Lucide. Conferir cada um na versão instalada do `lucide-react`.

- **Categorias (16, na ordem do modal):** `briefcase-business`, `car-front`, `heart-pulse`, `piggy-bank`, `shopping-cart`, `ticket`, `tool-case`, `utensils`, `paw-print`, `house`, `gift`, `dumbbell`, `book-open`, `baggage-claim`, `mailbox`, `receipt-text`
- **Interface:** `mail`, `lock`, `user-round`, `user-round-plus`, `log-in`, `log-out`, `eye`, `eye-closed`, `search`, `square-pen`, `trash`, `x`, `plus`, `check`, `wallet`, `tag`, `arrow-up-down`, `circle-arrow-up`, `circle-arrow-down`, `chevron-left`, `chevron-right`, `chevron-up`, `chevron-down`

Logo: exportar do Figma as versões completa (`Logo`) e símbolo (`Logo_Icon`) em SVG.

### Categorias de exemplo do layout

Servem para o seed de desenvolvimento. O desafio não pede categorias padrão.

| Título | Descrição | Ícone | Cor |
| --- | --- | --- | --- |
| Alimentação | Restaurantes, delivery e refeições | `utensils` | blue |
| Entretenimento | Cinema, jogos e lazer | `ticket` | pink |
| Investimento | Aplicações e retornos financeiros | `piggy-bank` | green |
| Mercado | Compras de supermercado e mantimentos | `shopping-cart` | orange |
| Salário | Renda mensal e bonificações | `briefcase-business` | green |
| Saúde | Medicamentos, consultas e exames | `heart-pulse` | red |
| Transporte | Gasolina, transporte público e viagens | `car-front` | purple |
| Utilidades | Energia, água, internet e telefone | `tool-case` | yellow |

---

## 8. Ordem sugerida de desenvolvimento [P]

1. Back-end: projeto, Prisma com SQLite, modelos e migração.
2. Back-end: cadastro, login, JWT e contexto autenticado.
3. Back-end: categorias, transações com filtros e paginação, resumo do dashboard.
4. Front-end: Vite, Tailwind, tokens, fonte e componentes do style guide.
5. Front-end: login, cadastro e proteção de rotas.
6. Front-end: categorias, transações, dashboard e perfil.
7. Revisão contra o checklist da seção 1 e contra o Figma; README e entrega.
