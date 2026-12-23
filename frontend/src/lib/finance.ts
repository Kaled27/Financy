import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gql } from "graphql-request";
import { toast } from "sonner";
import type { CategoryColor, CategoryIcon } from "./categories";
import type { Period } from "./format";
import { request } from "./graphql";

export type Category = {
  id: string;
  title: string;
  description: string | null;
  icon: CategoryIcon;
  color: CategoryColor;
};
export type TransactionType = "INCOME" | "EXPENSE";
export type CategoryWithTotals = Category & {
  /** Tipo de transação em que a categoria pode ser usada. */
  type: TransactionType;
  transactionCount: number;
  totalAmount: number;
};
export type CategoryInput = Omit<Category, "id"> & { type: TransactionType };

export type Transaction = {
  id: string;
  description: string;
  type: TransactionType;
  amount: number;
  date: string;
  category: Category;
};
export type TransactionInput = Omit<Transaction, "id" | "category"> & { categoryId: string };

export type TransactionFilters = {
  search?: string;
  type?: TransactionType;
  categoryId?: string;
  period?: Period;
};
type TransactionPage = { items: Transaction[]; page: number; pageSize: number; total: number; totalPages: number };
type Summary = { balance: number; monthIncome: number; monthExpense: number };

const CATEGORIES = gql`
  query Categories { categories { id title description icon color type transactionCount totalAmount } }
`;
const TRANSACTIONS = gql`
  query Transactions($filters: TransactionFilters, $page: Int!, $pageSize: Int!) {
    transactions(filters: $filters, page: $page, pageSize: $pageSize) {
      page pageSize total totalPages
      items { id description type amount date category { id title description icon color } }
    }
  }
`;
const PERIODS = gql`query Periods { transactionPeriods { month year } }`;
const SUMMARY = gql`
  query Summary($period: PeriodInput!) { dashboardSummary(period: $period) { balance monthIncome monthExpense } }
`;

export const useCategories = () =>
  useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await request<{ categories: CategoryWithTotals[] }>(CATEGORIES)).categories,
  });

export const useTransactions = (filters: TransactionFilters, page = 1, pageSize = 10) =>
  useQuery({
    queryKey: ["transactions", filters, page, pageSize],
    queryFn: async () =>
      (await request<{ transactions: TransactionPage }>(TRANSACTIONS, { filters, page, pageSize })).transactions,
    placeholderData: keepPreviousData,
  });

export const usePeriods = () =>
  useQuery({
    queryKey: ["periods"],
    queryFn: async () => (await request<{ transactionPeriods: Period[] }>(PERIODS)).transactionPeriods,
  });

export const useSummary = (period: Period) =>
  useQuery({
    queryKey: ["summary", period],
    queryFn: async () => (await request<{ dashboardSummary: Summary }>(SUMMARY, { period })).dashboardSummary,
  });

/** Grava, avisa por toast e recarrega tudo: totais e contagens dependem das duas entidades. */
function useWrite<T>(document: (variables: T) => string, success: (variables: T) => string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: T) => request(document(variables), variables as Record<string, unknown>),
    onSuccess: (_, variables) => {
      toast.success(success(variables));
      return queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(error.message),
  });
}

const CREATE_CATEGORY = gql`mutation CreateCategory($input: CategoryInput!) { createCategory(input: $input) { id } }`;
const UPDATE_CATEGORY = gql`
  mutation UpdateCategory($id: ID!, $input: CategoryInput!) { updateCategory(id: $id, input: $input) { id } }
`;
const DELETE_CATEGORY = gql`mutation DeleteCategory($id: ID!) { deleteCategory(id: $id) }`;
const CREATE_TRANSACTION = gql`
  mutation CreateTransaction($input: TransactionInput!) { createTransaction(input: $input) { id } }
`;
const UPDATE_TRANSACTION = gql`
  mutation UpdateTransaction($id: ID!, $input: TransactionInput!) { updateTransaction(id: $id, input: $input) { id } }
`;
const DELETE_TRANSACTION = gql`mutation DeleteTransaction($id: ID!) { deleteTransaction(id: $id) }`;

/** Com `id` edita; sem `id` cria. */
export const useSaveCategory = () =>
  useWrite<{ id?: string; input: CategoryInput }>(
    ({ id }) => (id ? UPDATE_CATEGORY : CREATE_CATEGORY),
    ({ id }) => (id ? "Categoria atualizada." : "Categoria criada."),
  );
export const useDeleteCategory = () => useWrite<{ id: string }>(() => DELETE_CATEGORY, () => "Categoria excluída.");

export const useSaveTransaction = () =>
  useWrite<{ id?: string; input: TransactionInput }>(
    ({ id }) => (id ? UPDATE_TRANSACTION : CREATE_TRANSACTION),
    ({ id }) => (id ? "Transação atualizada." : "Transação criada."),
  );
export const useDeleteTransaction = () =>
  useWrite<{ id: string }>(() => DELETE_TRANSACTION, () => "Transação excluída.");
