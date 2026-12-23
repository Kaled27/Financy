import { GraphQLError } from "graphql";
import type { z } from "zod";

export type ErrorCode =
  | "UNAUTHENTICATED"
  | "INVALID_CREDENTIALS"
  | "EMAIL_IN_USE"
  | "BAD_USER_INPUT"
  | "NOT_FOUND"
  | "CATEGORY_HAS_TRANSACTIONS"
  | "CATEGORY_TYPE_IN_USE"
  | "CATEGORY_TYPE_MISMATCH";

export function appError(code: ErrorCode, message: string) {
  return new GraphQLError(message, { extensions: { code } });
}

export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw appError("BAD_USER_INPUT", result.error.issues[0]?.message ?? "Dados inválidos");
  }
  return result.data;
}
