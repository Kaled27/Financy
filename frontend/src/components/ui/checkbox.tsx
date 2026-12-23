import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export function Checkbox({ children, ...props }: Omit<ComponentProps<"input">, "type"> & { children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm/5 text-gray-700">
      <span className="relative flex size-4">
        <input
          type="checkbox"
          className="peer size-4 cursor-pointer appearance-none rounded-sm border border-gray-300 bg-white outline-none checked:border-brand-base checked:bg-brand-base focus-visible:ring-2 focus-visible:ring-brand-base focus-visible:ring-offset-2"
          {...props}
        />
        <Check aria-hidden strokeWidth={3} className="pointer-events-none absolute inset-0 m-auto hidden size-3 text-white peer-checked:block" />
      </span>
      {children}
    </label>
  );
}
