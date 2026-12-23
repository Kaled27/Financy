import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "vitest/config";

// Banco próprio dos testes, fora do projeto: o dev.db nunca é tocado.
const DATABASE_URL = `file:${join(tmpdir(), `financy-test-${process.pid}.db`)}`;

export default defineConfig({
  // O Vite resolveria graphql para index.mjs e o Node para index.js: duas cópias
  // da classe GraphQLError, e o Yoga mascararia os erros da aplicação.
  resolve: { alias: [{ find: /^graphql$/, replacement: "graphql/index.js" }] },
  test: {
    env: { DATABASE_URL, JWT_SECRET: "segredo-somente-para-testes-automatizados" },
    globalSetup: "./test/global-setup.ts",
  },
});
