import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Lista ou calendário que abre abaixo do campo. */
export const fieldPopover = "z-50 rounded-lg border border-gray-300 bg-white shadow-[0_4px_15px_rgb(0_0_0/0.1)] outline-none";

/** Caixa de 48 px compartilhada por texto, select e data. No foco e no erro só mudam rótulo e ícone. */
export const fieldBox =
  "flex h-12 w-full items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 text-base/[18px] text-gray-800 outline-none";

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

export function Field({ id, label, hint, error, disabled, className, children }: FieldProps) {
  const help = error ?? hint;
  return (
    <div className={cn("group flex min-w-0 flex-col gap-2", className)} data-error={error ? "" : undefined}>
      <label
        htmlFor={id}
        className="text-sm/5 font-medium text-gray-700 group-focus-within:text-brand-base group-data-error:text-danger"
      >
        {label}
      </label>
      <div className={cn(disabled && "opacity-50")}>{children}</div>
      {help && (
        <p id={`${id}-help`} className="text-xs text-gray-500">
          {help}
        </p>
      )}
    </div>
  );
}
