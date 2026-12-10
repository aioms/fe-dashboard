import { createSlice } from "@reduxjs/toolkit";
import type {
  InventoryAnalysisReportKey,
  InventoryAnalysisReportState,
  InventoryAnalysisState,
} from "types/inventoryAnalysis";
import { fetchInventoryAnalysisReportThunk, type InventoryAnalysisThunkResult } from "./thunk";

const emptyReport = () => ({
  data: null,
  filterKey: null,
  requestId: null,
  status: "idle" as const,
  error: null,
});

export const initialInventoryAnalysisState: InventoryAnalysisState = {
  reports: {
    summary: emptyReport(),
    imports: emptyReport(),
    turnover: emptyReport(),
    forecast: emptyReport(),
    slowMoving: emptyReport(),
    category: emptyReport(),
    categories: emptyReport(),
    topStock: emptyReport(),
  },
};

function filterKey(report: InventoryAnalysisReportKey, query: unknown) {
  return JSON.stringify([report, query ?? {}]);
}

const InventoryAnalysisSlice = createSlice({
  name: "InventoryAnalysis",
  initialState: initialInventoryAnalysisState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchInventoryAnalysisReportThunk.pending, (state, action) => {
      const report = state.reports[action.meta.arg.report] as InventoryAnalysisReportState<unknown>;
      const nextKey = filterKey(action.meta.arg.report, action.meta.arg.query);
      if (report.filterKey !== nextKey) report.data = null;
      report.filterKey = nextKey;
      report.requestId = action.meta.requestId;
      report.status = "loading";
      report.error = null;
    });
    builder.addCase(fetchInventoryAnalysisReportThunk.fulfilled, (state, action) => {
      const payload = action.payload as InventoryAnalysisThunkResult;
      const report = state.reports[payload.report] as InventoryAnalysisReportState<unknown>;
      if (report.requestId !== action.meta.requestId) return;
      report.data = payload.data;
      report.status = "succeeded";
      report.error = null;
    });
    builder.addCase(fetchInventoryAnalysisReportThunk.rejected, (state, action) => {
      const report = state.reports[action.meta.arg.report] as InventoryAnalysisReportState<unknown>;
      if (report.requestId !== action.meta.requestId) return;
      report.requestId = null;
      if (action.meta.aborted) {
        report.status = report.data ? "succeeded" : "idle";
        return;
      }
      report.status = "failed";
      report.error = action.payload ?? action.error.message ?? "Request failed";
    });
  },
});

export { filterKey as serializeInventoryAnalysisFilterKey };
export default InventoryAnalysisSlice.reducer;
