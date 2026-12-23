import type { LucideIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";
import { Field, fieldBox } from "./field";

type InputProps = ComponentProps<"input"> & {
  label: string;
  icon?: LucideIcon;
  /** Texto fixo à esquerda, como "R$". */
  prefix?: string;
  /** Conteúdo à direita, como o botão de mostrar a senha. */
  trailing?: ReactNode;
  hint?: string;
  error?: string;
};

export function Input({ label, icon: Icon, prefix, trailing, hint, error, className, id, disabled, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field id={inputId} label={label} hint={hint} error={error} disabled={disabled} className={className}>
      <div className={fieldBox}>
        {Icon && (
          <Icon
            aria-hidden
            className={cn(
              "size-4 shrink-0",
              error
                ? "text-danger"
                : "text-gray-800 group-focus-within:text-brand-base group-has-disabled:text-black group-has-[:placeholder-shown:not(:focus)]:text-gray-400",
            )}
          />
        )}
        {prefix && <span className="flex w-4 shrink-0 justify-center text-sm whitespace-nowrap text-black">{prefix}</span>}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${inputId}-help` : undefined}
          className="min-w-0 flex-1 bg-transparent caret-brand-base outline-none placeholder:text-gray-400 disabled:text-black"
          {...props}
        />
        {trailing}
      </div>
    </Field>
  );
}
