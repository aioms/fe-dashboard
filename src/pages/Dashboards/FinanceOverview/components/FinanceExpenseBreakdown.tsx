import type { FinanceOverviewResponse } from "types/financeOverview";
import { formatFinanceVnd } from "helpers/financeOverview";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";
import { useFinancePagination } from "../hooks/useFinancePagination";
import FinancePagination from "./FinancePagination";

export default function FinanceExpenseBreakdown({ report }: { report: FinanceOverviewResponse }) {
  const t = useFinanceOverviewTranslation();
  const { visibleItems, pagination } = useFinancePagination(report.expenseCategories ?? []);
  const label = t("financeOverview.breakdownExpenses");
  return (
    <>
      <div className="overflow-x-auto focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-custom-500" role="region" aria-label={label} tabIndex={0}>
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500 dark:border-zink-600 dark:text-zink-300">
              <th className="pb-3 pr-4 font-medium">{t("financeOverview.category")}</th>
              <th className="pb-3 px-4 text-right font-medium">{t("financeOverview.amount")}</th>
              <th className="pb-3 pl-4 text-right font-medium">{t("financeOverview.operatingExpense")}</th>
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((category) => (
              <tr key={`${category.expenseType}-${category.customName ?? ""}`} className="border-b border-slate-100 last:border-0 dark:border-zink-600/70">
                <th scope="row" className="py-3 pr-4 text-left font-medium text-slate-800 dark:text-zink-100">
                  {category.customName || t(`financeOverview.expense.${category.expenseType}`, {
                    defaultValue: category.expenseType === "other"
                      ? t("financeOverview.customOther")
                      : category.expenseType,
                  })}
                </th>
                <td className="py-3 px-4 text-right tabular-nums text-slate-700 dark:text-zink-200">
                  {formatFinanceVnd(category.amount)}
                </td>
                <td className="py-3 pl-4 text-right text-slate-600 dark:text-zink-300">
                  {category.includedInOperatingExpense
                    ? t("financeOverview.included")
                    : t("financeOverview.excluded")}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {report.operatingExpense && (
              <>
                <tr className="border-t border-slate-200 dark:border-zink-600">
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-slate-800 dark:text-zink-100">
                    {t("financeOverview.supplierPayments")}
                  </th>
                  <td className="py-3 px-4 text-right tabular-nums text-slate-700 dark:text-zink-200">
                    {formatFinanceVnd(report.operatingExpense.supplierPayments)}
                  </td>
                  <td className="py-3 pl-4 text-right">−</td>
                </tr>
                <tr>
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-slate-800 dark:text-zink-100">
                    {t("financeOverview.invoiceFees")}
                  </th>
                  <td className="py-3 px-4 text-right tabular-nums text-slate-700 dark:text-zink-200">
                    {formatFinanceVnd(report.operatingExpense.dmsgInvoiceFees)}
                  </td>
                  <td className="py-3 pl-4 text-right">{t("financeOverview.included")}</td>
                </tr>
                <tr className="font-semibold text-slate-950 dark:text-zink-50">
                  <th scope="row" className="py-3 pr-4 text-left">{t("financeOverview.operatingExpense")}</th>
                  <td className="py-3 px-4 text-right tabular-nums">
                    {formatFinanceVnd(report.operatingExpense.amount)}
                  </td>
                  <td className="py-3 pl-4 text-right">{t("financeOverview.included")}</td>
                </tr>
              </>
            )}
          </tfoot>
        </table>
      </div>
      <FinancePagination label={label} {...pagination} />
    </>
  );
}
