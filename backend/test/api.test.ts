import { expect, test } from "vitest";
import { yoga } from "../src/app";
import { prisma } from "../src/lib/prisma";

async function gql(query: string, variables: object = {}, token?: string) {
  const response = await yoga.fetch("http://test/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify({ query, variables }),
  });
  const body = (await response.json()) as { data?: any; errors?: any[] };
  return { data: body.data, code: body.errors?.[0]?.extensions?.code, message: body.errors?.[0]?.message };
}

const REGISTER = `mutation($input: RegisterInput!) { register(input: $input) { token user { id email } } }`;
const LOGIN = `mutation($input: LoginInput!) { login(input: $input) { token } }`;
const NEW_CATEGORY = `mutation($input: CategoryInput!) { createCategory(input: $input) { id } }`;
const EDIT_CATEGORY = `mutation($id: ID!, $input: CategoryInput!) { updateCategory(id: $id, input: $input) { title description } }`;
const DEL_CATEGORY = `mutation($id: ID!) { deleteCategory(id: $id) }`;
const NEW_TX = `mutation($input: TransactionInput!) { createTransaction(input: $input) { id date } }`;
const EDIT_TX = `mutation($id: ID!, $input: TransactionInput!) { updateTransaction(id: $id, input: $input) { description amount } }`;
const DEL_TX = `mutation($id: ID!) { deleteTransaction(id: $id) }`;
const LIST_TX = `query($filters: TransactionFilters, $page: Int! = 1) {
  transactions(filters: $filters, page: $page) { total totalPages items { id description date } } }`;

let n = 0;
async function newUser() {
  const input = { name: "Teste", email: `user${++n}@teste.com`, password: "senha-segura" };
  const { data } = await gql(REGISTER, { input });
  return { ...input, token: data.register.token as string, id: data.register.user.id as string };
}
const category = { title: "Alimentação", icon: "utensils", color: "blue", type: "EXPENSE" };
async function newCategory(token: string, type = "EXPENSE") {
  return (await gql(NEW_CATEGORY, { input: { ...category, type } }, token)).data.createCategory.id as string;
}
const tx = (categoryId: string, extra: object = {}) => ({
  description: "Almoço", type: "EXPENSE", amount: 4590, date: "2026-11-30", categoryId, ...extra,
});

test("cadastro, login e senha gravada como hash", async () => {
  const user = await newUser();
  expect((await gql(LOGIN, { input: { email: user.email.toUpperCase(), password: user.password } })).data.login.token).toBeTruthy();
  expect((await gql(LOGIN, { input: { email: user.email, password: "errada" } })).code).toBe("INVALID_CREDENTIALS");
  expect((await gql(LOGIN, { input: { email: "nao@existe.com", password: "errada" } })).code).toBe("INVALID_CREDENTIALS");
  const { name, email, password } = user;
  expect((await gql(REGISTER, { input: { name, email, password } })).code).toBe("EMAIL_IN_USE");
  expect((await gql(REGISTER, { input: { name, email: "a@b.com", password: "1234567" } })).message).toMatch("8 caracteres");
  const saved = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  expect(saved.password).toMatch(/^\$2/);
});

test("operações protegidas recusam token ausente ou adulterado", async () => {
  const { token } = await newUser();
  for (const t of [undefined, "lixo", `${token.slice(0, -4)}AAAA`]) {
    expect((await gql("{ me { id } }", {}, t)).code).toBe("UNAUTHENTICATED");
    expect((await gql("{ categories { id } }", {}, t)).code).toBe("UNAUTHENTICATED");
    expect((await gql(LIST_TX, {}, t)).code).toBe("UNAUTHENTICATED");
  }
});

test("perfil altera o nome", async () => {
  const { token } = await newUser();
  await gql(`mutation { updateProfile(name: "Novo Nome") { id } }`, {}, token);
  expect((await gql("{ me { name } }", {}, token)).data.me.name).toBe("Novo Nome");
});

