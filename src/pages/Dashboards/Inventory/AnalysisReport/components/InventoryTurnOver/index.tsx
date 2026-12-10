import { useEffect, useMemo, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { useDispatch, useSelector } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "slices";
import { fetchInventoryAnalysisReportThunk } from "slices/inventoryAnalysis/thunk";
import { selectInventoryAnalysisReport } from "slices/inventoryAnalysis/selectors";
import { serializeInventoryAnalysisFilterKey } from "slices/inventoryAnalysis/reducer";
import type { InventoryAnalysisQuery } from "types/inventoryAnalysis";
import { formatProductCode } from "helpers/utils";
import InventoryAnalysisStatus from "../InventoryAnalysisStatus";
import useInventoryAnalysisTranslation from "../../useInventoryAnalysisTranslation";
import useInventoryAnalysisDarkMode from "../../useInventoryAnalysisDarkMode";

type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;
const PAGE_SIZE = 10;

export default function InventoryTurnover({ periodFilters }: { periodFilters: InventoryAnalysisQuery }) {
  const { t } = useInventoryAnalysisTranslation();
  const isDark = useInventoryAnalysisDarkMode();
  const dispatch = useDispatch<AppDispatch>();
  const reportState = useSelector(selectInventoryAnalysisReport("turnover"));
  const [page, setPage] = useState(1);
  const query = useMemo<InventoryAnalysisQuery>(() => ({ ...periodFilters, page, limit: PAGE_SIZE }), [page, periodFilters]);

  useEffect(() => {
    const request = dispatch(fetchInventoryAnalysisReportThunk({ report: "turnover", query }));
    return () => request.abort();
  }, [dispatch, query]);

  useEffect(() => setPage(1), [periodFilters.startDate, periodFilters.endDate]);

  const filterKey = serializeInventoryAnalysisFilterKey("turnover", query);
  const status = reportState.filterKey === filterKey && reportState.status === "failed"
    ? "failed"
    : reportState.filterKey === filterKey && reportState.status === "succeeded" ? "succeeded" : "loading";
  const rows = status === "succeeded" ? reportState.data?.data ?? [] : [];
  const pagination = status === "succeeded" ? reportState.data?.metadata : undefined;
  const chartRows = rows.filter((row) => row.status === "known" && row.turnover !== null);
  const chartOptions = useMemo(() => ({
    chart: { type: "bar" as const, toolbar: { show: false }, background: "transparent", foreColor: isDark ? "#CBD5E1" : "#475569" },
    plotOptions: { bar: { horizontal: true, barHeight: "70%" } },
    dataLabels: { enabled: true, formatter: (value: number) => `${value.toFixed(2)}×` },
    xaxis: { categories: chartRows.map((row) => `${formatProductCode(row.productCode) || "—"} · ${row.productName}`), labels: { style: { colors: isDark ? "#CBD5E1" : "#64748B" } }, title: { text: t("inventoryAnalysis.turnover") } },
    yaxis: { labels: { style: { colors: isDark ? "#CBD5E1" : "#64748B" } } },
    grid: { borderColor: isDark ? "#334155" : "#E2E8F0" },
    theme: { mode: isDark ? "dark" as const : "light" as const },
    tooltip: { y: { formatter: (value: number) => `${value.toFixed(2)}×` }, theme: isDark ? "dark" as const : "light" as const },
    colors: ["#3B82F6"],
  }), [chartRows, isDark, t]);

  return (
    <section className="card min-w-0">
      <div className="card-body">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="m-0 text-base font-semibold text-slate-900 dark:text-zink-50">{t("inventoryAnalysis.turnoverTitle")}</h2>
          <p className="m-0 text-xs text-slate-500 dark:text-zink-300">{t("inventoryAnalysis.appliedRange", { start: reportState.data?.metadata.range?.startDate ?? "", end: reportState.data?.metadata.range?.endDate ?? "" })}</p>
        </div>
        <InventoryAnalysisStatus status={status} onRetry={() => dispatch(fetchInventoryAnalysisReportThunk({ report: "turnover", query }))}>
          {rows.length === 0 ? (
            <div className="flex min-h-80 items-center justify-center text-sm text-slate-500 dark:text-zink-300">{t("inventoryAnalysis.empty")}</div>
          ) : (
            <>
              <div className="min-h-80 overflow-x-auto">
                {chartRows.length > 0 ? (
                  <ReactApexChart options={chartOptions} series={[{ data: chartRows.map((row) => row.turnover!), name: t("inventoryAnalysis.turnover") }]} type="bar" height={Math.max(320, chartRows.length * 42)} />
                ) : <p className="flex min-h-80 items-center justify-center text-sm text-amber-700 dark:text-amber-300">{t("inventoryAnalysis.insufficientData")}</p>}
              </div>
              {rows.some((row) => row.status === "insufficient_data") && <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">{t("inventoryAnalysis.someRowsInsufficient")}</p>}
              {pagination?.totalPages && pagination.totalPages > 1 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span>{t("inventoryAnalysis.pagination", { count: rows.length, total: pagination.totalItems })}</span>
                  <div className="flex gap-2">
                    <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="min-h-10 rounded border px-3 disabled:opacity-50">{t("inventoryAnalysis.previousPage")}</button>
                    <span className="self-center">{page}/{pagination.totalPages}</span>
                    <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((value) => value + 1)} className="min-h-10 rounded border px-3 disabled:opacity-50">{t("inventoryAnalysis.nextPage")}</button>
                  </div>
                </div>
              )}
            </>
          )}
        </InventoryAnalysisStatus>
      </div>
    </section>
  );
}
