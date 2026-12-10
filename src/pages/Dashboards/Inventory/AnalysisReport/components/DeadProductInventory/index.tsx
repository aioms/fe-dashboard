import { useEffect, useMemo, useState } from "react";
import { Package } from "lucide-react";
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
const PAGE_SIZE = 10;
type IdleDays = 30 | 60 | 90;

export default function DeadProductInventory() {
  const { t } = useInventoryAnalysisTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const reportState = useSelector(selectInventoryAnalysisReport("slowMoving"));
  const [idleDays, setIdleDays] = useState<IdleDays>(30);
  const [page, setPage] = useState(1);
  const query = useMemo<InventoryAnalysisQuery>(() => ({ idleDays, page, limit: PAGE_SIZE }), [idleDays, page]);

  useEffect(() => {
    const request = dispatch(fetchInventoryAnalysisReportThunk({ report: "slowMoving", query }));
    return () => request.abort();
  }, [dispatch, query]);

  const filterKey = serializeInventoryAnalysisFilterKey("slowMoving", query);
  const status = reportState.filterKey === filterKey && reportState.status === "failed"
    ? "failed"
    : reportState.filterKey === filterKey && reportState.status === "succeeded" ? "succeeded" : "loading";
  const rows = status === "succeeded" ? reportState.data?.data ?? [] : [];
  const pagination = status === "succeeded" ? reportState.data?.metadata : undefined;
  const insufficientDataCount = pagination?.insufficientDataCount ?? 0;

  return (
    <section className="card min-w-0">
      <div className="card-body">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2"><Package className="size-5 text-custom-500" /><h2 className="m-0 text-base font-semibold text-slate-900 dark:text-zink-50">{t("inventoryAnalysis.slowMovingTitle")}</h2></div>
          <label className="flex items-center gap-2 text-sm">
            <span>{t("inventoryAnalysis.idleDays")}</span>
            <select value={idleDays} onChange={(event) => { setIdleDays(Number(event.target.value) as IdleDays); setPage(1); }} className="form-input min-h-10">
              {[30, 60, 90].map((days) => <option key={days} value={days}>{t("inventoryAnalysis.days", { count: days })}</option>)}
            </select>
          </label>
        </div>
        <InventoryAnalysisStatus status={status} onRetry={() => dispatch(fetchInventoryAnalysisReportThunk({ report: "slowMoving", query }))}>
          {rows.length === 0 ? (
            <div className="flex min-h-72 items-center justify-center px-4 text-center text-sm text-slate-500 dark:text-zink-300">{insufficientDataCount > 0 ? t("inventoryAnalysis.slowMovingInsufficient", { count: insufficientDataCount }) : t("inventoryAnalysis.empty")}</div>
          ) : (
            <>
              {insufficientDataCount > 0 && <p role="status" className="mb-3 text-sm text-amber-700 dark:text-amber-300">{t("inventoryAnalysis.slowMovingInsufficient", { count: insufficientDataCount })}</p>}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[44rem] text-sm">
                  <thead className="bg-slate-100 text-left dark:bg-zink-600"><tr>
                    <th className="p-3">{t("inventoryAnalysis.product")}</th>
                    <th className="p-3 text-right">{t("inventoryAnalysis.currentStock")}</th>
                    <th className="p-3 text-right">{t("inventoryAnalysis.stockValue")}</th>
                    <th className="p-3 text-right">{t("inventoryAnalysis.lastSoldDate")}</th>
                    <th className="p-3 text-right">{t("inventoryAnalysis.daysWithoutSale")}</th>
                  </tr></thead>
                  <tbody>{rows.map((row) => <tr key={row.productId} className="border-b border-slate-200 dark:border-zink-500">
                    <td className="p-3"><span className="mr-2 text-xs text-slate-500">{formatProductCode(row.productCode) || "—"}</span>{row.productName}</td>
                    <td className="p-3 text-right tabular-nums">{row.currentQuantity.toLocaleString("vi-VN")}</td>
                    <td className="p-3 text-right tabular-nums">{row.currentValueVnd === null ? "—" : formatMoneyWithVND(row.currentValueVnd)}</td>
                    <td className="p-3 text-right">{row.lastSoldDate ?? t("inventoryAnalysis.neverSold")}</td>
                    <td className="p-3 text-right tabular-nums">{row.daysSinceLastSale ?? "—"}</td>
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
