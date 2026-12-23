import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { TypeOptions } from "@/components/type-options";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CATEGORY_COLORS, CATEGORY_ICONS, type CategoryColor, type CategoryIcon } from "@/lib/categories";
import { type CategoryWithTotals, useSaveCategory } from "@/lib/finance";
import { cn } from "@/lib/utils";

const icons = Object.keys(CATEGORY_ICONS) as CategoryIcon[];

const swatches: Record<CategoryColor, { label: string; className: string }> = {
  green: { label: "Verde", className: "bg-green-base" },
  blue: { label: "Azul", className: "bg-blue-base" },
  purple: { label: "Roxo", className: "bg-purple-base" },
  pink: { label: "Rosa", className: "bg-pink-base" },
  red: { label: "Vermelho", className: "bg-red-base" },
  orange: { label: "Laranja", className: "bg-orange-base" },
  yellow: { label: "Amarelo", className: "bg-yellow-base" },
};

const schema = z.object({
  title: z.string().trim().min(1, "Informe o título").max(60, "Use até 60 caracteres"),
  description: z.string().trim().max(200, "Use até 200 caracteres"),
  icon: z.enum(icons),
  color: z.enum(CATEGORY_COLORS),
  type: z.enum(["INCOME", "EXPENSE"]),
});

const option =
  "relative flex cursor-pointer items-center justify-center rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-100 has-checked:border-brand-base has-checked:bg-gray-100 has-checked:text-gray-600 has-focus-visible:ring-2 has-focus-visible:ring-brand-base";

type Props = { open: boolean; onClose: () => void; category?: CategoryWithTotals };

export function CategoryDialog({ open, onClose, category }: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={category ? "Editar categoria" : "Nova categoria"}
      description="Organize suas transações com categorias"
    >
      <CategoryForm category={category} onClose={onClose} />
    </Dialog>
  );
}

function CategoryForm({ category, onClose }: Omit<Props, "open">) {
  const save = useSaveCategory();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: category?.title ?? "",
      description: category?.description ?? "",
      icon: category?.icon ?? "briefcase-business",
      color: category?.color ?? "green",
      type: category?.type ?? "EXPENSE",
    },
  });
  const { errors } = formState;

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={handleSubmit((input) => save.mutate({ id: category?.id, input }, { onSuccess: onClose }))}
    >
      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className="mb-2 text-sm/5 font-medium text-gray-700">Tipo</legend>
          <TypeOptions {...register("type")} />
        </fieldset>
        <Input label="Título" placeholder="Ex. Alimentação" error={errors.title?.message} {...register("title")} />
        <Input
          label="Descrição" placeholder="Descrição da categoria" hint="Opcional"
          error={errors.description?.message} {...register("description")}
        />
        <fieldset>
          <legend className="mb-2 text-sm/5 font-medium text-gray-700">Ícone</legend>
          <div className="grid grid-cols-[repeat(8,42px)] gap-2">
            {icons.map((name) => {
              const Icon = CATEGORY_ICONS[name];
              return (
                <label key={name} className={cn(option, "size-[42px]")}>
                  <input type="radio" value={name} aria-label={name} className="sr-only" {...register("icon")} />
                  <Icon aria-hidden className="size-5" />
                </label>
              );
            })}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm/5 font-medium text-gray-700">Cor</legend>
          <div className="flex justify-between">
            {CATEGORY_COLORS.map((name) => (
              <label key={name} className={cn(option, "h-[30px] w-[50px]")}>
                <input type="radio" value={name} aria-label={swatches[name].label} className="sr-only" {...register("color")} />
                <span className={cn("h-5 w-10 rounded-sm", swatches[name].className)} />
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <Button type="submit" disabled={save.isPending}>Salvar</Button>
    </form>
  );
}
