import type {
  FinanceOverviewFilters,
  FinanceOverviewResponse,
} from "types/financeOverview";
import { describe, expect, it, jest } from "@jest/globals";

jest.mock("apis/financeOverview", () => ({
  getFinanceOverview: () => Promise.resolve(null),
}));

import reducer, { initialFinanceOverviewState } from "./reducer";
import { getFinanceOverviewThunk } from "./thunk";

const filters: FinanceOverviewFilters = {
  preset: "month",
  segment: "all",
};

const createReport = (amount: number): FinanceOverviewResponse => {
  const metric = {
    amount,
    previousAmount: 0,
    changePercent: null,
    direction: "up" as const,
  };
  const source = { revenue: amount, cost: 0, grossProfit: amount };

  return {
    asOf: "2026-12-09T00:00:00.000Z",
    timezone: "Asia/Ho_Chi_Minh",
    filters: { preset: "month", segment: "all", groupBy: "day" },
    period: { startDate: "2026-12-01", endDate: "2026-12-09", isPartial: true },
    comparisonPeriod: {
      startDate: "2026-11-01",
      endDate: "2026-11-09",
      isPartial: true,
    },
    metrics: {
      revenue: metric,
      grossProfit: metric,
      expenses: metric,
      netProfit: metric,
      outstandingDebt: metric,
    },
    grossMarginPercent: null,
    sources: { orders: source, debtReceipts: source, dmsg: source },
    expenseCategories: [],
    operatingExpense: { amount: 0, supplierPayments: 0, dmsgInvoiceFees: 0 },
    series: [],
    hasActivity: true,
    warnings: [],
  };
};

describe("finance overview reducer", () => {
  it("keeps the latest filter request when an older response arrives later", () => {
    const olderFilters = filters;
    const newerFilters: FinanceOverviewFilters = { ...filters, segment: "retail" };
    let state = reducer(
      initialFinanceOverviewState,
      getFinanceOverviewThunk.pending("request-a", olderFilters),
    );
    state = reducer(
      state,
      getFinanceOverviewThunk.pending("request-b", newerFilters),
    );
    state = reducer(
      state,
      getFinanceOverviewThunk.fulfilled(createReport(200), "request-b", newerFilters),
    );
    state = reducer(
      state,
      getFinanceOverviewThunk.fulfilled(createReport(100), "request-a", olderFilters),
    );

    expect(state.report?.metrics.revenue.amount).toBe(200);
    expect(state.filters).toEqual(newerFilters);
    expect(state.status).toBe("succeeded");
  });

  it("shows a recoverable error and clears it when the same filter is refreshed", () => {
    let state = reducer(
      initialFinanceOverviewState,
      getFinanceOverviewThunk.pending("request-a", filters),
    );
    state = reducer(
      state,
      getFinanceOverviewThunk.rejected(
        { name: "Error", message: "Network unavailable" },
        "request-a",
        filters,
        "Network unavailable",
      ),
    );

    expect(state.status).toBe("failed");
    expect(state.error).toBe("Network unavailable");

    state = reducer(
      state,
      getFinanceOverviewThunk.pending("request-b", filters),
    );
    expect(state.status).toBe("loading");
    expect(state.error).toBeNull();
    state = reducer(
      state,
      getFinanceOverviewThunk.fulfilled(createReport(300), "request-b", filters),
    );

    expect(state.status).toBe("succeeded");
    expect(state.report?.metrics.revenue.amount).toBe(300);
  });
});
