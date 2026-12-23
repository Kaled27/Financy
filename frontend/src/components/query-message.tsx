import type { UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

/** Carregando, erro com nova tentativa ou lista vazia. Só aparece quando não há itens para mostrar. */
export function QueryMessage({ query, empty }: { query: UseQueryResult<unknown>; empty: string }) {
  if (query.isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 p-8 text-gray-600">
        {query.error.message}
        <Button variant="outline" size="sm" onClick={() => query.refetch()}>Tentar de novo</Button>
      </div>
    );
  }
  return <p role="status" className="p-8 text-center text-gray-600">{query.isPending ? "Carregando…" : empty}</p>;
}
