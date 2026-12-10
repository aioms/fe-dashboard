import { ChevronLeft, ChevronRight } from "lucide-react";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

interface FinancePaginationProps {
  label: string;
  page: number;
  totalPages: number;
  firstItem: number;
  lastItem: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

const buttonClass = "inline-flex min-h-11 items-center justify-center gap-1 rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 disabled:pointer-events-none disabled:opacity-50 dark:border-zink-500 dark:text-zink-100 dark:hover:bg-zink-600";

export default function FinancePagination({
  label,
  page,
  totalPages,
  firstItem,
  lastItem,
  totalItems,
  onPageChange,
}: FinancePaginationProps) {
  const t = useFinanceOverviewTranslation();
  if (totalPages < 2) return null;

  return (
    <nav
      aria-label={t("financeOverview.paginationLabel", { label })}
      className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-zink-600"
    >
      <p role="status" className="m-0 text-sm tabular-nums text-slate-600 dark:text-zink-200">
        {t("financeOverview.paginationRange", { firstItem, lastItem, totalItems })}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={buttonClass} disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft aria-hidden="true" className="size-4" />
          {t("financeOverview.previousPage")}
        </button>
        <span className="whitespace-nowrap text-sm tabular-nums text-slate-600 dark:text-zink-200">
          {t("financeOverview.pageNumber", { page, totalPages })}
        </span>
        <button type="button" className={buttonClass} disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>
          {t("financeOverview.nextPage")}
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </nav>
  );
}
