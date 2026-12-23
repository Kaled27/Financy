import { CircleArrowDown, CircleArrowUp } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const options = [
  { value: "EXPENSE", label: "Despesa", Icon: CircleArrowDown, border: "has-checked:border-red-base", icon: "peer-checked:text-red-base" },
  { value: "INCOME", label: "Receita", Icon: CircleArrowUp, border: "has-checked:border-green-base", icon: "peer-checked:text-green-base" },
] as const;

/** Alternador entre Despesa e Receita: só uma fica selecionada. */
export function TypeOptions(props: Omit<ComponentProps<"input">, "type" | "value">) {
  return (
    <div className="grid grid-cols-2 rounded-xl border border-gray-200 p-[7px]">
      {options.map(({ value, label, Icon, border, icon }) => (
        <label
          key={value}
          className={cn(
            "relative flex h-[46px] cursor-pointer items-center justify-center gap-3 rounded-lg border border-transparent text-base text-gray-600 has-checked:bg-gray-100 has-checked:font-medium has-checked:text-gray-800 has-focus-visible:ring-2 has-focus-visible:ring-brand-base",
            border,
          )}
        >
          <input {...props} type="radio" value={value} className="peer sr-only" />
          <Icon aria-hidden className={cn("size-4 text-gray-400", icon)} />
          {label}
        </label>
      ))}
    </div>
  );
}
