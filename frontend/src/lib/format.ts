const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2 });

export const formatMoney = (cents: number) => currency.format(cents / 100);
export const formatDecimal = (cents: number) => decimal.format(cents / 100);
export const formatSigned = (cents: number, type: "INCOME" | "EXPENSE") =>
  `${type === "INCOME" ? "+" : "-"} ${formatMoney(cents)}`;

export const formatCount = (count: number) => `${count} ${count === 1 ? "item" : "itens"}`;

/** AAAA-MM-DD para dd/MM/aa, sem passar por Date para o fuso não trocar o dia. */
export function formatDate(iso: string) {
  const [year = "", month, day] = iso.split("-");
  return `${day}/${month}/${year.slice(2)}`;
}

export function fromIsoDate(iso: string) {
  const [year = 0, month = 1, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function toIsoDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export type Period = { month: number; year: number };

export function currentPeriod(): Period {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long" });

export function formatPeriod({ month, year }: Period) {
  const name = monthName.format(new Date(year, month - 1, 1));
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} / ${year}`;
}