test("CRUD de categoria e validações", async () => {
  const { token } = await newUser();
  const id = await newCategory(token);
  const input = { ...category, title: "Mercado", description: "Compras" };
  expect((await gql(EDIT_CATEGORY, { id, input }, token)).data.updateCategory).toEqual({ title: "Mercado", description: "Compras" });
  expect((await gql(NEW_CATEGORY, { input: { ...category, icon: "x" } }, token)).code).toBe("BAD_USER_INPUT");
  expect((await gql(NEW_CATEGORY, { input: { ...category, color: "x" } }, token)).code).toBe("BAD_USER_INPUT");
  expect((await gql(DEL_CATEGORY, { id }, token)).data.deleteCategory).toBe(true);
  expect((await gql("{ categories { id } }", {}, token)).data.categories).toEqual([]);
});

test("CRUD de transação; categoria em uso não pode ser excluída", async () => {
  const { token } = await newUser();
  const categoryId = await newCategory(token);
  const created = (await gql(NEW_TX, { input: tx(categoryId) }, token)).data.createTransaction;
  expect(created.date).toBe("2026-11-30");
  const input = tx(categoryId, { description: "Jantar", amount: 100 });
  expect((await gql(EDIT_TX, { id: created.id, input }, token)).data.updateTransaction).toEqual({ description: "Jantar", amount: 100 });
  expect((await gql(NEW_TX, { input: tx(categoryId, { amount: 0 }) }, token)).code).toBe("BAD_USER_INPUT");
  expect((await gql(NEW_TX, { input: tx(categoryId, { date: "2026-02-30" }) }, token)).code).toBe("BAD_USER_INPUT");
  expect((await gql(DEL_CATEGORY, { id: categoryId }, token)).code).toBe("CATEGORY_HAS_TRANSACTIONS");
  expect((await gql(DEL_TX, { id: created.id }, token)).data.deleteTransaction).toBe(true);
  expect((await gql(DEL_CATEGORY, { id: categoryId }, token)).data.deleteCategory).toBe(true);
});

test("um usuário não vê nem altera dados de outro", async () => {
  const [ana, bia] = [await newUser(), await newUser()];
  const anaCategory = await newCategory(ana.token);
  const biaCategory = await newCategory(bia.token);
  const { id } = (await gql(NEW_TX, { input: tx(anaCategory) }, ana.token)).data.createTransaction;

  expect((await gql(LIST_TX, {}, bia.token)).data.transactions.total).toBe(0);
  expect((await gql("{ categories { id } }", {}, bia.token)).data.categories).toEqual([{ id: biaCategory }]);
  expect((await gql(EDIT_TX, { id, input: tx(biaCategory) }, bia.token)).code).toBe("NOT_FOUND");
  expect((await gql(DEL_TX, { id }, bia.token)).code).toBe("NOT_FOUND");
  expect((await gql(EDIT_CATEGORY, { id: anaCategory, input: category }, bia.token)).code).toBe("NOT_FOUND");
  expect((await gql(DEL_CATEGORY, { id: anaCategory }, bia.token)).code).toBe("NOT_FOUND");
  expect((await gql(NEW_TX, { input: tx(anaCategory) }, bia.token)).code).toBe("NOT_FOUND");
  expect((await gql(LIST_TX, {}, ana.token)).data.transactions.total).toBe(1);
});

