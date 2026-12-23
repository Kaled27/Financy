import { Plus, Search, SquarePen, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { PageHeader } from "@/components/page-header";
import { QueryMessage } from "@/components/query-message";
import { TransactionDialog } from "@/components/transaction-dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Tag } from "@/components/ui/tag";
import { TransactionType } from "@/components/ui/transaction-type";
import {
  type Transaction,
  type TransactionFilters,
  useCategories,
  useDeleteTransaction,
  usePeriods,
  useTransactions,
} from "@/lib/finance";
import { currentPeriod, formatDate, formatPeriod, formatSigned, type Period } from "@/lib/format";

const ALL = "all";
const periodKey = ({ month, year }: Period) => `${year}-${String(month).padStart(2, "0")}`;

function parsePeriod(key: string): Period {
  const [year = 0, month = 1] = key.split("-").map(Number);
  return { month, year };
}

export function TransactionsPage() {
  const [searchText, setSearchText] = useState("");
  const [filters, setFilters] = useState<TransactionFilters>(() => ({ period: currentPeriod() }));
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<{ transaction?: Transaction } | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  const categories = useCategories();
  const periods = usePeriods();
  const query = useTransactions(filters, page);
  const remove = useDeleteTransaction();

  // Com um tipo escolhido, o filtro de categoria só oferece as que servem para ele.
  const categoryOptions = (categories.data ?? []).filter(({ type }) => !filters.type || type === filters.type);

  function changeType(value: string) {
    const type = value === ALL ? undefined : (value as Transaction["type"]);
    const selected = categories.data?.find(({ id }) => id === filters.categoryId);
    const keepCategory = !type || selected?.type === type;
    changeFilters({ type, categoryId: keepCategory ? filters.categoryId : undefined });
  }

  function changeFilters(change: TransactionFilters) {
    setFilters((current) => ({ ...current, ...change }));
    setPage(1);
  }

  useEffect(() => {
    const search = searchText.trim() || undefined;
    // Sem mudança (como ao abrir a tela) não há o que buscar, e a página escolhida fica.
    if (search === filters.search) return;
    const timer = setTimeout(() => {
      setFilters((current) => ({ ...current, search }));
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText, filters.search]);

  // Excluir o último item da última página deixaria a tela em uma página que não existe mais.
  const lastPage = Math.max(1, query.data?.totalPages ?? 1);
  if (query.data && !query.isPlaceholderData && page > lastPage) setPage(lastPage);

  // O mês atual e o escolhido sempre aparecem, mesmo sem transações.
  const periodKeys = new Set([currentPeriod(), ...(filters.period ? [filters.period] : []), ...(periods.data ?? [])].map(periodKey));
  const items = query.data?.items ?? [];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Transações"
        subtitle="Gerencie todas as suas transações financeiras"
        action={<Button size="sm" onClick={() => setForm({})}><Plus /> Nova transação</Button>}
      />
      <section aria-label="Filtros" className="grid grid-cols-4 gap-4 rounded-xl border border-gray-200 bg-white px-6 pt-5 pb-6">
        <Input
          label="Buscar" icon={Search} placeholder="Buscar por descrição"
          value={searchText} onChange={(event) => setSearchText(event.target.value)}
        />
        <Select
          label="Tipo"
          value={filters.type ?? ALL}
          onChange={changeType}
          options={[
            { value: ALL, label: "Todos" },
            { value: "INCOME", label: "Entrada" },
            { value: "EXPENSE", label: "Saída" },
          ]}
        />
        <Select
          label="Categoria"
          value={filters.categoryId ?? ALL}
          onChange={(value) => changeFilters({ categoryId: value === ALL ? undefined : value })}
          options={[
            { value: ALL, label: "Todas" },
            ...categoryOptions.map(({ id, title }) => ({ value: id, label: title })),
          ]}
        />
        <Select
          label="Período"
          value={filters.period ? periodKey(filters.period) : ALL}
          onChange={(value) => changeFilters({ period: value === ALL ? undefined : parsePeriod(value) })}
          options={[
            { value: ALL, label: "Todos" },
            ...[...periodKeys].sort().reverse().map((key) => ({ value: key, label: formatPeriod(parsePeriod(key)) })),
          ]}
        />
      </section>
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {items.length === 0 ? (
          <QueryMessage query={query} empty="Nenhuma transação encontrada." />
        ) : (
          <table className="w-full table-fixed">
            <thead>
              <tr className="h-[57px] border-b border-gray-200 text-xs font-medium tracking-wider text-gray-500 uppercase [&>th]:px-6 [&>th]:font-medium">
                <th className="text-left">Descrição</th>
                <th className="w-28">Data</th>
                <th className="w-[200px]">Categoria</th>
                <th className="w-[136px]">Tipo</th>
                <th className="w-[200px] text-right">Valor</th>
                <th className="w-[120px] text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="h-[72px] border-b border-gray-200 text-center [&>td]:px-6">
                  <td>
                    <div className="flex items-center gap-4 text-left">
                      <CategoryIcon icon={item.category.icon} color={item.category.color} />
                      <span className="truncate text-base font-medium">{item.description}</span>
                    </div>
                  </td>
                  <td className="text-sm/5 text-gray-600">{formatDate(item.date)}</td>
                  <td><Tag color={item.category.color}>{item.category.title}</Tag></td>
                  <td><div className="flex justify-center"><TransactionType type={item.type} /></div></td>
                  <td className="text-right text-sm/5 font-semibold whitespace-nowrap">{formatSigned(item.amount, item.type)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Button variant="danger" size="icon" aria-label={`Excluir ${item.description}`} onClick={() => setDeleting(item)}><Trash /></Button>
                      <Button variant="outline" size="icon" aria-label={`Editar ${item.description}`} onClick={() => setForm({ transaction: item })}><SquarePen /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {query.data && query.data.total > 0 && (
          <Pagination
            page={query.data.page} pageSize={query.data.pageSize} total={query.data.total}
            totalPages={query.data.totalPages} onChange={setPage}
          />
        )}
      </section>
      <TransactionDialog open={form !== null} transaction={form?.transaction} onClose={() => setForm(null)} />
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Excluir transação"
        description={`Deseja excluir "${deleting?.description}"? Esta ação não pode ser desfeita.`}
        pending={remove.isPending}
        onConfirm={() => deleting && remove.mutate({ id: deleting.id }, { onSettled: () => setDeleting(null) })}
      />
    </div>
  );
}
