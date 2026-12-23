import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { TypeOptions } from "@/components/type-options";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import { Select } from "@/components/ui/select";
import { type Transaction, useCategories, useSaveTransaction } from "@/lib/finance";

const schema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  description: z.string().trim().min(1, "Informe a descrição").max(120, "Use até 120 caracteres"),
  date: z.string().min(1, "Selecione a data"),
  amount: z.number().positive("Informe o valor"),
  categoryId: z.string().min(1, "Selecione a categoria"),
});

type Props = { open: boolean; onClose: () => void; transaction?: Transaction };

export function TransactionDialog({ open, onClose, transaction }: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={transaction ? "Editar transação" : "Nova transação"}
      description="Registre sua despesa ou receita"
    >
      <TransactionForm transaction={transaction} onClose={onClose} />
    </Dialog>
  );
}

function TransactionForm({ transaction, onClose }: Omit<Props, "open">) {
  const save = useSaveTransaction();
  const categories = useCategories();
  const { register, control, handleSubmit, formState, getValues, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      type: transaction?.type ?? "EXPENSE",
      description: transaction?.description ?? "",
      date: transaction?.date ?? "",
      amount: transaction?.amount ?? 0,
      categoryId: transaction?.category.id ?? "",
    },
  });
  const { errors } = formState;
  const type = useWatch({ control, name: "type" });
  const available = categories.data?.filter((category) => category.type === type);
  const options = available?.map(({ id, title }) => ({ value: id, label: title })) ?? [];

  function dropIncompatibleCategory() {
    const selected = categories.data?.find(({ id }) => id === getValues("categoryId"));
    if (selected && selected.type !== getValues("type")) setValue("categoryId", "");
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={handleSubmit((input) => save.mutate({ id: transaction?.id, input }, { onSuccess: onClose }))}
    >
      <fieldset>
        <legend className="sr-only">Tipo</legend>
        <TypeOptions {...register("type", { onChange: dropIncompatibleCategory })} />
      </fieldset>
      <div className="flex flex-col gap-4">
        <Input
          label="Descrição" placeholder="Ex. Almoço no restaurante"
          error={errors.description?.message} {...register("description")}
        />
        <div className="grid grid-cols-2 items-start gap-4">
          <Controller
            control={control}
            name="date"
            render={({ field: { ref, value, onChange } }) => (
              <DatePicker label="Data" ref={ref} value={value} onChange={onChange} error={errors.date?.message} />
            )}
          />
          <Controller
            control={control}
            name="amount"
            render={({ field }) => <MoneyInput label="Valor" {...field} error={errors.amount?.message} />}
          />
        </div>
        <Controller
          control={control}
          name="categoryId"
          render={({ field: { ref, value, onChange } }) => (
            <Select
              label="Categoria" ref={ref} onChange={onChange} options={options}
              value={options.some((option) => option.value === value) ? value : ""}
              error={errors.categoryId?.message ?? categories.error?.message}
              hint={
                available?.length === 0
                  ? `Nenhuma categoria de ${type === "INCOME" ? "receita" : "despesa"}. Crie ou edite uma na página Categorias.`
                  : undefined
              }
            />
          )}
        />
      </div>
      <Button type="submit" disabled={save.isPending}>Salvar</Button>
    </form>
  );
}
