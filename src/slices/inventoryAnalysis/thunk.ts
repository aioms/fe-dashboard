import { createAsyncThunk } from "@reduxjs/toolkit";
import { getInventoryAnalysisReport } from "apis/inventory/analysis";
import type {
  InventoryAnalysisDataMap,
  InventoryAnalysisQuery,
  InventoryAnalysisReportKey,
} from "types/inventoryAnalysis";

export interface InventoryAnalysisThunkArg {
  report: InventoryAnalysisReportKey;
  query?: InventoryAnalysisQuery;
}

export type InventoryAnalysisThunkResult = {
  [K in InventoryAnalysisReportKey]: {
    report: K;
    data: InventoryAnalysisDataMap[K];
  };
}[InventoryAnalysisReportKey];

export const fetchInventoryAnalysisReportThunk = createAsyncThunk<
  InventoryAnalysisThunkResult,
  InventoryAnalysisThunkArg,
  { rejectValue: string }
>("inventoryAnalysis/fetch", async ({ report, query }, { rejectWithValue, signal }) => {
  try {
    const data = await getInventoryAnalysisReport(report, query, signal);
    return { report, data } as InventoryAnalysisThunkResult;
  } catch (error) {
    if (signal.aborted) throw error;
    return rejectWithValue(error instanceof Error && error.message ? error.message : "Unable to load inventory analysis");
  }
});
