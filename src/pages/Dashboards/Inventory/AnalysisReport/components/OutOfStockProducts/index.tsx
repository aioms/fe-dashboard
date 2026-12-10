import { useEffect, useMemo, useState } from "react";
import { Package } from "lucide-react";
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

type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;
type Horizon = NonNullable<InventoryAnalysisQuery["horizon"]>;
const PAGE_SIZE = 10;

export default function OutOfStockProducts() {
  const { t } = useInventoryAnalysisTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const reportState = useSelector(selectInventoryAnalysisReport("forecast"));
  const [horizon, setHorizon] = useState<Horizon>("today");
  const [page, setPage] = useState(1);
  const query = useMemo<InventoryAnalysisQuery>(() => ({ horizon, page, limit: PAGE_SIZE }), [horizon, page]);

  useEffect(() => {
    const request = dispatch(fetchInventoryAnalysisReportThunk({ report: "forecast", query }));
    return () => request.abort();
  }, [dispatch, query]);

  const filterKey = serializeInventoryAnalysisFilterKey("forecast", query);
  const status = reportState.filterKey === filterKey && reportState.status === "failed"
    ? "failed"
    : reportState.filterKey === filterKey && reportState.status === "succeeded" ? "succeeded" : "loading";
  const rows = status === "succeeded" ? reportState.data?.data ?? [] : [];
  const pagination = status === "succeeded" ? reportState.data?.metadata : undefined;

  const horizonOptions: Array<{ value: Horizon; label: string }> = [
    { value: "today", label: t("inventoryAnalysis.today") },
    { value: "7d", label: t("inventoryAnalysis.next7Days") },
    { value: "30d", label: t("inventoryAnalysis.next30Days") },
    { value: "insufficient", label: t("inventoryAnalysis.insufficientDataFilter") },
    { value: "no_demand", label: t("inventoryAnalysis.noPositiveSalesFilter") },
  ];

  return (
    <section className="card min-w-0">
      <div className="card-body">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2"><Package className="size-5 text-custom-500" /><h2 className="m-0 text-base font-semibold text-slate-900 dark:text-zink-50">{t("inventoryAnalysis.forecastTitle")}</h2></div>
          <label className="w-full sm:max-w-64">
            <span className="sr-only">{t("inventoryAnalysis.forecastHorizon")}</span>
            <select value={horizon} onChange={(event) => { setHorizon(event.target.value as Horizon); setPage(1); }} className="form-input min-h-10 w-full">
              {horizonOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        </div>
        <InventoryAnalysisStatus status={status} onRetry={() => dispatch(fetchInventoryAnalysisReportThunk({ report: "forecast", query }))}>
          {rows.length === 0 ? (
            <div className="flex min-h-72 items-center justify-center text-sm text-slate-500 dark:text-zink-300">{horizon === "insufficient" ? t("inventoryAnalysis.noInsufficientRows") : horizon === "no_demand" ? t("inventoryAnalysis.noNoDemandRows") : t("inventoryAnalysis.empty")}</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[44rem] text-sm">
                  <thead className="bg-slate-100 text-left dark:bg-zink-600"><tr>
                    <th className="p-3">{t("inventoryAnalysis.product")}</th>
                    <th className="p-3">{t("inventoryAnalysis.forecastStatus")}</th>
                    <th className="p-3 text-right">{t("inventoryAnalysis.currentStock")}</th>
                    <th className="p-3 text-right">{t("inventoryAnalysis.dailySalesRate")}</th>
                    <th className="p-3 text-right">{t("inventoryAnalysis.daysRemaining")}</th>
                    <th className="p-3 text-right">{t("inventoryAnalysis.stockoutDate")}</th>
                  </tr></thead>
                  <tbody>{rows.map((row) => <tr key={row.productId} className="border-b border-slate-200 dark:border-zink-500">
                    <td className="p-3"><span className="mr-2 text-xs text-slate-500">{formatProductCode(row.productCode) || "—"}</span>{row.productName}</td>
                    <td className="p-3">{t(`inventoryAnalysis.${row.status === "out_of_stock" ? "outOfStockState" : row.status === "estimated" ? "estimatedState" : row.status === "no_positive_sales" ? "noPositiveSalesState" : "insufficientData"}`)}</td>
                    <td className="p-3 text-right tabular-nums">{row.currentQuantity.toLocaleString("vi-VN")}</td>
                    <td className="p-3 text-right tabular-nums">{row.dailyRate === null ? "—" : row.dailyRate.toLocaleString("vi-VN", { maximumFractionDigits: 2 })}</td>
                    <td className="p-3 text-right tabular-nums">{row.daysRemaining === null ? "—" : row.daysRemaining}</td>
                    <td className="p-3 text-right">{row.estimatedStockoutDate ?? "—"}</td>
                  </tr>)}</tbody>
                </table>
              </div>
              {pagination?.totalPages && pagination.totalPages > 1 && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <span>{t("inventoryAnalysis.pagination", { count: rows.length, total: pagination.totalItems })}</span>
                <div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="min-h-10 rounded border px-3 disabled:opacity-50">{t("inventoryAnalysis.previousPage")}</button><span className="self-center">{page}/{pagination.totalPages}</span><button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((value) => value + 1)} className="min-h-10 rounded border px-3 disabled:opacity-50">{t("inventoryAnalysis.nextPage")}</button></div>
              </div>}
            </>
          )}
        </InventoryAnalysisStatus>
      </div>
    </section>
  );
}
