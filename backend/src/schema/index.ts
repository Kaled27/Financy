import { builder } from "./builder";
import "./user";
import "./category";
import "./transaction";

export const schema = builder.toSchema();
