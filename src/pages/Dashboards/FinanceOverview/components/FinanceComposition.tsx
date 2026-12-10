import type { FinanceOverviewResponse } from "types/financeOverview";
import { formatFinancePercent, formatFinanceVnd } from "helpers/financeOverview";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";
import { useFinancePagination } from "../hooks/useFinancePagination";
import FinancePagination from "./FinancePagination";

interface FinanceCompositionProps {
  report: FinanceOverviewResponse;
}

export default function FinanceComposition({ report }: FinanceCompositionProps) {
  const t = useFinanceOverviewTranslation();
  const revenueItems = Object.entries(report.sources).map(([source, value]) => ({
    id: source,
    label: t(`financeOverview.source${source[0].toUpperCase()}${source.slice(1)}`),
    amount: value.revenue,
  }));
  const expenseItems = report.expenseCategories?.map((category) => ({
    id: JSON.stringify([category.expenseType, category.customName]),
    label: category.customName || t(`financeOverview.expense.${category.expenseType}`, {
      defaultValue: category.expenseType === "other"
        ? t("financeOverview.customOther")
        : category.expenseType,
    }),
    amount: category.amount,
  })) ?? null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zink-600 dark:bg-zink-700 md:p-6">
      <h2 className="m-0 text-lg font-semibold text-slate-900 dark:text-zink-50">
        {t("financeOverview.compositionTitle")}
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <CompositionList
          title={t("financeOverview.revenueComposition")}
          items={revenueItems}
          total={report.metrics.revenue.amount}
          emptyLabel={t("financeOverview.noActivityDescription")}
        />
        {expenseItems === null
          ? <NotApplicable message={t("financeOverview.expensesNotApplicable")} />
          : (
            <CompositionList
              title={t("financeOverview.expenseComposition")}
              items={expenseItems}
              total={report.metrics.expenses.amount}
              emptyLabel={t("financeOverview.noActivityDescription")}
            />
          )}
      </div>
      {report.operatingExpense && (
        <p className="mt-5 mb-0 border-t border-slate-100 pt-4 text-sm text-slate-600 dark:border-zink-600 dark:text-zink-200">
          {t("financeOverview.invoiceFees")}: {formatFinanceVnd(
            report.operatingExpense.dmsgInvoiceFees,
          )}
        </p>
      )}
    </section>
  );
}

function CompositionList({
  title,
  items,
  total,
  emptyLabel,
}: {
  title: string;
  items: Array<{ id: string; label: string; amount: number }>;
  total: number | null;
  emptyLabel: string;
}) {
  const t = useFinanceOverviewTranslation();
  const { visibleItems, pagination } = useFinancePagination(items);
  const canShowShare = total !== null && total > 0 &&
    items.every((item) => item.amount >= 0);

  return (
    <div className="min-w-0">
      <h3 className="m-0 text-sm font-semibold text-slate-800 dark:text-zink-100">{title}</h3>
      {items.length === 0
        ? <p className="mt-3 mb-0 text-sm text-slate-500 dark:text-zink-300">{emptyLabel}</p>
        : (
          <div className="mt-4 space-y-4">
            {visibleItems.map((item) => {
              const share = canShowShare && total !== null
                ? item.amount / total * 100
                : null;
              return (
                <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2">
                  <span className="break-words text-sm text-slate-700 dark:text-zink-200">{item.label}</span>
                  <span className="text-right text-sm font-medium tabular-nums text-slate-900 dark:text-zink-50">
                    {formatFinanceVnd(item.amount)}
                  </span>
                  <div className="col-span-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-zink-600">
                    <div
                      aria-hidden="true"
                      className="h-full rounded-full bg-custom-500 transition-[width] duration-200"
                      style={{ width: `${share ?? 0}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-xs text-slate-500 dark:text-zink-300">
                    {share === null
                      ? t("financeOverview.shareUnavailable")
                      : formatFinancePercent(share)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      <FinancePagination label={title} {...pagination} />
    </div>
  );
}

function NotApplicable({ message }: { message: string }) {
  const t = useFinanceOverviewTranslation();
  return (
    <div>
      <h3 className="m-0 text-sm font-semibold text-slate-800 dark:text-zink-100">
        {t("financeOverview.expenseComposition")}
      </h3>
      <p className="mt-3 mb-0 text-sm text-slate-500 dark:text-zink-300">{message}</p>
    </div>
  );
}
