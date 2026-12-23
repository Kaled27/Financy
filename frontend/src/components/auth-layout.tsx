import type { ReactNode } from "react";
import { Logo } from "./logo";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="flex min-h-svh flex-col items-center gap-8 px-4 py-12">
      <Logo />
      <section className="flex w-full max-w-md flex-col gap-8 rounded-xl border border-gray-200 bg-white p-8">
        <header className="flex flex-col gap-1 text-center">
          <h1 className="text-xl/7 font-bold">{title}</h1>
          <p className="text-base text-gray-600">{subtitle}</p>
        </header>
        {children}
      </section>
    </main>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-sm/5 text-gray-500">
      <span className="h-px flex-1 bg-gray-300" /> ou <span className="h-px flex-1 bg-gray-300" />
    </div>
  );
}
