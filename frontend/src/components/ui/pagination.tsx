import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onChange: (page: number) => void;
};

/** Primeira, última e vizinhas da atual; `null` marca um salto. */
function visiblePages(page: number, totalPages: number) {
  const pages: (number | null)[] = [];
  for (let n = 1; n <= totalPages; n++) {
    if (totalPages <= 7 || n === 1 || n === totalPages || Math.abs(n - page) <= 1) pages.push(n);
    else if (pages.at(-1) !== null) pages.push(null);
  }
  return pages;
}

export function Pagination({ page, pageSize, total, totalPages, onChange }: PaginationProps) {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <footer className="flex h-[71px] items-center justify-between px-6">
      <p className="text-sm/5 text-gray-700">
        <span className="font-medium">{first}</span> a <span className="font-medium">{last}</span> |{" "}
        <span className="font-medium">{total}</span> {total === 1 ? "resultado" : "resultados"}
      </p>
      <nav aria-label="Paginação" className="flex items-center gap-2">
        <Button variant="pagination" size="icon" aria-label="Página anterior" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft />
        </Button>
        {visiblePages(page, totalPages).map((n, index) =>
          n === null ? (
            <span key={`gap-${index}`} className="text-gray-500">…</span>
          ) : (
            <Button key={n} variant="pagination" size="icon" aria-current={n === page ? "page" : undefined} onClick={() => onChange(n)}>
              {n}
            </Button>
          ),
        )}
        <Button variant="pagination" size="icon" aria-label="Próxima página" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          <ChevronRight />
        </Button>
      </nav>
    </footer>
  );
}
