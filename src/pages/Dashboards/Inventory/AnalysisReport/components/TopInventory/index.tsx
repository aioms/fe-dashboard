import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Package } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "slices";
import { fetchInventoryAnalysisReportThunk } from "slices/inventoryAnalysis/thunk";
import { selectInventoryAnalysisReport } from "slices/inventoryAnalysis/selectors";
import { serializeInventoryAnalysisFilterKey } from "slices/inventoryAnalysis/reducer";
import type { InventoryAnalysisQuery } from "types/inventoryAnalysis";
import { formatMoneyWithVND, formatProductCode } from "helpers/utils";
import InventoryAnalysisStatus from "../InventoryAnalysisStatus";
import useInventoryAnalysisTranslation from "../../useInventoryAnalysisTranslation";

type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;
type SortBy = NonNullable<InventoryAnalysisQuery["sortBy"]>;

export default function TopInventory() {
  const { t } = useInventoryAnalysisTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const reportState = useSelector(selectInventoryAnalysisReport("topStock"));
  const [sortBy, setSortBy] = useState<SortBy>("quantity");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const query = useMemo<InventoryAnalysisQuery>(() => ({ sortBy, sortOrder }), [sortBy, sortOrder]);

  const toggleSort = (field: SortBy) => {
    if (field === sortBy) {
      setSortOrder((order) => order === "desc" ? "asc" : "desc");
      return;
    }
    setSortBy(field);
    setSortOrder("desc");
  };

  useEffect(() => {
    const request = dispatch(fetchInventoryAnalysisReportThunk({ report: "topStock", query }));
    return () => request.abort();
  }, [dispatch, query]);

  const filterKey = serializeInventoryAnalysisFilterKey("topStock", query);
  const status = reportState.filterKey === filterKey && reportState.status === "failed"
    ? "failed"
    : reportState.filterKey === filterKey && reportState.status === "succeeded" ? "succeeded" : "loading";
  const rows = status === "succeeded" ? reportState.data?.data ?? [] : [];

  return (
    <section className="card min-w-0">
      <div className="card-body">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2"><Package className="size-5 text-custom-500" /><h2 className="m-0 text-base font-semibold text-slate-900 dark:text-zink-50">{t("inventoryAnalysis.topStockTitle")}</h2></div>
          <div className="flex gap-2">
            {(["quantity", "value"] as const).map((field) => <button key={field} type="button" aria-label={sortBy === field ? t(sortOrder === "asc" ? "inventoryAnalysis.sortAscending" : "inventoryAnalysis.sortDescending") : undefined} aria-pressed={sortBy === field} onClick={() => toggleSort(field)} className={`inline-flex min-h-10 items-center gap-1 rounded-md px-3 text-sm font-semibold ${sortBy === field ? "bg-custom-500 text-white" : "bg-slate-100 text-slate-700 dark:bg-zink-600 dark:text-zink-100"}`}>
              {field === "quantity" ? t("inventoryAnalysis.sortByQuantity") : t("inventoryAnalysis.sortByValue")}{sortBy === field && (sortOrder === "desc" ? <ArrowDown className="size-4" aria-hidden="true" /> : <ArrowUp className="size-4" aria-hidden="true" />)}
            </button>)}
          </div>
        </div>
        <InventoryAnalysisStatus status={status} onRetry={() => dispatch(fetchInventoryAnalysisReportThunk({ report: "topStock", query }))}>
          {rows.length === 0 ? (
            <div className="flex min-h-72 items-center justify-center text-sm text-slate-500 dark:text-zink-300">{t("inventoryAnalysis.empty")}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-sm">
                <thead className="bg-slate-100 text-left dark:bg-zink-600"><tr>
                  <th className="p-3">{t("inventoryAnalysis.product")}</th>
                  <th className="p-3 text-right">{t("inventoryAnalysis.currentStock")}</th>
                  <th className="p-3 text-right">{t("inventoryAnalysis.stockValue")}</th>
                </tr></thead>
                <tbody>{rows.map((row) => <tr key={row.productId} className="border-b border-slate-200 dark:border-zink-500">
                  <td className="p-3"><span className="mr-2 text-xs text-slate-500">{formatProductCode(row.productCode) || "—"}</span>{row.productName}</td>
                  <td className="p-3 text-right tabular-nums">{row.currentQuantity.toLocaleString("vi-VN")}</td>
                  <td className="p-3 text-right tabular-nums">{row.currentValueVnd === null ? "—" : formatMoneyWithVND(row.currentValueVnd)}</td>
                </tr>)}</tbody>
              </table>
            </div>
          )}
        </InventoryAnalysisStatus>
      </div>
    </section>
  );
}
