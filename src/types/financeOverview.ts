export type FinanceOverviewPreset =
  | "today"
  | "week"
  | "month"
  | "quarter"
  | "custom";

export type FinanceOverviewSegment = "all" | "retail" | "customer" | "dmsg";
export type FinanceOverviewGroup = "day" | "month" | "quarter" | "year";
export type FinanceOverviewDirection = "up" | "down" | "flat" | "unavailable";

export interface FinanceOverviewFilters {
  preset: FinanceOverviewPreset;
  startDate?: string;
  endDate?: string;
  segment: FinanceOverviewSegment;
  customerId?: string;
  groupBy?: FinanceOverviewGroup;
}

export interface FinanceOverviewPeriod {
  startDate: string;
  endDate: string;
  isPartial: boolean;
}

export interface FinanceOverviewMetric {
  amount: number | null;
  previousAmount: number | null;
  changePercent: number | null;
  direction: FinanceOverviewDirection;
  unavailableReason?: string;
  previousUnavailableReason?: string;
}

export interface FinanceOverviewSource {
  revenue: number;
  cost: number | null;
  grossProfit: number | null;
}

export interface FinanceOverviewExpenseCategory {
  expenseType: string;
  customName?: string;
  amount: number;
  includedInOperatingExpense: boolean;
}

export interface FinanceOverviewOperatingExpense {
  amount: number;
  supplierPayments: number;
  dmsgInvoiceFees: number;
}

export interface FinanceOverviewSeriesBucket extends FinanceOverviewPeriod {
  revenue: number | null;
  expenses: number | null;
  netProfit: number | null;
}

export interface FinanceOverviewWarning {
  code:
    | "estimated_cost"
    | "missing_cost"
    | "unreconciled_receipt"
    | "legacy_debt_returns"
    | "recalculated_history";
  source?: "orders" | "debtReceipts" | "dmsg";
  startDate?: string;
  endDate?: string;
  bucketStartDate?: string;
  bucketEndDate?: string;
  orderCode?: string;
  estimatedProducts?: Array<{
    productName: string;
    productCode: string;
    quantity: number;
  }>;
}

export interface FinanceOverviewResponse {
  asOf: string;
  timezone: string;
  filters: Omit<FinanceOverviewFilters, "startDate" | "endDate"> & {
    customerName?: string;
    groupBy: FinanceOverviewGroup;
  };
  period: FinanceOverviewPeriod;
  comparisonPeriod: FinanceOverviewPeriod;
  metrics: {
    revenue: FinanceOverviewMetric;
    grossProfit: FinanceOverviewMetric;
    expenses: FinanceOverviewMetric;
    netProfit: FinanceOverviewMetric;
    outstandingDebt: FinanceOverviewMetric;
  };
  grossMarginPercent: number | null;
  sources: Record<"orders" | "debtReceipts" | "dmsg", FinanceOverviewSource>;
  expenseCategories: FinanceOverviewExpenseCategory[] | null;
  operatingExpense: FinanceOverviewOperatingExpense | null;
  series: FinanceOverviewSeriesBucket[];
  hasActivity: boolean;
  warnings: FinanceOverviewWarning[];
}

export interface FinanceOverviewState {
  report: FinanceOverviewResponse | null;
  filters: FinanceOverviewFilters;
  filterKey: string | null;
  requestId: string | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}
