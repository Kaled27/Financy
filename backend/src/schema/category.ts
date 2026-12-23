import type { Category, TransactionType } from "../generated/prisma/client";
import { appError, parseInput } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { categorySchema } from "../validation";
import { builder, requireUser, TransactionTypeRef } from "./builder";

type CategoryWithTotals = Category & { type: TransactionType; transactionCount: number; totalAmount: number };

export const CategoryType = builder.objectRef<Category>("Category").implement({
  fields: (t) => ({
    id: t.exposeID("id"),
    title: t.exposeString("title"),
    description: t.exposeString("description", { nullable: true }),
    icon: t.exposeString("icon"),
    color: t.exposeString("color"),
  }),
});

const CategoryWithTotalsType = builder
  .objectRef<CategoryWithTotals>("CategoryWithTotals")
  .implement({
    fields: (t) => ({
      id: t.exposeID("id"),
      title: t.exposeString("title"),
      description: t.exposeString("description", { nullable: true }),
      icon: t.exposeString("icon"),
      color: t.exposeString("color"),
      type: t.expose("type", {
        type: TransactionTypeRef,
        description: "Tipo de transação em que a categoria pode ser usada",
      }),
      transactionCount: t.exposeInt("transactionCount"),
      // Float porque somas em centavos podem passar do Int de 32 bits do GraphQL.
      totalAmount: t.exposeFloat("totalAmount", { description: "Soma dos valores, em centavos" }),
    }),
  });

const CategoryInput = builder.inputType("CategoryInput", {
  fields: (t) => ({
    title: t.string({ required: true }),
    description: t.string(),
    icon: t.string({ required: true }),
    color: t.string({ required: true }),
    type: t.field({ type: TransactionTypeRef, required: true }),
  }),
});

export async function requireOwnCategory(id: string, userId: string) {
  const category = await prisma.category.findFirst({ where: { id, userId }, include: { type: true } });
  if (!category) throw appError("NOT_FOUND", "Categoria não encontrada");
  return category;
}

/** Confere se a categoria é do usuário e se aceita o tipo da transação. */
export async function requireCategoryForType(id: string, userId: string, type: TransactionType) {
  const category = await requireOwnCategory(id, userId);
  if (category.type?.type !== type) {
    const label = type === "INCOME" ? "receitas" : "despesas";
    throw appError("CATEGORY_TYPE_MISMATCH", `Esta categoria não pode ser usada em ${label}.`);
  }
}

builder.queryFields((t) => ({
  categories: t.field({
    type: [CategoryWithTotalsType],
    resolve: async (_, __, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const [categories, totals] = await Promise.all([
        prisma.category.findMany({ where: { userId }, include: { type: true } }),
        prisma.transaction.groupBy({
          by: ["categoryId"],
          where: { userId },
          _count: { _all: true },
          _sum: { amount: true },
        }),
      ]);
      const byCategory = new Map(totals.map((total) => [total.categoryId, total]));
      // Ordenado aqui porque o SQLite compara bytes e jogaria "Água" para depois de "Z".
      categories.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
      return categories.map((category) => ({
        ...category,
        // O vínculo é criado junto com a categoria, então sempre existe.
        type: category.type!.type,
        transactionCount: byCategory.get(category.id)?._count._all ?? 0,
        totalAmount: byCategory.get(category.id)?._sum.amount ?? 0,
      }));
    },
  }),
}));

builder.mutationFields((t) => ({
  createCategory: t.field({
    type: CategoryType,
    args: { input: t.arg({ type: CategoryInput, required: true }) },
    resolve: async (_, { input }, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const { type, ...data } = parseInput(categorySchema, input);
      return prisma.category.create({
        data: { ...data, userId, type: { create: { type } } },
      });
    },
  }),
  updateCategory: t.field({
    type: CategoryType,
    args: { id: t.arg.id({ required: true }), input: t.arg({ type: CategoryInput, required: true }) },
    resolve: async (_, { id, input }, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const { type, ...data } = parseInput(categorySchema, input);
      const current = await requireOwnCategory(id, userId);
      const changesType = current.type?.type !== type;
      if (changesType && (await prisma.transaction.count({ where: { categoryId: id } })) > 0) {
        throw appError("CATEGORY_TYPE_IN_USE", "Esta categoria possui transações e não pode mudar de tipo.");
      }
      return prisma.category.update({
        where: { id, userId },
        data: { ...data, type: { upsert: { create: { type }, update: { type } } } },
      });
    },
  }),
  deleteCategory: t.field({
    type: "Boolean",
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_, { id }, ctx) => {
      const { id: userId } = await requireUser(ctx);
      await requireOwnCategory(id, userId);
      // Condição e exclusão na mesma instrução; o Restrict do schema é a segunda barreira.
      const { count } = await prisma.category.deleteMany({
        where: { id, userId, transactions: { none: {} } },
      });
      if (count === 0) {
        throw appError(
          "CATEGORY_HAS_TRANSACTIONS",
          "Esta categoria possui transações e não pode ser excluída.",
        );
      }
      return true;
    },
  }),
}));
