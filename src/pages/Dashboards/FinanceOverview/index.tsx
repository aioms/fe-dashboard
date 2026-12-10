import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import BreadCrumb from "Common/BreadCrumb";
import type { RootState } from "slices";
import { getFinanceOverviewThunk } from "slices/financeOverview/thunk";
import { selectFinanceOverview } from "slices/financeOverview/selectors";
import { serializeFinanceOverviewFilters } from "slices/financeOverview/reducer";
import FinanceBreakdown from "./components/FinanceBreakdown";
import FinanceComposition from "./components/FinanceComposition";
import FinanceExportMenu from "./components/FinanceExportMenu";
import FinanceFilters from "./components/FinanceFilters";
import FinanceKpiGrid from "./components/FinanceKpiGrid";
import FinancePrintReport from "./components/FinancePrintReport";
import FinanceReportStatus from "./components/FinanceReportStatus";
import FinanceTrend from "./components/FinanceTrend";
import FinanceWarnings from "./components/FinanceWarnings";
import type { FinanceOverviewFilters } from "types/financeOverview";
import type { FinanceBreakdownSection, FinanceFilterDraft } from "./types";
import { toFinanceOverviewFilters } from "./types";
import {
  financeGroupTranslationKey,
  formatFinanceDate,
  formatFinanceDateTime,
} from "helpers/financeOverview";
import { useFinanceOverviewTranslation } from "./hooks/useFinanceOverviewTranslation";

type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;

const INITIAL_FILTERS: FinanceFilterDraft = {
  preset: "month",
  segment: "all",
};

export default function FinanceOverviewPage() {
  const t = useFinanceOverviewTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const reportState = useSelector(selectFinanceOverview);
  const [draft, setDraft] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<FinanceOverviewFilters>(
    toFinanceOverviewFilters(INITIAL_FILTERS),
  );
  const [activeBreakdown, setActiveBreakdown] = useState<FinanceBreakdownSection | null>(null);
  const [reloadSequence, setReloadSequence] = useState(0);
  const detailTrigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const request = dispatch(getFinanceOverviewThunk(appliedFilters));
    return () => request.abort();
  }, [appliedFilters, dispatch, reloadSequence]);

  const appliedFilterKey = useMemo(
    () => serializeFinanceOverviewFilters(appliedFilters),
    [appliedFilters],
  );
  const isReportCurrent = reportState.filterKey === appliedFilterKey;
  const report = isReportCurrent && reportState.status === "succeeded"
    ? reportState.report
    : null;
  const requestStatus = isReportCurrent && reportState.status === "failed"
    ? "failed"
    : "loading";

  useEffect(() => {
    if (activeBreakdown === "expenses" && report?.expenseCategories === null) {
      setActiveBreakdown(null);
    }
  }, [activeBreakdown, report]);

  const applyFilters = useCallback(() => {
    setAppliedFilters(toFinanceOverviewFilters(draft));
    setActiveBreakdown(null);
  }, [draft]);

  const closeBreakdown = useCallback(() => {
    setActiveBreakdown(null);
    window.requestAnimationFrame(() => detailTrigger.current?.focus());
  }, []);

  const periodLabel = useMemo(() => {
    if (!report) return "";
    const customer = report.filters.customerName
      ? ` · ${t("financeOverview.customerNameSummary", {
        name: report.filters.customerName,
      })}`
      : "";
    return `${t("financeOverview.periodSummary", {
      startDate: formatFinanceDate(report.period.startDate),
      endDate: formatFinanceDate(report.period.endDate),
      segment: t(`financeOverview.${report.filters.segment}`),
    })}${customer}`;
  }, [report, t]);

  const retry = () => setReloadSequence((sequence) => sequence + 1);

  return (
    <div lang="vi" className="page-content min-h-screen pb-10">
      <div className="container-fluid space-y-5">
        <BreadCrumb title={t("financeOverview.title")} pageTitle={t("financeOverview.pageTitle")} />

        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-custom-700 dark:text-custom-300">
              {t("financeOverview.pageTitle")}
            </p>
            <h1 className="m-0 text-2xl font-bold tracking-tight text-slate-950 dark:text-zink-50 md:text-3xl">
              {t("financeOverview.title")}
            </h1>
            {report && (
              <p className="mb-0 mt-2 text-sm text-slate-600 dark:text-zink-300">{periodLabel}</p>
            )}
          </div>
          <FinanceExportMenu report={report} disabled={reportState.status !== "succeeded"} />
        </header>

        <div id="finance-filters">
          <FinanceFilters draft={draft} onDraftChange={setDraft} onApply={applyFilters} />
        </div>

        {!report && <FinanceReportStatus status={requestStatus} onRetry={retry} />}

        {report && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500 dark:text-zink-300">
              <p className="m-0">{t("financeOverview.comparison", {
                startDate: formatFinanceDate(report.comparisonPeriod.startDate),
                endDate: formatFinanceDate(report.comparisonPeriod.endDate),
              })}</p>
              <p className="m-0">{t("financeOverview.asOf", { date: formatFinanceDateTime(report.asOf, report.timezone) })}</p>
              <p className="m-0">{t("financeOverview.chartGroupingSummary", {
                grouping: t(financeGroupTranslationKey(report.filters.groupBy)),
              })}</p>
            </div>

            {!report.hasActivity && (
              <section className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-6 text-center dark:border-zink-500 dark:bg-zink-700">
                <h2 className="m-0 text-base font-semibold text-slate-900 dark:text-zink-50">
                  {t("financeOverview.noActivityTitle")}
                </h2>
                <p className="mb-3 mt-1 text-sm text-slate-600 dark:text-zink-300">
                  {t("financeOverview.noActivityDescription")}
                </p>
                <button
                  type="button"
                  onClick={() => document.getElementById("finance-preset")?.focus()}
                  className="min-h-10 rounded-md px-3 text-sm font-semibold text-custom-700 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 dark:text-custom-300"
                >
                  {t("financeOverview.changeFilters")}
                </button>
              </section>
            )}

            <FinanceWarnings warnings={report.warnings} />
            <FinanceKpiGrid
              report={report}
              onOpenBreakdown={(section, target) => {
                detailTrigger.current = target;
                setActiveBreakdown(section);
              }}
            />
            {activeBreakdown && !(
              activeBreakdown === "expenses" && report.expenseCategories === null
            ) && (
              <FinanceBreakdown
                report={report}
                section={activeBreakdown}
                onClose={closeBreakdown}
              />
            )}
            <FinanceTrend report={report} />
            <FinanceComposition report={report} />
            <FinancePrintReport report={report} />
          </>
        )}
      </div>
    </div>
  );
}
