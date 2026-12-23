import type { ComponentProps, SyntheticEvent } from "react";
import { formatDecimal } from "@/lib/format";
import { Input } from "./input";

const MAX_CENTS = 1_000_000_000; // mesmo limite da API

type MoneyInputProps = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "prefix" | "type"> & {
  /** Valor em centavos. */
  value: number;
  onChange: (cents: number) => void;
};

/** Mantém o cursor no fim, sem desfazer uma seleção de texto. */
function caretToEnd({ currentTarget: input }: SyntheticEvent<HTMLInputElement>) {
  const end = input.value.length;
  if (input.selectionStart === input.selectionEnd && input.selectionEnd !== end) input.setSelectionRange(end, end);
}

/** Os dígitos entram pela direita: 4, 5, 9, 0 vira 45,90. */
export function MoneyInput({ value, onChange, ...props }: MoneyInputProps) {
  return (
    <Input
      {...props}
      prefix="R$"
      inputMode="numeric"
      value={formatDecimal(value)}
      onFocus={caretToEnd}
      onSelect={caretToEnd}
      onChange={(event) => {
        const cents = Number(event.target.value.replace(/\D/g, ""));
        if (cents <= MAX_CENTS) onChange(cents);
      }}
    />
  );
}
