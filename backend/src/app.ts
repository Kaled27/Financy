import { createYoga } from "graphql-yoga";
import { env } from "./env";
import { userIdFromHeader } from "./lib/auth";
import { schema } from "./schema";
import type { Context } from "./schema/builder";

export const yoga = createYoga({
  schema,
  cors: { origin: env.CORS_ORIGIN, methods: ["GET", "POST", "OPTIONS"] },
  context: async ({ request }): Promise<Context> => ({
    userId: await userIdFromHeader(request.headers.get("authorization")),
  }),
});
