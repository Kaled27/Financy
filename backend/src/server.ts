import { createServer } from "node:http";
import { yoga } from "./app";
import { env } from "./env";

createServer(yoga).listen(env.PORT, () => {
  console.log(`API GraphQL em http://localhost:${env.PORT}/graphql`);
});
