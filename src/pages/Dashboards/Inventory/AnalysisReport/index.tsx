import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { Package, PackageMinus, PackagePlus, PackageSearch } from "lucide-react";
import BreadCrumb from "Common/BreadCrumb";
import type { RootState } from "slices";
import { fetchInventoryAnalysisReportThunk } from "slices/inventoryAnalysis/thunk";
import { selectInventoryAnalysisReport } from "slices/inventoryAnalysis/selectors";
import { serializeInventoryAnalysisFilterKey } from "slices/inventoryAnalysis/reducer";
import type { InventoryAnalysisMetric, InventoryAnalysisQuery } from "types/inventoryAnalysis";
import { formatMoneyWithVND } from "helpers/utils";
import { MetricsCard } from "./components/MetricsCard";
import ImportStatistical from "./components/ImportStatistical";
import InventoryStatistical from "./components/InventoryStatistical";
import InventoryTurnover from "./components/InventoryTurnOver";
import TopInventory from "./components/TopInventory";
import DeadProductInventory from "./components/DeadProductInventory";
import OutOfStockProducts from "./components/OutOfStockProducts";
import InventoryAnalysisStatus from "./components/InventoryAnalysisStatus";
import useInventoryAnalysisTranslation from "./useInventoryAnalysisTranslation";

type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;

function Metric({
  title,
  metric,
  icon,
  metricKey,
  formatValue,
}: {
  title: string;
  metric: InventoryAnalysisMetric;
  icon: React.ReactNode;
  metricKey: string;
  formatValue: (value: number) => string;
}) {
  const { t } = useInventoryAnalysisTranslation();
  const percentage = metric.changePct;
  const trend = percentage === null || percentage === 0 ? "flat" : percentage > 0 ? "up" : "down";
  const chartData = metric.series.map((point) => ({ x: point.date, y: point.value }));
  const hasIncompleteSeries = metric.series.some((point) => point.status === "insufficient_data" || point.value === null);
  const statusMessage = metric.status === "insufficient_data"
    ? t("inventoryAnalysis.insufficientData")
    : hasIncompleteSeries ? t("inventoryAnalysis.chartHasGaps") : undefined;
  return (
    <MetricsCard
      title={title}
      value={metric.value === null ? "—" : formatValue(metric.value)}
      icon={icon}
      percentage={percentage === null ? null : Math.abs(percentage)}
      trend={trend}
      chartData={chartData}
      metric={metricKey}
      statusMessage={statusMessage}
    />
  );
}