test("filtros, ordenação, paginação e totais", async () => {
  const { token } = await newUser();
  const categoryId = await newCategory(token);
  const other = await newCategory(token, "INCOME");
  for (let day = 1; day <= 11; day++) {
    await gql(NEW_TX, { input: tx(categoryId, { amount: 100, date: `2026-11-${String(day).padStart(2, "0")}` }) }, token);
  }
  await gql(NEW_TX, { input: tx(other, { description: "Salário", type: "INCOME", amount: 1_000_000_000, date: "2026-12-01" }) }, token);
  await gql(NEW_TX, { input: tx(other, { description: "Bônus", type: "INCOME", amount: 1_000_000_000, date: "2026-10-31" }) }, token);
  await gql(NEW_TX, { input: tx(other, { description: "Venda", type: "INCOME", amount: 1_000_000_000, date: "2026-12-31" }) }, token);

  const list = async (filters: object, page = 1) => (await gql(LIST_TX, { filters, page }, token)).data.transactions;
  const first = await list({});
  expect(first).toMatchObject({ total: 14, totalPages: 2 });
  expect(first.items).toHaveLength(10);
  expect(first.items[0].date).toBe("2026-12-31");
  expect((await list({}, 2)).items).toHaveLength(4);
  expect((await list({ period: { month: 11, year: 2026 } })).total).toBe(11);
  expect((await list({ period: { month: 12, year: 2026 } })).total).toBe(2);
  expect((await list({ type: "INCOME" })).total).toBe(3);
  expect((await list({ categoryId: other })).total).toBe(3);
  expect((await list({ search: "sal" })).items[0].description).toBe("Salário");

  const periods = await gql("{ transactionPeriods { month year } }", {}, token);
  expect(periods.data.transactionPeriods).toEqual([
    { month: 12, year: 2026 }, { month: 11, year: 2026 }, { month: 10, year: 2026 },
  ]);

  // 3 bilhões de centavos: passa do Int de 32 bits.
  const { data } = await gql(`{ dashboardSummary(period: { month: 11, year: 2026 }) { balance monthIncome monthExpense }
    categories { id transactionCount totalAmount } }`, {}, token);
  expect(data.dashboardSummary).toEqual({ balance: 2_999_998_900, monthIncome: 0, monthExpense: 1100 });
  expect(data.categories).toContainEqual({ id: other, transactionCount: 3, totalAmount: 3_000_000_000 });
});

test("categorias saem em ordem alfabética, com acentos", async () => {
  const { token } = await newUser();
  for (const title of ["Zoo", "Água", "banco"]) await gql(NEW_CATEGORY, { input: { ...category, title } }, token);
  const { data } = await gql("{ categories { title } }", {}, token);
  expect(data.categories.map((c: { title: string }) => c.title)).toEqual(["Água", "banco", "Zoo"]);
});

test("cada categoria tem um único tipo e só é aceita nele", async () => {
  const { token } = await newUser();
  const salary = await newCategory(token, "INCOME");
  const market = await newCategory(token);
  const { data } = await gql("{ categories { id type } }", {}, token);
  expect(data.categories).toContainEqual({ id: salary, type: "INCOME" });
  expect(data.categories).toContainEqual({ id: market, type: "EXPENSE" });
  // O próprio banco recusa um segundo tipo para a mesma categoria.
  await expect(
    prisma.categoryTransactionType.create({ data: { categoryId: market, type: "INCOME" } }),
  ).rejects.toThrow();

  expect((await gql(NEW_TX, { input: tx(salary) }, token)).code).toBe("CATEGORY_TYPE_MISMATCH");
  const { id } = (await gql(NEW_TX, { input: tx(market) }, token)).data.createTransaction;
  expect((await gql(EDIT_TX, { id, input: tx(salary) }, token)).code).toBe("CATEGORY_TYPE_MISMATCH");
  expect((await gql(EDIT_TX, { id, input: tx(market, { type: "INCOME" }) }, token)).code).toBe("CATEGORY_TYPE_MISMATCH");
  expect((await gql(EDIT_TX, { id, input: tx(salary, { type: "INCOME" }) }, token)).code).toBeUndefined();

  // Com transações, o tipo não muda, mas o resto pode; sem transações, muda.
  const edit = (id: string, extra: object) => gql(EDIT_CATEGORY, { id, input: { ...category, ...extra } }, token);
  expect((await edit(salary, { type: "EXPENSE" })).code).toBe("CATEGORY_TYPE_IN_USE");
  expect((await edit(salary, { type: "INCOME", title: "Renda" })).data.updateCategory.title).toBe("Renda");
  expect((await edit(market, { type: "INCOME" })).code).toBeUndefined();
  expect((await gql(DEL_CATEGORY, { id: market }, token)).data.deleteCategory).toBe(true);
});
