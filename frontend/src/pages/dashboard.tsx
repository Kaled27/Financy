import { ChevronRight, CircleArrowDown, CircleArrowUp, Plus, Wallet } from "lucide-react";
import { type ReactNode, useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { QueryMessage } from "@/components/query-message";
import { TransactionDialog } from "@/components/transaction-dialog";
import { Tag } from "@/components/ui/tag";
import { TextLink } from "@/components/ui/text-link";
import { useCategories, useSummary, useTransactions } from "@/lib/finance";
import { currentPeriod, formatCount, formatDate, formatMoney, formatSigned } from "@/lib/format";

export function DashboardPage() {
  const [creating, setCreating] = useState(false);
  const summary = useSummary(currentPeriod());
  const recent = useTransactions({}, 1, 5);
  const categories = useCategories();

  const money = (value?: number) => (value === undefined ? "–" : formatMoney(value));
  const transactions = recent.data?.items ?? [];
  const topCategories = [...(categories.data ?? [])].sort((a, b) => b.totalAmount - a.totalAmount).slice(0, 5);

  return (
    <div className="grid grid-cols-3 items-start gap-6">
      <h1 className="sr-only">Dashboard</h1>
      <Stat icon={<Wallet className="text-purple-base" />} label="Saldo total">{money(summary.data?.balance)}</Stat>
      <Stat icon={<CircleArrowUp className="text-brand-base" />} label="Receitas do mês">{money(summary.data?.monthIncome)}</Stat>
      <Stat icon={<CircleArrowDown className="text-red-base" />} label="Despesas do mês">{money(summary.data?.monthExpense)}</Stat>

      <Section title="Transações recentes" className="col-span-2" link={<TextLink to="/transacoes" className="-mr-3">Ver todas <ChevronRight className="size-5" /></TextLink>}>
        {transactions.length === 0 ? (
          <QueryMessage query={recent} empty="Nenhuma transação registrada." />
        ) : (
          <ul>
            {transactions.map((item) => (
              <li key={item.id} className="grid h-20 grid-cols-[minmax(0,1fr)_160px_minmax(160px,auto)] items-center shadow-[0_1px_0_var(--color-gray-200)]">
                <div className="flex min-w-0 items-center gap-4 pl-6">
                  <CategoryIcon icon={item.category.icon} color={item.category.color} />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="truncate text-base font-medium">{item.description}</p>
                    <p className="text-sm/5 text-gray-600">{formatDate(item.date)}</p>
                  </div>
                </div>
                <div className="flex min-w-0 justify-center px-2"><Tag color={item.category.color}>{item.category.title}</Tag></div>
                <div className="flex items-center justify-end gap-2 pr-6 text-sm/5 font-semibold whitespace-nowrap">
                  {formatSigned(item.amount, item.type)}
                  {item.type === "INCOME" ? (
                    <CircleArrowUp aria-label="Entrada" className="size-4 text-brand-base" />
                  ) : (
                    <CircleArrowDown aria-label="Saída" className="size-4 text-red-base" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="flex justify-center p-5">
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-1 text-sm/5 font-medium text-brand-base underline-offset-4 hover:underline"
          >
            <Plus className="size-5" /> Nova transação
          </button>
        </div>
      </Section>

      <Section title="Categorias" link={<TextLink to="/categorias">Gerenciar <ChevronRight className="size-5" /></TextLink>}>
        {topCategories.length === 0 ? (
          <QueryMessage query={categories} empty="Nenhuma categoria criada." />
        ) : (
          <ul className="flex flex-col gap-5 p-6">
            {topCategories.map((category) => (
              <li key={category.id} className="grid grid-cols-[1fr_auto_minmax(88px,auto)] items-center gap-1">
                <div className="flex min-w-0"><Tag color={category.color}>{category.title}</Tag></div>
                <span className="text-sm/5 text-gray-600">{formatCount(category.transactionCount)}</span>
                <span className="pl-2 text-right text-sm/5 font-semibold whitespace-nowrap">{formatMoney(category.totalAmount)}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <TransactionDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}

function Stat({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <section className="flex h-[118px] min-w-0 flex-col justify-between rounded-xl border border-gray-200 bg-white p-6">
      <span className="flex items-center gap-3 text-xs font-medium tracking-wider text-gray-500 uppercase [&_svg]:size-5">{icon} {label}</span>
      <strong className="truncate text-[28px]/8 font-bold">{children}</strong>
    </section>
  );
}

type SectionProps = { title: string; link: ReactNode; className?: string; children: ReactNode };

function Section({ title, link, className = "", children }: SectionProps) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white ${className}`}>
      <header className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
        <h2 className="text-xs font-medium tracking-wider text-gray-500 uppercase">{title}</h2>
        {link}
      </header>
      {children}
    </section>
  );
}
