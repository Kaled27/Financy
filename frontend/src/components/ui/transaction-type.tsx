import { CircleArrowDown, CircleArrowUp } from "lucide-react";

export function TransactionType({ type }: { type: "INCOME" | "EXPENSE" }) {
  return type === "INCOME" ? (
    <span className="inline-flex items-center gap-2 text-sm/5 font-medium text-green-dark">
      <CircleArrowUp aria-hidden className="size-4 text-green-base" /> Entrada
    </span>
  ) : (
    <span className="inline-flex items-center gap-2 text-sm/5 font-medium text-red-dark">
      <CircleArrowDown aria-hidden className="size-4 text-red-base" /> Saída
    </span>
  );
}
