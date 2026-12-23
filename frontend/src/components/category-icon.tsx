import { CATEGORY_ICONS, type CategoryColor, type CategoryIcon as IconName } from "@/lib/categories";
import { cn } from "@/lib/utils";

const colors: Record<CategoryColor, string> = {
  green: "bg-green-light text-green-base",
  blue: "bg-blue-light text-blue-base",
  purple: "bg-purple-light text-purple-base",
  pink: "bg-pink-light text-pink-base",
  red: "bg-red-light text-red-base",
  orange: "bg-orange-light text-orange-base",
  yellow: "bg-yellow-light text-yellow-base",
};

export function CategoryIcon({ icon, color }: { icon: IconName; color: CategoryColor }) {
  const Icon = CATEGORY_ICONS[icon];
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", colors[color])}>
      <Icon aria-hidden className="size-4" />
    </span>
  );
}
