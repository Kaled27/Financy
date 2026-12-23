import { z } from "zod";

export const CATEGORY_ICONS = [
  "briefcase-business", "car-front", "heart-pulse", "piggy-bank",
  "shopping-cart", "ticket", "tool-case", "utensils",
  "paw-print", "house", "gift", "dumbbell",
  "book-open", "baggage-claim", "mailbox", "receipt-text",
] as const;

export const CATEGORY_COLORS = [
  "green", "blue", "purple", "pink", "red", "orange", "yellow",
] as const;

const transactionType = z.enum(["INCOME", "EXPENSE"]);

const name = z.string().trim().min(1, "Informe o nome").max(120, "Nome muito longo");
const email = z.string().trim().toLowerCase().pipe(z.email("E-mail inválido"));

export const registerSchema = z.object({
  name,
  email,
  password: z
    .string()
    .min(8, "A senha deve ter no mínimo 8 caracteres")
    // O bcrypt ignora tudo depois do 72º byte.
    .refine((v) => Buffer.byteLength(v) <= 72, "Senha muito longa"),
});

export const loginSchema = z.object({ email, password: z.string() });

export const profileSchema = z.object({ name });

export const categorySchema = z.object({
  title: z.string().trim().min(1, "Informe o título").max(60, "Título muito longo"),
  description: z
    .string().trim().max(200, "Descrição muito longa").nullish()
    .transform((v) => v || null),
  icon: z.enum(CATEGORY_ICONS, "Ícone inválido"),
  color: z.enum(CATEGORY_COLORS, "Cor inválida"),
  type: transactionType,
});

export const transactionSchema = z.object({
  description: z.string().trim().min(1, "Informe a descrição").max(120, "Descrição muito longa"),
  type: transactionType,
  amount: z
    .number().int()
    .positive("O valor deve ser maior que zero")
    .max(1_000_000_000, "Valor muito alto"),
  date: z.iso.date("Data inválida").transform((v) => new Date(`${v}T00:00:00.000Z`)),
  categoryId: z.string(),
});

export const periodSchema = z.object({
  month: z.number().int().min(1, "Mês inválido").max(12, "Mês inválido"),
  year: z.number().int().min(1970, "Ano inválido").max(9999, "Ano inválido"),
});

export const paginationSchema = z.object({
  page: z.number().int().min(1, "Página inválida"),
  pageSize: z.number().int().min(1, "Tamanho de página inválido").max(100, "Tamanho de página inválido"),
});