export default function AnalysisReport() {
  const { t } = useInventoryAnalysisTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const summaryState = useSelector(selectInventoryAnalysisReport("summary"));
  const [draft, setDraft] = useState({ startDate: "", endDate: "" });
  const [appliedFilters, setAppliedFilters] = useState<InventoryAnalysisQuery>({});
  const [filterError, setFilterError] = useState<string | null>(null);
  const [reloadSequence, setReloadSequence] = useState(0);

  useEffect(() => {
    const request = dispatch(fetchInventoryAnalysisReportThunk({ report: "summary", query: appliedFilters }));
    return () => request.abort();
  }, [appliedFilters, dispatch, reloadSequence]);

  const appliedKey = useMemo(
    () => serializeInventoryAnalysisFilterKey("summary", appliedFilters),
    [appliedFilters],
  );
  const isCurrent = summaryState.filterKey === appliedKey;
  const requestStatus = isCurrent && summaryState.status === "failed"
    ? "failed"
    : isCurrent && summaryState.status === "succeeded" ? "succeeded" : "loading";
  const report = requestStatus === "succeeded" ? summaryState.data?.data : null;

  const applyFilters = () => {
    const { startDate, endDate } = draft;
    if (!startDate && !endDate) {
      setFilterError(null);
      setAppliedFilters({});
      return;
    }
    if (!startDate || !endDate) {
      setFilterError(t("inventoryAnalysis.bothDatesRequired"));
      return;
    }
    if (startDate > endDate) {
      setFilterError(t("inventoryAnalysis.endBeforeStart"));
      return;
    }
    const dayCount = (Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86_400_000 + 1;
    if (dayCount > 366) {
      setFilterError(t("inventoryAnalysis.dateRangeTooLong"));
      return;
    }
    setFilterError(null);
    setAppliedFilters({ startDate, endDate });
  };

  const periodFilters = useMemo<InventoryAnalysisQuery>(() => ({
    startDate: appliedFilters.startDate,
    endDate: appliedFilters.endDate,
  }), [appliedFilters.endDate, appliedFilters.startDate]);

  return (
    <div lang="vi" className="page-content min-h-screen pb-10">
      <div className="container-fluid space-y-5">
        <BreadCrumb title={t("inventoryAnalysis.title")} pageTitle={t("inventoryAnalysis.pageTitle")} />
        <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-custom-700 dark:text-custom-300">{t("inventoryAnalysis.pageTitle")}</p>
            <h1 className="m-0 text-2xl font-bold tracking-tight text-slate-950 dark:text-zink-50 md:text-3xl">{t("inventoryAnalysis.title")}</h1>
            {report && (
              <p className="mb-0 mt-2 text-sm text-slate-600 dark:text-zink-300">
                {t("inventoryAnalysis.appliedRange", { start: report.period.startDate, end: report.period.endDate })}
                {" · "}{t("inventoryAnalysis.asOf", { date: new Date(report.asOf).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) })}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="flex min-w-40 flex-col gap-1 text-sm font-medium">
              {t("inventoryAnalysis.startDate")}
              <input type="date" max={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date())} value={draft.startDate} onChange={(event) => setDraft((current) => ({ ...current, startDate: event.target.value }))} className="form-input min-h-10 border-slate-200 focus:border-custom-500 dark:border-zink-500 dark:bg-zink-700 dark:text-zink-100 dark:focus:border-custom-800 dark:[color-scheme:dark]" />
            </label>
            <label className="flex min-w-40 flex-col gap-1 text-sm font-medium">
              {t("inventoryAnalysis.endDate")}
              <input type="date" max={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date())} value={draft.endDate} onChange={(event) => setDraft((current) => ({ ...current, endDate: event.target.value }))} className="form-input min-h-10 border-slate-200 focus:border-custom-500 dark:border-zink-500 dark:bg-zink-700 dark:text-zink-100 dark:focus:border-custom-800 dark:[color-scheme:dark]" />
            </label>
            <button type="button" onClick={applyFilters} className="min-h-10 rounded-md bg-custom-500 px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500">
              {t("inventoryAnalysis.apply")}
            </button>
          </div>
        </header>
        {filterError && <p role="alert" className="m-0 text-sm text-red-600 dark:text-red-300">{filterError}</p>}
        {!report && (
          <section className="card"><div className="card-body">
            <InventoryAnalysisStatus status={requestStatus} onRetry={() => setReloadSequence((value) => value + 1)} />
          </div></section>
        )}
        {report && (
          <>
            <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-500 dark:text-zink-300">
              <p className="m-0">{t("inventoryAnalysis.comparisonRange", { start: report.comparisonPeriod.startDate, end: report.comparisonPeriod.endDate })}</p>
              <p className="m-0">{t("inventoryAnalysis.stockIsCurrent")}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Metric title={t("inventoryAnalysis.totalStock")} metric={report.stockQuantity} icon={<Package className="size-5 text-custom-500" />} metricKey="totalInventory" formatValue={(value) => value.toLocaleString("vi-VN")} />
              <Metric title={t("inventoryAnalysis.stockValue")} metric={report.stockValueVnd} icon={<PackageSearch className="size-5 text-custom-500" />} metricKey="totalValue" formatValue={(value) => formatMoneyWithVND(value)} />
              <Metric title={t("inventoryAnalysis.importedQuantity")} metric={report.importedQuantity} icon={<PackagePlus className="size-5 text-custom-500" />} metricKey="newArrivals" formatValue={(value) => value.toLocaleString("vi-VN")} />
              <Metric title={t("inventoryAnalysis.returnedQuantity")} metric={report.returnedQuantity} icon={<PackageMinus className="size-5 text-custom-500" />} metricKey="returns" formatValue={(value) => value.toLocaleString("vi-VN")} />
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="min-w-0 space-y-4">
                <ImportStatistical periodFilters={periodFilters} />
                <InventoryTurnover periodFilters={periodFilters} />
                <DeadProductInventory />
              </div>
              <div className="min-w-0 space-y-4">
                <InventoryStatistical />
                <OutOfStockProducts />
                <TopInventory />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
