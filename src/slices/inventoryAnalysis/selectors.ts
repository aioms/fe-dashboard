import type { RootState } from "slices";
import type { InventoryAnalysisReportKey, InventoryAnalysisReportsState } from "types/inventoryAnalysis";

export const selectInventoryAnalysisReport = <K extends InventoryAnalysisReportKey>(report: K) =>
  (state: RootState): InventoryAnalysisReportsState[K] => state.InventoryAnalysis.reports[report];
