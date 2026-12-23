import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

const email = "demo@financy.com";
const password = "demo12345";

const categories = [
  ["Alimentação", "Restaurantes, delivery e refeições", "utensils", "blue", "EXPENSE"],
  ["Entretenimento", "Cinema, jogos e lazer", "ticket", "pink", "EXPENSE"],
  ["Investimento", "Aplicações e retornos financeiros", "piggy-bank", "green", "INCOME"],
  ["Mercado", "Compras de supermercado e mantimentos", "shopping-cart", "orange", "EXPENSE"],
  ["Salário", "Renda mensal e bonificações", "briefcase-business", "green", "INCOME"],
  ["Saúde", "Medicamentos, consultas e exames", "heart-pulse", "red", "EXPENSE"],
  ["Transporte", "Gasolina, transporte público e viagens", "car-front", "purple", "EXPENSE"],
  ["Utilidades", "Energia, água, internet e telefone", "tool-case", "yellow", "EXPENSE"],
] as const;

// [descrição, categoria, tipo, centavos, dia]
const monthly = [
  ["Pagamento de salário", "Salário", "INCOME", 425000, 1],
  ["Aluguel de garagem", "Transporte", "EXPENSE", 28000, 2],
  ["Compras no mercado", "Mercado", "EXPENSE", 15680, 3],
  ["Jantar no restaurante", "Alimentação", "EXPENSE", 8950, 4],
  ["Conta de luz", "Utilidades", "EXPENSE", 21035, 5],
  ["Posto de gasolina", "Transporte", "EXPENSE", 10000, 6],
  ["Retorno de investimento", "Investimento", "INCOME", 34025, 8],
  ["Cinema", "Entretenimento", "EXPENSE", 8800, 10],
  ["Farmácia", "Saúde", "EXPENSE", 6490, 12],
  ["Internet", "Utilidades", "EXPENSE", 11990, 15],
  ["Feira da semana", "Mercado", "EXPENSE", 7345, 18],
  ["Almoço no restaurante", "Alimentação", "EXPENSE", 4590, 20],
] as const;

if (await prisma.user.findUnique({ where: { email } })) {
  console.log(`A conta ${email} já existe; nada foi alterado.`);
} else {
  const now = new Date();
  await prisma.$transaction(async (db) => {
    const user = await db.user.create({
      data: { name: "Conta Demo", email, password: await bcrypt.hash(password, 10) },
    });
    const ids = new Map<string, string>();
    for (const [title, description, icon, color, type] of categories) {
      const { id } = await db.category.create({
        data: { title, description, icon, color, userId: user.id, type: { create: { type } } },
      });
      ids.set(title, id);
    }
    await db.transaction.createMany({
      data: [0, 1, 2].flatMap((monthsAgo) =>
        monthly.map(([description, category, type, amount, day]) => ({
          description, type, amount, userId: user.id, categoryId: ids.get(category)!,
          date: new Date(Date.UTC(now.getFullYear(), now.getMonth() - monthsAgo, day)),
        })),
      ),
    });
  });
  console.log(`Conta criada: ${email} / ${password}`);
}
await prisma.$disconnect();
