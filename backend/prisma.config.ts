import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // process.env em vez de env(): `prisma generate` roda no install, antes do .env existir.
  datasource: { url: process.env.DATABASE_URL ?? "file:./dev.db" },
});
