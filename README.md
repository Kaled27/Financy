# Financy

Finanças pessoais: conta de usuário, transações e categorias. API GraphQL e front-end React no mesmo repositório.

| Pasta | Stack |
| --- | --- |
| `backend` | TypeScript, GraphQL Yoga, Pothos, Prisma, SQLite |
| `frontend` | TypeScript, React, Vite, Tailwind, Shadcn, React Query, React Hook Form, Zod |

## Rodar localmente

Requer Node.js 22.15+ e pnpm.

```bash
cd backend
pnpm install
cp .env.example .env   # troque o JWT_SECRET
pnpm db:deploy
pnpm db:seed           # opcional: conta demo@financy.com / demo12345
pnpm dev               # http://localhost:4000/graphql
```

Em outro terminal:

```bash
cd frontend
pnpm install
cp .env.example .env
pnpm dev               # http://localhost:5173
```

## Verificações

- `backend`: `pnpm test` (usa um banco temporário) e `pnpm typecheck`
- `frontend`: `pnpm build` e `pnpm lint`
