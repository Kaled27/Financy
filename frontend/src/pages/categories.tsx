import { ArrowUpDown, Plus, SquarePen, Tag as TagIcon, Trash } from "lucide-react";
import { type ReactNode, useState } from "react";
import { CategoryDialog } from "@/components/category-dialog";
import { CategoryIcon } from "@/components/category-icon";
import { PageHeader } from "@/components/page-header";
import { QueryMessage } from "@/components/query-message";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Tag } from "@/components/ui/tag";
import { CATEGORY_ICONS, type CategoryColor } from "@/lib/categories";
import { type CategoryWithTotals, useCategories, useDeleteCategory } from "@/lib/finance";
import { formatCount } from "@/lib/format";

const iconColors: Record<CategoryColor, string> = {
  green: "text-green-base",
  blue: "text-blue-base",
  purple: "text-purple-base",
  pink: "text-pink-base",
  red: "text-red-base",
  orange: "text-orange-base",
  yellow: "text-yellow-base",
};

export function CategoriesPage() {
  const query = useCategories();
  const remove = useDeleteCategory();
  const [form, setForm] = useState<{ category?: CategoryWithTotals } | null>(null);
  const [deleting, setDeleting] = useState<CategoryWithTotals | null>(null);

  const categories = query.data ?? [];
  const transactionCount = categories.reduce((sum, category) => sum + category.transactionCount, 0);
  const mostUsed = categories.reduce<CategoryWithTotals | undefined>(
    (top, category) => (category.transactionCount > (top?.transactionCount ?? 0) ? category : top),
    undefined,
  );
  const MostUsedIcon = mostUsed ? CATEGORY_ICONS[mostUsed.icon] : TagIcon;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Categorias"
        subtitle="Organize suas transações por categorias"
        action={<Button size="sm" onClick={() => setForm({})}><Plus /> Nova categoria</Button>}
      />
      <div className="grid grid-cols-3 gap-6">
        <Stat icon={<TagIcon className="text-gray-700" />} label="Total de categorias">{query.data ? categories.length : "–"}</Stat>
        <Stat icon={<ArrowUpDown className="text-purple-base" />} label="Total de transações">{query.data ? transactionCount : "–"}</Stat>
        <Stat icon={<MostUsedIcon className={mostUsed ? iconColors[mostUsed.color] : "text-gray-700"} />} label="Categoria mais utilizada">
          {mostUsed?.title ?? "–"}
        </Stat>
      </div>
      {categories.length === 0 ? (
        <QueryMessage query={query} empty="Você ainda não tem categorias." />
      ) : (
        <ul className="grid grid-cols-4 gap-4">
          {categories.map((category) => (
            <li key={category.id} className="flex h-[226px] min-w-0 flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-start justify-between">
                <CategoryIcon icon={category.icon} color={category.color} />
                <div className="flex gap-2">
                  <Button variant="danger" size="icon" aria-label={`Excluir ${category.title}`} onClick={() => setDeleting(category)}><Trash /></Button>
                  <Button variant="outline" size="icon" aria-label={`Editar ${category.title}`} onClick={() => setForm({ category })}><SquarePen /></Button>
                </div>
              </div>
              <div className="flex min-h-0 flex-1 flex-col gap-1">
                <h2 className="truncate text-base font-semibold">{category.title}</h2>
                <p className="line-clamp-2 text-sm/5 break-words text-gray-600">{category.description}</p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Tag color={category.color}>{category.title}</Tag>
                <span className="shrink-0 text-sm/5 text-gray-600">{formatCount(category.transactionCount)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <CategoryDialog open={form !== null} category={form?.category} onClose={() => setForm(null)} />
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Excluir categoria"
        description={`Deseja excluir "${deleting?.title}"? Esta ação não pode ser desfeita.`}
        pending={remove.isPending}
        onConfirm={() => deleting && remove.mutate({ id: deleting.id }, { onSettled: () => setDeleting(null) })}
      />
    </div>
  );
}

function Stat({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 gap-4 rounded-xl border border-gray-200 bg-white p-6">
      <span className="flex size-8 shrink-0 items-center justify-center [&_svg]:size-6">{icon}</span>
      <div className="flex min-w-0 flex-col gap-2">
        <strong className="truncate text-[28px]/8 font-bold">{children}</strong>
        <span className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</span>
      </div>
    </section>
  );
}
