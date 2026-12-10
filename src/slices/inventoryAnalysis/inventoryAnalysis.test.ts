import { describe, expect, it, jest } from "@jest/globals";
import type { InventoryAnalysisDataMap, InventoryAnalysisSummary } from "types/inventoryAnalysis";

jest.mock("./thunk", () => {
  const action = (type: string) => Object.assign(
    (payload: unknown, requestId: string, arg: unknown, rejectedPayload?: unknown) => ({
      type,
      payload,
      meta: { requestId, arg, rejectedWithValue: rejectedPayload !== undefined, aborted: false },
      error: payload,
    }),
    { type },
  );
  const pending = Object.assign(
    (requestId: string, arg: unknown) => ({ type: "inventoryAnalysis/fetch/pending", meta: { requestId, arg } }),
    { type: "inventoryAnalysis/fetch/pending" },
  );
  const rejected = Object.assign(
    (error: unknown, requestId: string, arg: unknown, payload?: unknown) => ({
      type: "inventoryAnalysis/fetch/rejected",
      payload,
      error,
      meta: { requestId, arg, rejectedWithValue: payload !== undefined, aborted: false },
    }),
    { type: "inventoryAnalysis/fetch/rejected" },
  );
  return {
    fetchInventoryAnalysisReportThunk: {
      pending,
      fulfilled: action("inventoryAnalysis/fetch/fulfilled"),
      rejected,
    },
  };
});

import reducer, { initialInventoryAnalysisState } from "./reducer";
import { fetchInventoryAnalysisReportThunk } from "./thunk";

function summary(value: number): InventoryAnalysisDataMap["summary"] {
  const metric = {
    value,
    series: [{ date: "2026-12-10", value, status: "known" as const }],
    previousValue: 0,
    changePct: null,
    status: "known" as const,
  };
  const data: InventoryAnalysisSummary = {
    stockQuantity: metric,
    stockValueVnd: metric,
    importedQuantity: metric,
    returnedQuantity: { ...metric, customerReturnedQuantity: value, supplierReturnedQuantity: 0 },
    period: { startDate: "2026-12-10", endDate: "2026-12-10", isPartial: true },
    comparisonPeriod: { startDate: "2026-12-09", endDate: "2026-12-09", isPartial: true },
    asOf: "2026-12-10T00:00:00.000Z",
    timezone: "Asia/Ho_Chi_Minh",
  };
  return {
    success: true,
    statusCode: 200,
    data,
    metadata: { asOf: data.asOf, timezone: data.timezone },
  };
}

describe("inventory analysis reducer", () => {
  it("keeps only the last selection after four requests resolve out of order", () => {
    const filters = [
      { report: "summary" as const, query: { startDate: "2026-12-01", endDate: "2026-12-02" } },
      { report: "summary" as const, query: { startDate: "2026-12-03", endDate: "2026-12-04" } },
      { report: "summary" as const, query: { startDate: "2026-12-05", endDate: "2026-12-06" } },
      { report: "summary" as const, query: { startDate: "2026-12-07", endDate: "2026-12-10" } },
    ];
    let state = initialInventoryAnalysisState;
    filters.forEach((filter, index) => {
      state = reducer(state, fetchInventoryAnalysisReportThunk.pending(`request-${index}`, filter));
    });
    state = reducer(state, fetchInventoryAnalysisReportThunk.fulfilled({ report: "summary", data: summary(400) }, "request-3", filters[3]));
    state = reducer(state, fetchInventoryAnalysisReportThunk.fulfilled({ report: "summary", data: summary(300) }, "request-2", filters[2]));
    state = reducer(state, fetchInventoryAnalysisReportThunk.fulfilled({ report: "summary", data: summary(200) }, "request-1", filters[1]));
    state = reducer(state, fetchInventoryAnalysisReportThunk.fulfilled({ report: "summary", data: summary(100) }, "request-0", filters[0]));

    expect(state.reports.summary.data?.data.stockQuantity.value).toBe(400);
    expect(state.reports.summary.filterKey).toContain("2026-12-07");
    expect(state.reports.summary.status).toBe("succeeded");
  });

  it("clears old data when filters change and stores an actionable request error", () => {
    const first = { report: "summary" as const, query: {} };
    const changed = { report: "summary" as const, query: { startDate: "2026-12-01", endDate: "2026-12-10" } };
    let state = reducer(initialInventoryAnalysisState, fetchInventoryAnalysisReportThunk.pending("request-a", first));
    state = reducer(state, fetchInventoryAnalysisReportThunk.fulfilled({ report: "summary", data: summary(50) }, "request-a", first));
    state = reducer(state, fetchInventoryAnalysisReportThunk.pending("request-b", changed));

    expect(state.reports.summary.data).toBeNull();
    state = reducer(state, fetchInventoryAnalysisReportThunk.rejected(
      { name: "Error", message: "Network unavailable" },
      "request-b",
      changed,
      "Network unavailable",
    ));
    expect(state.reports.summary.status).toBe("failed");
    expect(state.reports.summary.error).toBe("Network unavailable");
  });
});
