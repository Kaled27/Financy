/** Intervalo [início, fim) do mês em UTC. `month` vai de 1 a 12. */
export function monthRange(month: number, year: number) {
  return { gte: new Date(Date.UTC(year, month - 1, 1)), lt: new Date(Date.UTC(year, month, 1)) };
}

export const toDateString = (date: Date) => date.toISOString().slice(0, 10);
