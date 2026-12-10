/** @jest-environment node */
import { describe, expect, it } from "@jest/globals";
import { Workbook, type Worksheet } from "exceljs";
import vi from "locales/vi.json";
import { createFinanceWorkbook } from "./exportFinanceXlsx";
import { changeFormat, moneyFormat, percentFormat } from "./financeWorkbookStyles";
import { financeOverviewFixture } from "../fixtures/financeOverview.fixture";

const translations: Record<string, string> = vi;
const translate = (key: string) => translations[key] ?? key;

function columnValues(sheet: Worksheet, column = 1) {
  return sheet.getColumn(column).values.filter((value) => value != null);
}

describe("createFinanceWorkbook", () => {
  it("writes styled sheets with numeric amounts and compact warnings", async () => {
    const workbook = createFinanceWorkbook({
      ...financeOverviewFixture,
      warnings: [
        {
          code: "estimated_cost",
          source: "orders",
          orderCode: "DH-001",
          estimatedProducts: [{
            productName: "Sample product",
            productCode: "1001",
            quantity: 2,
          }],
        },
        {
          code: "estimated_cost",
          source: "orders",
          orderCode: "DH-002",
          estimatedProducts: [{
            productName: "Second product",
            productCode: "1002",
            quantity: 1,
          }],
        },
        {
          code: "estimated_cost",
          source: "debtReceipts",
        },
      ],
    }, new Workbook(), translate);
    const reopened = new Workbook();
    await reopened.xlsx.load(await workbook.xlsx.writeBuffer());
    expect(reopened.worksheets.map((sheet) => sheet.name)).toEqual(["Tổng quan", "Chi phí", "Xu hướng"]);
    const [overviewSheet, expenseSheet, trendSheet] = reopened.worksheets;

    expect(overviewSheet.getCell("A1")).toMatchObject({
      value: "Báo cáo tài chính",
      fill: { type: "pattern", pattern: "solid" },
      border: { bottom: { style: "thin" } },
    });
    expect(overviewSheet.getCell("B9")).toMatchObject({ value: 30_000, numFmt: moneyFormat });
    expect(overviewSheet.getCell("D9")).toMatchObject({ value: 0.5, numFmt: changeFormat });
    expect(overviewSheet.getCell("B14").value).toBeCloseTo(0.667);
    expect(overviewSheet.getCell("B14").numFmt).toBe(percentFormat);
    expect(expenseSheet.getCell("A8").value).toBe("Packaging");
    expect(expenseSheet.getCell("B8").value).toBe(5_000);
    expect(expenseSheet.getCell("C8").value).toBe("Có");
    expect(expenseSheet.getCell("C4").value).toBe("Không");
    expect(trendSheet.getCell("B6").value).toBe(10_000);
    expect(trendSheet.getCell("D7").value).toBe(-8_000);
    expect(trendSheet.getCell("E6").value).toMatch(/^\+ █+$/);
    expect(trendSheet.getCell("E7").value).toMatch(/^− █+$/);
    expect(trendSheet.views[0]).toMatchObject({ state: "frozen", ySplit: 5 });
    expect(overviewSheet.getColumn(1).width).toBe(34);
    expect(reopened.worksheets.flatMap((sheet) => columnValues(sheet)).join(" ")).not.toContain("{{");
    const notes = columnValues(trendSheet);
    expect(notes.join(" ")).not.toMatch(/DH-001|DH-002|Sample product|Second product|1001|1002/);
    expect(notes.filter((value) => value === translate("financeOverview.warningEstimatedExportOrders"))).toHaveLength(1);
    expect(notes.filter((value) => value === translate("financeOverview.warningEstimatedExportDebtReceipts"))).toHaveLength(1);
  });

  it("shows the named customer and leaves unavailable metrics distinct from zero", () => {
    const fixture = financeOverviewFixture;
    const report = createFinanceWorkbook({
      ...fixture,
      filters: { ...fixture.filters, segment: "customer", customerName: "Sample customer" },
      grossMarginPercent: null,
      operatingExpense: null,
      expenseCategories: null,
      series: fixture.series.map((bucket) => ({ ...bucket, netProfit: null })),
    }, new Workbook(), translate);
    const [overview, expenses, trend] = report.worksheets;
    expect(overview.getCell("A5").value).toBe("Khách hàng");
    expect(overview.getCell("B5").value).toBe("Sample customer");
    expect(overview.getCell("B14").value).toBe(0);
    expect(overview.getCell("B15").value).toBe("—");
    expect(expenses.getCell("A3").value).toBe(translate("financeOverview.xlsxNoExpenseData"));
    expect(trend.getCell("D6").value).toBe("—");
    expect(trend.getCell("E6").value).toBe("—");
  });
});
