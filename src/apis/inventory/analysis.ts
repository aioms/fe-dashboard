import { HttpStatusCode } from "Common/constants/http-code-constant";
import { request } from "helpers/axios";
import { ErrorHandler } from "helpers/error/error-handler";
import { convertObjToQueryString } from "helpers/utils";
import type {
  InventoryAnalysisDataMap,
  InventoryAnalysisQuery,
  InventoryAnalysisReportKey,
} from "types/inventoryAnalysis";
import type { IHttpResponse } from "types";

const PATHS: Record<InventoryAnalysisReportKey, string> = {
  summary: "summary",
  imports: "imports",
  turnover: "turnover",
  forecast: "forecast",
  slowMoving: "slow-moving",
  category: "category",
  categories: "categories",
  topStock: "top-stock",
};

export async function getInventoryAnalysisReport<K extends InventoryAnalysisReportKey>(
  report: K,
  query: InventoryAnalysisQuery = {},
  signal?: AbortSignal,
): Promise<InventoryAnalysisDataMap[K]> {
  const queryString = convertObjToQueryString(query as Record<string, string | number>);
  const suffix = queryString ? `?${queryString}` : "";
  const response: IHttpResponse<InventoryAnalysisDataMap[K]["data"]> = await request.get(
    `/inventory/analysis/${PATHS[report]}${suffix}`,
    { signal },
  );
  const { isHasError, message } = ErrorHandler.checkResponse(response, HttpStatusCode.OK);
  if (isHasError || !response.data) throw new Error(message || "Unable to load inventory analysis");
  return response as InventoryAnalysisDataMap[K];
}
