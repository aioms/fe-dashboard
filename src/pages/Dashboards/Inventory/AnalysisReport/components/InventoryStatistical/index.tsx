import { useEffect, useMemo, useState } from "react";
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

export default function InventoryStatistical() {
  const { t } = useInventoryAnalysisTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const categoriesState = useSelector(selectInventoryAnalysisReport("categories"));
  const categoryState = useSelector(selectInventoryAnalysisReport("category"));
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const categoryQuery = useMemo<InventoryAnalysisQuery>(() => ({ category, page, limit: PAGE_SIZE }), [category, page]);
  const categoryKey = serializeInventoryAnalysisFilterKey("category", categoryQuery);
  const categoryStatus = categoryState.filterKey === categoryKey && categoryState.status === "failed"
    ? "failed"
    : categoryState.filterKey === categoryKey && categoryState.status === "succeeded" ? "succeeded" : "loading";
  const categoriesStatus = categoriesState.status === "failed" ? "failed" : categoriesState.status === "succeeded" ? "succeeded" : "loading";
  const result = categoryStatus === "succeeded" ? categoryState.data?.data : null;
  const pagination = categoryStatus === "succeeded" ? categoryState.data?.metadata : undefined;

  useEffect(() => {
    const request = dispatch(fetchInventoryAnalysisReportThunk({ report: "categories" }));
    return () => request.abort();
  }, [dispatch]);

  useEffect(() => {
    if (!category) return;
    const request = dispatch(fetchInventoryAnalysisReportThunk({ report: "category", query: categoryQuery }));
    return () => request.abort();
  }, [category, categoryQuery, dispatch]);

  return (
    <section className="card min-w-0">
      <div className="card-body">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="m-0 text-base font-semibold text-slate-900 dark:text-zink-50">{t("inventoryAnalysis.categoryTitle")}</h2>
          <label className="w-full sm:max-w-72">
            <span className="sr-only">{t("inventoryAnalysis.categoryFilter")}</span>
            <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="form-input min-h-10 w-full border-slate-200 focus:border-custom-500 dark:border-zink-500 dark:bg-zink-700 dark:text-zink-100 dark:focus:border-custom-800 dark:[color-scheme:dark]">
              <option value="">{t("inventoryAnalysis.chooseCategory")}</option>
              {(categoriesState.data?.data ?? []).map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>
        {categoriesStatus !== "succeeded" ? (
          <InventoryAnalysisStatus status={categoriesStatus} onRetry={() => dispatch(fetchInventoryAnalysisReportThunk({ report: "categories" }))} />
        ) : !category ? (
          <div className="flex min-h-72 items-center justify-center text-sm text-slate-500 dark:text-zink-300">{t("inventoryAnalysis.chooseCategory")}</div>
        ) : (
          <InventoryAnalysisStatus status={categoryStatus} onRetry={() => dispatch(fetchInventoryAnalysisReportThunk({ report: "category", query: categoryQuery }))}>
            {!result || result.items.length === 0 ? (
              <div className="flex min-h-72 items-center justify-center text-sm text-slate-500 dark:text-zink-300">{t("inventoryAnalysis.empty")}</div>
            ) : (
              <>
                <p className="mb-3 text-sm text-slate-600 dark:text-zink-300">{t("inventoryAnalysis.categoryTotal", { quantity: result.totalQuantity.toLocaleString("vi-VN") })}</p>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[36rem] text-sm">
                    <thead className="bg-slate-100 text-left dark:bg-zink-600">
                      <tr>
                        <th className="p-3">{t("inventoryAnalysis.product")}</th>
                        <th className="p-3 text-right">{t("inventoryAnalysis.currentStock")}</th>
                        <th className="p-3 text-right">{t("inventoryAnalysis.stockValue")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.items.map((item) => (
                        <tr key={item.productId} className="border-b border-slate-200 dark:border-zink-500">
                          <td className="p-3 text-slate-700 dark:text-zink-100"><span className="mr-2 text-xs text-slate-500">{formatProductCode(item.productCode) || "—"}</span>{item.productName}</td>
                          <td className="p-3 text-right tabular-nums">{item.currentQuantity.toLocaleString("vi-VN")}</td>
                          <td className="p-3 text-right tabular-nums">{item.currentValueVnd === null ? "—" : formatMoneyWithVND(item.currentValueVnd)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {pagination?.totalPages && pagination.totalPages > 1 && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <span>{t("inventoryAnalysis.pagination", { count: result.items.length, total: pagination.totalItems })}</span>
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
        )}
      </div>
    </section>
  );
}
