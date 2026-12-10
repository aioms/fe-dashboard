import { afterEach, describe, expect, it, jest } from "@jest/globals";
import type { InventoryAnalysisEnvelope, InventoryAnalysisSummary } from "types/inventoryAnalysis";
import { getInventoryAnalysisReport } from "./analysis";

const mockGet = jest.fn();
jest.mock("helpers/axios", () => ({ request: { get: (...args: unknown[]) => mockGet(...args) } }));

afterEach(() => {
  mockGet.mockReset();
});

describe("getInventoryAnalysisReport", () => {
  it("preserves the response envelope and metadata", async () => {
    const payload = {
      stockQuantity: { value: 42, series: [], previousValue: 40, changePct: 5, status: "known" },
      stockValueVnd: { value: 0, series: [], previousValue: 0, changePct: null, status: "known" },
      importedQuantity: { value: 0, series: [], previousValue: 0, changePct: null, status: "known" },
      returnedQuantity: { value: 0, series: [], previousValue: 0, changePct: null, status: "known", customerReturnedQuantity: 0, supplierReturnedQuantity: 0 },
      period: { startDate: "2026-12-10", endDate: "2026-12-10", isPartial: false },
      comparisonPeriod: { startDate: "2026-12-09", endDate: "2026-12-09", isPartial: false },
      asOf: "2026-12-10T12:00:00.000Z",
      timezone: "Asia/Ho_Chi_Minh",
    } satisfies InventoryAnalysisSummary;
    const response: InventoryAnalysisEnvelope<InventoryAnalysisSummary> = {
      success: true,
      statusCode: 200,
      data: payload,
      metadata: {
        asOf: payload.asOf,
        timezone: payload.timezone,
        range: payload.period,
        comparisonRange: payload.comparisonPeriod,
      },
    };
    mockGet.mockResolvedValue(response as never);

    const actual = await getInventoryAnalysisReport("summary");

    expect(actual).toEqual(response);
    expect(actual.data.stockQuantity.value).toBe(42);
    expect(actual.metadata.asOf).toBe(payload.asOf);
  });
});
