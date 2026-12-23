import type { Category, Prisma, Transaction, TransactionType } from "../generated/prisma/client";
import { monthRange, toDateString } from "../lib/dates";
import { appError, parseInput } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { paginationSchema, periodSchema, transactionSchema } from "../validation";
import { builder, requireUser, TransactionTypeRef } from "./builder";
import { CategoryType, requireCategoryForType } from "./category";

type TransactionWithCategory = Transaction & { category: Category };
type TransactionPage = {
  items: TransactionWithCategory[];
  page: number;
  pageSize: number;
  total: number;
};

const TransactionRef = builder.objectRef<TransactionWithCategory>("Transaction").implement({
  fields: (t) => ({
    id: t.exposeID("id"),
    description: t.exposeString("description"),
    type: t.expose("type", { type: TransactionTypeRef }),
    amount: t.exposeInt("amount", { description: "Valor em centavos, sempre positivo" }),
    date: t.string({ description: "AAAA-MM-DD", resolve: (tx) => toDateString(tx.date) }),
    category: t.field({ type: CategoryType, resolve: (tx) => tx.category }),
  }),
});

const TransactionPageRef = builder.objectRef<TransactionPage>("TransactionPage").implement({
  fields: (t) => ({
    items: t.field({ type: [TransactionRef], resolve: (p) => p.items }),
    page: t.exposeInt("page"),
    pageSize: t.exposeInt("pageSize"),
    total: t.exposeInt("total"),
    totalPages: t.int({ resolve: (p) => Math.ceil(p.total / p.pageSize) }),
  }),
});

const PeriodInput = builder.inputType("PeriodInput", {
  fields: (t) => ({
    month: t.int({ required: true, description: "1 a 12" }),
    year: t.int({ required: true }),
  }),
});

const TransactionFilters = builder.inputType("TransactionFilters", {
  fields: (t) => ({
    search: t.string({ description: "Trecho da descrição" }),
    type: t.field({ type: TransactionTypeRef }),
    categoryId: t.id(),
    period: t.field({ type: PeriodInput }),
  }),
});

const TransactionInput = builder.inputType("TransactionInput", {
  fields: (t) => ({
    description: t.string({ required: true }),
    type: t.field({ type: TransactionTypeRef, required: true }),
    amount: t.int({ required: true, description: "Valor em centavos" }),
    date: t.string({ required: true, description: "AAAA-MM-DD" }),
    categoryId: t.id({ required: true }),
  }),
});

type Period = { month: number; year: number };
const PeriodRef = builder.objectRef<Period>("Period").implement({
  fields: (t) => ({ month: t.exposeInt("month"), year: t.exposeInt("year") }),
});

type Summary = { balance: number; monthIncome: number; monthExpense: number };
const DashboardSummary = builder.objectRef<Summary>("DashboardSummary").implement({
  description: "Valores em centavos",
  fields: (t) => ({
    balance: t.exposeFloat("balance"),
    monthIncome: t.exposeFloat("monthIncome"),
    monthExpense: t.exposeFloat("monthExpense"),
  }),
});

async function sumByType(where: Prisma.TransactionWhereInput) {
  const rows = await prisma.transaction.groupBy({ by: ["type"], where, _sum: { amount: true } });
  const sum = (type: TransactionType) => rows.find((r) => r.type === type)?._sum.amount ?? 0;
  return { income: sum("INCOME"), expense: sum("EXPENSE") };
}

builder.queryFields((t) => ({
  transactions: t.field({
    type: TransactionPageRef,
    args: {
      filters: t.arg({ type: TransactionFilters }),
      page: t.arg.int({ defaultValue: 1, required: true }),
      pageSize: t.arg.int({ defaultValue: 10, required: true }),
    },
    resolve: async (_, { filters, ...args }, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const { page, pageSize } = parseInput(paginationSchema, args);
      const period = filters?.period && parseInput(periodSchema, filters.period);
      const where: Prisma.TransactionWhereInput = {
        userId,
        description: filters?.search?.trim() ? { contains: filters.search.trim() } : undefined,
        type: filters?.type ?? undefined,
        categoryId: filters?.categoryId ?? undefined,
        date: period ? monthRange(period.month, period.year) : undefined,
      };
      const [items, total] = await Promise.all([
        prisma.transaction.findMany({
          where,
          include: { category: true },
          // O id (uuid v7) desempata lançamentos do mesmo dia e mantém a paginação estável.
          orderBy: [{ date: "desc" }, { id: "desc" }],
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        prisma.transaction.count({ where }),
      ]);
      return { items, page, pageSize, total };
    },
  }),
  transactionPeriods: t.field({
    type: [PeriodRef],
    description: "Meses que têm transações, do mais recente para o mais antigo",
    resolve: async (_, __, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const rows = await prisma.transaction.findMany({
        where: { userId },
        distinct: ["date"],
        select: { date: true },
        orderBy: { date: "desc" },
      });
      const months = new Set(rows.map((row) => toDateString(row.date).slice(0, 7)));
      return [...months].map((value) => {
        const [year, month] = value.split("-").map(Number) as [number, number];
        return { month, year };
      });
    },
  }),
  dashboardSummary: t.field({
    type: DashboardSummary,
    // O mês vem do cliente porque "mês atual" depende do fuso do usuário.
    args: { period: t.arg({ type: PeriodInput, required: true }) },
    resolve: async (_, args, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const { month, year } = parseInput(periodSchema, args.period);
      const [all, current] = await Promise.all([
        sumByType({ userId }),
        sumByType({ userId, date: monthRange(month, year) }),
      ]);
      return {
        balance: all.income - all.expense,
        monthIncome: current.income,
        monthExpense: current.expense,
      };
    },
  }),
}));

builder.mutationFields((t) => ({
  createTransaction: t.field({
    type: TransactionRef,
    args: { input: t.arg({ type: TransactionInput, required: true }) },
    resolve: async (_, { input }, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const data = parseInput(transactionSchema, input);
      await requireCategoryForType(data.categoryId, userId, data.type);
      return prisma.transaction.create({ data: { ...data, userId }, include: { category: true } });
    },
  }),
  updateTransaction: t.field({
    type: TransactionRef,
    args: {
      id: t.arg.id({ required: true }),
      input: t.arg({ type: TransactionInput, required: true }),
    },
    resolve: async (_, { id, input }, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const data = parseInput(transactionSchema, input);
      await requireCategoryForType(data.categoryId, userId, data.type);
      const { count } = await prisma.transaction.updateMany({ where: { id, userId }, data });
      if (count === 0) throw appError("NOT_FOUND", "Transação não encontrada");
      return prisma.transaction.findUniqueOrThrow({ where: { id }, include: { category: true } });
    },
  }),
  deleteTransaction: t.field({
    type: "Boolean",
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_, { id }, ctx) => {
      const { id: userId } = await requireUser(ctx);
      const { count } = await prisma.transaction.deleteMany({ where: { id, userId } });
      if (count === 0) throw appError("NOT_FOUND", "Transação não encontrada");
      return true;
    },
  }),
}));
