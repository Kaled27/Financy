import type { ReactNode } from "react";
import type { CategoryColor } from "@/lib/categories";
import { cn } from "@/lib/utils";

// Classes por extenso: o Tailwind não enxerga nomes montados em tempo de execução.
const colors: Record<CategoryColor | "gray", string> = {
  gray: "bg-gray-200 text-gray-700",
  green: "bg-green-light text-green-dark",
  blue: "bg-blue-light text-blue-dark",
  purple: "bg-purple-light text-purple-dark",
  pink: "bg-pink-light text-pink-dark",
  red: "bg-red-light text-red-dark",
  orange: "bg-orange-light text-orange-dark",
  yellow: "bg-yellow-light text-yellow-dark",
};

export function Tag({ color = "gray", children }: { color?: CategoryColor | "gray"; children: ReactNode }) {
  return (
    <span className={cn("inline-block max-w-full truncate align-middle rounded-full px-3 py-1 text-sm/5 font-medium", colors[color])}>
      {children}
    </span>
  );
}
