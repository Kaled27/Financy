import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-base text-gray-600">{subtitle}</p>
      </div>
      {action}
    </header>
  );
}
