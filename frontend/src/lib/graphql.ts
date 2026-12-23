import { ClientError, GraphQLClient } from "graphql-request";
import { clearToken, getToken } from "./session";

const client = new GraphQLClient(import.meta.env.VITE_BACKEND_URL);

/** Erro com mensagem pronta para mostrar ao usuário. */
export class ApiError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.code = code;
  }
}

export async function request<T>(document: string, variables?: Record<string, unknown>): Promise<T> {
  const token = getToken();
  try {
    return await client.request<T>(document, variables, token ? { authorization: `Bearer ${token}` } : {});
  } catch (error) {
    const first = error instanceof ClientError ? error.response.errors?.[0] : undefined;
    const code = first?.extensions?.code as string | undefined;
    // Só derruba a sessão que fez o pedido, não um login feito enquanto ele corria.
    if (code === "UNAUTHENTICATED" && token === getToken()) clearToken();
    if (!first || !code || code === "INTERNAL_SERVER_ERROR") {
      throw new ApiError("Não foi possível falar com o servidor. Tente novamente.", code);
    }
    throw new ApiError(first.message, code);
  }
}
