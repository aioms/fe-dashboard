export type InventoryAnalysisReportKey =
  | "summary"
  | "imports"
  | "turnover"
  | "forecast"
  | "slowMoving"
  | "category"
  | "categories"
  | "topStock";

export interface InventoryAnalysisQuery {
  startDate?: string;
  endDate?: string;
  productId?: string;
  page?: number;
  limit?: number;
  idleDays?: 30 | 60 | 90;
  horizon?: "today" | "7d" | "30d" | "insufficient" | "no_demand";
  category?: string;
  sortBy?: "quantity" | "value";
  sortOrder?: "asc" | "desc";
}

export interface InventoryAnalysisPoint {
  date: string;
  value: number | null;
  status: "known" | "insufficient_data";
}

export interface InventoryAnalysisMetric {
  value: number | null;
  series: InventoryAnalysisPoint[];
  previousValue: number | null;
  changePct: number | null;
  status: "known" | "insufficient_data";
}

export interface InventoryAnalysisSummary {
  stockQuantity: InventoryAnalysisMetric;
  stockValueVnd: InventoryAnalysisMetric;
  importedQuantity: InventoryAnalysisMetric;
  returnedQuantity: InventoryAnalysisMetric & {
    customerReturnedQuantity: number | null;
    supplierReturnedQuantity: number | null;
  };
  period: { startDate: string; endDate: string; isPartial: boolean };
  comparisonPeriod: { startDate: string; endDate: string; isPartial: boolean };
  asOf: string;
  timezone: string;
}

export interface InventoryAnalysisPagination {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface InventoryAnalysisProductRow {
  productId: string;
  productCode: number | null;
  productName: string;
  currentQuantity: number;
  currentValueVnd: number | null;
}

export interface InventoryAnalysisTurnoverRow extends InventoryAnalysisProductRow {
  netSoldQuantity: number | null;
  averageStockQuantity: number | null;
  turnover: number | null;
  status: "known" | "insufficient_data";
}

export interface InventoryAnalysisForecastRow extends InventoryAnalysisProductRow {
  netSoldQuantity: number | null;
  dailyRate: number | null;
  daysRemaining: number | null;
  estimatedStockoutDate: string | null;
  status: "out_of_stock" | "estimated" | "no_positive_sales" | "insufficient_data";
}

export interface InventoryAnalysisSlowMovingRow extends InventoryAnalysisProductRow {
  lastSoldDate: string | null;
  daysSinceLastSale: number | null;
  status: "known" | "insufficient_data";
}

export interface InventoryAnalysisEnvelope<T> {
  success: boolean;
  statusCode: number;
  data: T;
  metadata: {
    asOf: string;
    timezone: string;
    range?: { startDate: string; endDate: string; isPartial: boolean };
    comparisonRange?: { startDate: string; endDate: string; isPartial: boolean };
    currentPage?: number;
    itemsPerPage?: number;
    totalItems?: number;
    totalPages?: number;
    observedDays?: number;
    requiredDays?: number;
    insufficientDataCount?: number;
    sortBy?: "quantity" | "value";
    sortOrder?: "asc" | "desc";
  };
}

export interface InventoryAnalysisDataMap {
  summary: InventoryAnalysisEnvelope<InventoryAnalysisSummary>;
  imports: InventoryAnalysisEnvelope<{ series: InventoryAnalysisPoint[] }>;
  turnover: InventoryAnalysisEnvelope<InventoryAnalysisTurnoverRow[]>;
  forecast: InventoryAnalysisEnvelope<InventoryAnalysisForecastRow[]>;
  slowMoving: InventoryAnalysisEnvelope<InventoryAnalysisSlowMovingRow[]>;
  category: InventoryAnalysisEnvelope<{
    category: string;
    totalQuantity: number;
    items: InventoryAnalysisProductRow[];
  }>;
  categories: InventoryAnalysisEnvelope<string[]>;
  topStock: InventoryAnalysisEnvelope<InventoryAnalysisProductRow[]>;
}

export interface InventoryAnalysisReportState<T> {
  data: T | null;
  filterKey: string | null;
  requestId: string | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

export type InventoryAnalysisReportsState = {
  [K in InventoryAnalysisReportKey]: InventoryAnalysisReportState<InventoryAnalysisDataMap[K]>;
};

export interface InventoryAnalysisState {
  reports: InventoryAnalysisReportsState;
}
