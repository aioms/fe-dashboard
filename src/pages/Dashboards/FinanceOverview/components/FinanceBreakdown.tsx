import { useEffect } from "react";
import { X } from "lucide-react";
import type { FinanceOverviewResponse } from "types/financeOverview";
import { formatFinanceDate, formatFinanceVnd } from "helpers/financeOverview";
import type { FinanceBreakdownSection } from "../types";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

import FinanceExpenseBreakdown from "./FinanceExpenseBreakdown";

interface FinanceBreakdownProps {
  report: FinanceOverviewResponse;
  section: FinanceBreakdownSection;
  onClose: () => void;
}

const SOURCE_TRANSLATION_KEYS = {
  orders: "financeOverview.sourceOrders",
  debtReceipts: "financeOverview.sourceDebtReceipts",
  dmsg: "financeOverview.sourceDmsg",
} as const;

export default function FinanceBreakdown({
  report,
  section,
  onClose,
}: FinanceBreakdownProps) {
  const t = useFinanceOverviewTranslation();
  const titleKey = section === "revenue"
    ? "financeOverview.breakdownRevenue"
    : section === "grossProfit"
    ? "financeOverview.breakdownGrossProfit"
    : "financeOverview.breakdownExpenses";

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <section
      aria-labelledby="finance-breakdown-title"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zink-600 dark:bg-zink-700 md:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2
            id="finance-breakdown-title"
            className="m-0 text-lg font-semibold text-slate-900 dark:text-zink-50"
          >
            {t(titleKey)}
          </h2>
          <p className="mt-1 mb-0 text-sm text-slate-500 dark:text-zink-300">
            {t("financeOverview.periodSummary", {
              startDate: formatFinanceDate(report.period.startDate),
              endDate: formatFinanceDate(report.period.endDate),
              segment: t(`financeOverview.${report.filters.segment}`),
            })}
          </p>
          {report.filters.customerName && (
            <p className="mb-0 mt-1 text-sm text-slate-500 dark:text-zink-300">
              {t("financeOverview.customerNameSummary", {
                name: report.filters.customerName,
              })}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label={t("financeOverview.close")}
          onClick={onClose}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 dark:text-zink-200 dark:hover:bg-zink-600"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      {section === "expenses"
        ? <FinanceExpenseBreakdown report={report} />
        : <SourceBreakdown report={report} section={section} />}
    </section>
  );
}

function SourceBreakdown({
  report,
  section,
}: {
  report: FinanceOverviewResponse;
  section: "revenue" | "grossProfit";
}) {
  const t = useFinanceOverviewTranslation();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-500 dark:border-zink-600 dark:text-zink-300">
            <th className="pb-3 pr-4 font-medium">{t("financeOverview.category")}</th>
            <th className="pb-3 px-4 text-right font-medium">{t("financeOverview.revenue")}</th>
            {section === "grossProfit" && (
              <>
                <th className="pb-3 px-4 text-right font-medium">{t("financeOverview.cost")}</th>
                <th className="pb-3 pl-4 text-right font-medium">{t("financeOverview.grossProfit")}</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {Object.entries(report.sources).map(([source, value]) => (
            <tr key={source} className="border-b border-slate-100 last:border-0 dark:border-zink-600/70">
              <th scope="row" className="py-3 pr-4 text-left font-medium text-slate-800 dark:text-zink-100">
                {t(SOURCE_TRANSLATION_KEYS[source as keyof typeof SOURCE_TRANSLATION_KEYS])}
              </th>
              <td className="py-3 px-4 text-right tabular-nums text-slate-700 dark:text-zink-200">
                {formatFinanceVnd(value.revenue)}
              </td>
              {section === "grossProfit" && (
                <>
                  <td className="py-3 px-4 text-right tabular-nums text-slate-700 dark:text-zink-200">
                    {formatFinanceVnd(value.cost)}
                  </td>
                  <td className="py-3 pl-4 text-right tabular-nums font-semibold text-slate-900 dark:text-zink-50">
                    {formatFinanceVnd(value.grossProfit)}
                  </td>
                </>
              )}
            </tr>
          ))}
          <tr className="font-semibold text-slate-950 dark:text-zink-50">
            <th scope="row" className="py-3 pr-4 text-left">{t("financeOverview.amount")}</th>
            <td className="py-3 px-4 text-right tabular-nums">
              {formatFinanceVnd(report.metrics.revenue.amount)}
            </td>
            {section === "grossProfit" && (
              <>
                <td className="py-3 px-4 text-right tabular-nums">
                  {formatFinanceVnd(sumSourceCosts(report))}
                </td>
                <td className="py-3 pl-4 text-right tabular-nums">
                  {formatFinanceVnd(report.metrics.grossProfit.amount)}
                </td>
              </>
            )}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function sumSourceCosts(report: FinanceOverviewResponse): number | null {
  const costs = Object.values(report.sources).map((source) => source.cost);
  if (costs.some((cost) => cost === null)) return null;
  return costs.reduce<number>((sum, cost) => sum + (cost ?? 0), 0);
}
