import bcrypt from "bcryptjs";
import { Prisma, type User } from "../generated/prisma/client";
import { signToken } from "../lib/auth";
import { appError, parseInput } from "../lib/errors";
import { prisma } from "../lib/prisma";
import { loginSchema, profileSchema, registerSchema } from "../validation";
import { builder, requireUser } from "./builder";

const UserType = builder.objectRef<User>("User").implement({
  fields: (t) => ({
    id: t.exposeID("id"),
    name: t.exposeString("name"),
    email: t.exposeString("email"),
  }),
});

const AuthPayload = builder.objectRef<{ token: string; user: User }>("AuthPayload").implement({
  fields: (t) => ({
    token: t.exposeString("token"),
    user: t.field({ type: UserType, resolve: (p) => p.user }),
  }),
});

const RegisterInput = builder.inputType("RegisterInput", {
  fields: (t) => ({
    name: t.string({ required: true }),
    email: t.string({ required: true }),
    password: t.string({ required: true }),
  }),
});

const LoginInput = builder.inputType("LoginInput", {
  fields: (t) => ({
    email: t.string({ required: true }),
    password: t.string({ required: true }),
  }),
});

// Comparado quando o e-mail não existe, para o tempo de resposta não revelar contas.
const dummyHash = bcrypt.hashSync("financy-dummy-password", 10);

builder.queryFields((t) => ({
  me: t.field({ type: UserType, resolve: (_, __, ctx) => requireUser(ctx) }),
}));

builder.mutationFields((t) => ({
  register: t.field({
    type: AuthPayload,
    args: { input: t.arg({ type: RegisterInput, required: true }) },
    resolve: async (_, { input }) => {
      const data = parseInput(registerSchema, input);
      const password = await bcrypt.hash(data.password, 10);
      try {
        const user = await prisma.user.create({ data: { ...data, password } });
        return { user, token: await signToken(user.id) };
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
          throw appError("EMAIL_IN_USE", "Este e-mail já está cadastrado");
        }
        throw error;
      }
    },
  }),
  login: t.field({
    type: AuthPayload,
    args: { input: t.arg({ type: LoginInput, required: true }) },
    resolve: async (_, { input }) => {
      const { email, password } = parseInput(loginSchema, input);
      const user = await prisma.user.findUnique({ where: { email } });
      const valid = await bcrypt.compare(password, user?.password ?? dummyHash);
      if (!user || !valid) throw appError("INVALID_CREDENTIALS", "E-mail ou senha incorretos");
      return { user, token: await signToken(user.id) };
    },
  }),
  updateProfile: t.field({
    type: UserType,
    args: { name: t.arg.string({ required: true }) },
    resolve: async (_, args, ctx) => {
      const { id } = await requireUser(ctx);
      return prisma.user.update({ where: { id }, data: parseInput(profileSchema, args) });
    },
  }),
}));
