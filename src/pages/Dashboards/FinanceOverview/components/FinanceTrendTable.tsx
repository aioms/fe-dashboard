import type { FinanceOverviewSeriesBucket } from "types/financeOverview";
import { formatFinanceDateRange, formatFinanceVnd } from "helpers/financeOverview";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";
import { useFinancePagination } from "../hooks/useFinancePagination";
import FinancePagination from "./FinancePagination";

interface FinanceTrendTableProps {
  buckets: FinanceOverviewSeriesBucket[];
}

export default function FinanceTrendTable({ buckets }: FinanceTrendTableProps) {
  const t = useFinanceOverviewTranslation();
  const { visibleItems, pagination } = useFinancePagination(buckets);
  const label = t("financeOverview.tableAlternative");
  if (buckets.length === 0) return null;

  return (
    <div className="mt-6">
      <div className="overflow-x-auto rounded-md border border-slate-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-custom-500 dark:border-zink-600" role="region" aria-label={label} tabIndex={0}>
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="bg-slate-50 text-left text-slate-600 dark:bg-zink-600 dark:text-zink-100">
              <th scope="col" className="px-3 py-3 font-semibold">{t("financeOverview.periodColumn")}</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">{t("financeOverview.revenueSeries")}</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">{t("financeOverview.expensesSeries")}</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">{t("financeOverview.netProfitSeries")}</th>
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((bucket) => (
              <tr key={`${bucket.startDate}-${bucket.endDate}`} className="border-t border-slate-100 dark:border-zink-600/70">
                <th scope="row" className="px-3 py-3 text-left font-medium text-slate-800 dark:text-zink-100">
                  {formatFinanceDateRange(bucket.startDate, bucket.endDate)}
                  {bucket.isPartial && (
                    <span className="ml-2 text-xs font-normal text-slate-500 dark:text-zink-300">
                      {t("financeOverview.partial")}
                    </span>
                  )}
                </th>
                <td className="px-3 py-3 text-right tabular-nums text-slate-700 dark:text-zink-200">
                  {formatFinanceVnd(bucket.revenue)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-700 dark:text-zink-200">
                  {formatFinanceVnd(bucket.expenses)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums font-medium text-slate-900 dark:text-zink-50">
                  {formatFinanceVnd(bucket.netProfit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <FinancePagination label={label} {...pagination} />
    </div>
  );
}
