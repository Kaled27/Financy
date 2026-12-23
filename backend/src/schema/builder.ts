import SchemaBuilder from "@pothos/core";
import { TransactionType } from "../generated/prisma/client";
import { appError } from "../lib/errors";
import { prisma } from "../lib/prisma";

export type Context = { userId: string | null };

export const builder = new SchemaBuilder<{ Context: Context; DefaultFieldNullability: false }>({
  defaultFieldNullability: false,
});

builder.queryType();
builder.mutationType();

export const TransactionTypeRef = builder.enumType(TransactionType, { name: "TransactionType" });

/** Exige sessão válida e devolve o usuário. Cobre também token de conta já removida. */
export async function requireUser(ctx: Context) {
  const user = ctx.userId && (await prisma.user.findUnique({ where: { id: ctx.userId } }));
  if (!user) throw appError("UNAUTHENTICATED", "Faça login para continuar");
  return user;
}
