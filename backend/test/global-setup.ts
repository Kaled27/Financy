import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import type { TestProject } from "vitest/node";

export default function setup(project: TestProject) {
  const url = project.config.env.DATABASE_URL!;
  execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
  return () => rmSync(url.replace("file:", ""), { force: true });
}
