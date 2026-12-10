import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactApexChart from "react-apexcharts";
import Select from "react-select";
import debounce from "lodash.debounce";
import { useDispatch, useSelector } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "slices";
import { getProductList } from "slices/products/thunk";
import { fetchInventoryAnalysisReportThunk } from "slices/inventoryAnalysis/thunk";
import { selectInventoryAnalysisReport } from "slices/inventoryAnalysis/selectors";
import { serializeInventoryAnalysisFilterKey } from "slices/inventoryAnalysis/reducer";
import type { InventoryAnalysisQuery } from "types/inventoryAnalysis";
import { formatProductCode } from "helpers/utils";
import InventoryAnalysisStatus from "../InventoryAnalysisStatus";
import useInventoryAnalysisTranslation from "../../useInventoryAnalysisTranslation";
import useInventoryAnalysisDarkMode from "../../useInventoryAnalysisDarkMode";

type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;
interface ProductOption { value: string; label: string; }

export default function ImportStatistical({ periodFilters }: { periodFilters: InventoryAnalysisQuery }) {
  const { t } = useInventoryAnalysisTranslation();
  const isDark = useInventoryAnalysisDarkMode();
  const dispatch = useDispatch<AppDispatch>();
  const reportState = useSelector(selectInventoryAnalysisReport("imports"));
  const [selectedProduct, setSelectedProduct] = useState<ProductOption | null>(null);
  const [productSearchText, setProductSearchText] = useState("");
  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [productSearchError, setProductSearchError] = useState<string | null>(null);
  const [searchingProducts, setSearchingProducts] = useState(false);
  const productSearchVersion = useRef(0);
  const query = useMemo<InventoryAnalysisQuery>(() => ({
    ...periodFilters,
    ...(selectedProduct ? { productId: selectedProduct.value } : {}),
  }), [periodFilters, selectedProduct]);

  const searchProducts = useCallback(async (keyword: string) => {
    const version = ++productSearchVersion.current;
    setSearchingProducts(true);
    setProductSearchError(null);
    try {
      const response = await dispatch(getProductList({ keyword })).unwrap() as {
        data?: Array<{ id: string; productName?: string; name?: string; productCode?: number }>;
      };
      if (version !== productSearchVersion.current) return;
      setProductOptions((response.data ?? []).map((product) => ({
        value: product.id,
        label: `${formatProductCode(product.productCode) || "—"} · ${product.productName || product.name || product.id}`,
      })));
    } catch {
      if (version !== productSearchVersion.current) return;
      setProductOptions([]);
      setProductSearchError(t("inventoryAnalysis.productSearchError"));
    } finally {
      if (version === productSearchVersion.current) setSearchingProducts(false);
    }
  }, [dispatch, t]);

  const onSearchInput = useMemo(() => debounce((value: string) => setProductSearchText(value), 400), []);
  useEffect(() => () => onSearchInput.cancel(), [onSearchInput]);
  useEffect(() => { void searchProducts(productSearchText); }, [productSearchText, searchProducts]);

  useEffect(() => {
    const request = dispatch(fetchInventoryAnalysisReportThunk({ report: "imports", query }));
    return () => request.abort();
  }, [dispatch, query]);

  const filterKey = serializeInventoryAnalysisFilterKey("imports", query);
  const isCurrent = reportState.filterKey === filterKey;
  const status = isCurrent && reportState.status === "failed" ? "failed" : isCurrent && reportState.status === "succeeded" ? "succeeded" : "loading";
  const points = status === "succeeded" ? reportState.data?.data.series ?? [] : [];
  const chartData = points.every((point) => point.value !== null) ? points.map((point) => ({ x: point.date, y: point.value! })) : [];
  const chartOptions = useMemo(() => ({
    chart: { height: 350, type: "area" as const, toolbar: { show: false }, background: "transparent", foreColor: isDark ? "#CBD5E1" : "#475569" },
    dataLabels: { enabled: false },
    stroke: { curve: "smooth" as const },
    xaxis: { type: "datetime" as const, labels: { datetimeUTC: false, style: { colors: isDark ? "#CBD5E1" : "#64748B" } } },
    yaxis: { labels: { style: { colors: isDark ? "#CBD5E1" : "#64748B" } } },
    grid: { borderColor: isDark ? "#334155" : "#E2E8F0" },
    theme: { mode: isDark ? "dark" as const : "light" as const },
    tooltip: { x: { format: "dd/MM/yy" }, theme: isDark ? "dark" as const : "light" as const },
  }), [isDark]);

  return (
    <section className="card min-w-0">
      <div className="card-body">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="m-0 text-base font-semibold text-slate-900 dark:text-zink-50">{t("inventoryAnalysis.importsTitle")}</h2>
          <label className="w-full sm:max-w-72">
            <span className="sr-only">{t("inventoryAnalysis.productFilter")}</span>
            <Select<ProductOption, false>
              inputId="inventory-analysis-product-filter"
              options={productOptions}
              isLoading={searchingProducts}
              value={selectedProduct}
              onChange={setSelectedProduct}
              onInputChange={(value) => { onSearchInput(value); return value; }}
              placeholder={t("inventoryAnalysis.productFilter")}
              loadingMessage={() => t("inventoryAnalysis.loadingProducts")}
              noOptionsMessage={({ inputValue }) => inputValue ? t("inventoryAnalysis.noProductsFound") : t("inventoryAnalysis.searchProductsHint")}
              isClearable
              isSearchable
              classNamePrefix="inventory-analysis-select"
              classNames={{
                control: () => "!min-h-10 !border-slate-200 !bg-white dark:!border-zink-500 dark:!bg-zink-700",
                input: () => "dark:!text-zink-100",
                placeholder: () => "dark:!text-zink-300",
                singleValue: () => "dark:!text-zink-100",
                menu: () => "dark:!bg-zink-700",
                menuList: () => "dark:!bg-zink-700",
                option: ({ isFocused, isSelected }) => isSelected
                  ? "!bg-custom-500 !text-white"
                  : isFocused
                  ? "bg-slate-100 dark:!bg-zink-600 dark:!text-zink-50"
                  : "dark:!bg-zink-700 dark:!text-zink-100",
                loadingMessage: () => "dark:!text-zink-300",
                noOptionsMessage: () => "dark:!text-zink-300",
                clearIndicator: () => "dark:!text-zink-300",
                dropdownIndicator: () => "dark:!text-zink-300",
              }}
            />
          </label>
        </div>
        {productSearchError && <div role="alert" className="mb-3 flex items-center gap-3 text-sm text-red-600 dark:text-red-300">
          <span>{productSearchError}</span>
          <button type="button" onClick={() => { void searchProducts(productSearchText); }} className="min-h-10 rounded border border-current px-3 font-semibold">{t("inventoryAnalysis.retry")}</button>
        </div>}
        <InventoryAnalysisStatus status={status} onRetry={() => dispatch(fetchInventoryAnalysisReportThunk({ report: "imports", query }))}>
          {points.length === 0 || chartData.length === 0 ? (
            <div className="flex min-h-72 items-center justify-center text-center text-sm text-slate-500 dark:text-zink-300">
              {points.some((point) => point.status === "insufficient_data") ? t("inventoryAnalysis.insufficientData") : t("inventoryAnalysis.empty")}
            </div>
          ) : (
            <div className="overflow-hidden">
              <ReactApexChart dir="ltr" series={[{ data: chartData, name: t("inventoryAnalysis.importedQuantity") }]} options={chartOptions} type="area" height={320} />
            </div>
          )}
        </InventoryAnalysisStatus>
      </div>
    </section>
  );
}
