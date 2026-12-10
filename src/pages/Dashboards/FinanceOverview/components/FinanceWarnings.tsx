import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import type { FinanceOverviewWarning } from "types/financeOverview";
import {
  financeEstimatedWarningTranslationKey,
  financeWarningTranslationKey,
  formatFinanceDate,
} from "helpers/financeOverview";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";
import { useFinancePagination } from "../hooks/useFinancePagination";
import FinancePagination from "./FinancePagination";
import FinanceWarningDetails from "./FinanceWarningDetails";

interface FinanceWarningsProps {
  warnings: FinanceOverviewWarning[];
}

export default function FinanceWarnings({ warnings }: FinanceWarningsProps) {
  const t = useFinanceOverviewTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const hasUnreconciledReceipts = warnings.some((warning) =>
    warning.code === "unreconciled_receipt"
  );
  const detailWarnings = warnings.filter((warning) => {
    if (warning.code === "estimated_cost") return Boolean(warning.orderCode);
    if (warning.code === "unreconciled_receipt") return Boolean(warning.startDate);
    return true;
  });
  const { visibleItems, pagination } = useFinancePagination(detailWarnings, 5);
  const estimatedSources = Array.from(new Set(warnings
    .filter((warning) => warning.code === "estimated_cost")
    .map((warning) => warning.source)));
  if (warnings.length === 0) return null;

  return (
    <aside
      aria-labelledby="finance-report-notes"
      className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950 dark:border-amber-900 dark:bg-amber-950/25 dark:text-amber-100"
    >
      <h2 id="finance-report-notes" className="m-0 flex items-center gap-2 text-sm font-semibold">
        <AlertTriangle aria-hidden="true" className="size-4" />
        {t("financeOverview.warning")}
      </h2>
      {hasUnreconciledReceipts && (
        <p className="mb-0 mt-2 max-w-4xl text-sm leading-6">
          {t("financeOverview.warningUnreconciledReceipt")}
        </p>
      )}
      {estimatedSources.map((source) => (
        <p
          key={source ?? "generic"}
          className="mb-0 mt-2 max-w-4xl rounded-md bg-amber-100/70 px-3 py-2 text-sm leading-6 dark:bg-amber-900/30"
        >
          {t(financeEstimatedWarningTranslationKey(source))}
        </p>
      ))}
      {detailWarnings.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls="finance-warning-details"
            onClick={() => setIsExpanded((expanded) => !expanded)}
            className="mt-3 inline-flex min-h-10 items-center rounded-md border border-amber-300 bg-white px-3 py-2 text-sm font-medium text-amber-950 hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:border-amber-800 dark:bg-zink-900 dark:text-amber-100 dark:hover:bg-amber-900/40"
          >
            {isExpanded
              ? t("financeOverview.warningCollapse")
              : t("financeOverview.warningExpand", { count: detailWarnings.length })}
          </button>
          <div id="finance-warning-details" hidden={!isExpanded}>
            {isExpanded && (
          <>
            <ul className="mb-0 mt-2 space-y-3 pl-0 text-sm">
              {visibleItems.map((warning, index) => (
                <li key={`${warning.code}-${warning.source ?? "all"}-${warning.orderCode ?? warning.startDate ?? ""}-${index}`}>
                  {warning.orderCode
                    ? <FinanceWarningDetails warning={warning} />
                    : (
                      <>
                        {warning.code === "unreconciled_receipt"
                          ? t("financeOverview.warningUnreconciledReceiptExport")
                          : t(financeWarningTranslationKey(warning.code, warning.source))}
                        {warning.bucketStartDate && warning.bucketEndDate && (
                          <span>{` · ${t("financeOverview.warningBucket", {
                            startDate: formatFinanceDate(warning.bucketStartDate),
                            endDate: formatFinanceDate(warning.bucketEndDate),
                          })}`}</span>
                        )}
                        {warning.code === "unreconciled_receipt" &&
                          !warning.bucketStartDate && warning.startDate && warning.endDate && (
                          <span>{` · ${t("financeOverview.warningPeriod", {
                            startDate: formatFinanceDate(warning.startDate),
                            endDate: formatFinanceDate(warning.endDate),
                          })}`}</span>
                        )}
                        {warning.source && (
                          <span className="text-amber-800 dark:text-amber-200">
                            {` · ${t(`financeOverview.source${warning.source[0].toUpperCase()}${warning.source.slice(1)}`)}`}
                          </span>
                        )}
                      </>
                    )}
                </li>
              ))}
            </ul>
            <FinancePagination label={t("financeOverview.warning")} {...pagination} />
          </>
        )}
          </div>
        </>
      )}
    </aside>
  );
}
