import type { Workbook } from "exceljs";
import type { FinanceOverviewResponse } from "types/financeOverview";
import { formatFinanceDateRange, formatFinanceDateTime } from "helpers/financeOverview";
import {
  addBand, addMetadata, addReportSheet, addStyledRow, alignRight, changeFormat,
  emphasizeSign, formatAmounts, freezeTableHeader, percentFormat,
} from "./financeWorkbookStyles";
import { addFinanceTrendSheet } from "./financeTrendSheet";

export type FinanceExportTranslate = (key: string, options?: Record<string, unknown>) => string;
type Translate = FinanceExportTranslate;
const missing = "—";

export function createFinanceWorkbook(
  report: FinanceOverviewResponse,
  workbook: Workbook,
  t: Translate,
): Workbook {
  addOverviewSheet(workbook, report, t);
  addExpenseSheet(workbook, report, t);
  addFinanceTrendSheet(workbook, report, t);
  return workbook;
}

function addOverviewSheet(workbook: Workbook, report: FinanceOverviewResponse, t: Translate) {
  const sheet = addReportSheet(workbook, t("financeOverview.sheetOverview"), [34, 23, 23, 23]);
  const { period, comparisonPeriod, filters } = report;
  addBand(sheet, t("financeOverview.printReport"), "title");
  addMetadata(sheet, t("financeOverview.periodColumn"), formatFinanceDateRange(period.startDate, period.endDate));
  addMetadata(sheet, t("financeOverview.xlsxComparisonPeriod"), formatFinanceDateRange(comparisonPeriod.startDate, comparisonPeriod.endDate));
  addMetadata(sheet, t("financeOverview.appliedFilters"), t(`financeOverview.${filters.segment}`));
  if (filters.customerName) {
    addMetadata(sheet, t("financeOverview.xlsxCustomer"), filters.customerName).height = 34;
  }
  addMetadata(sheet, t("financeOverview.xlsxGeneratedAt"), formatFinanceDateTime(report.asOf, report.timezone));
  sheet.addRow([]);
  addBand(sheet, t("financeOverview.xlsxResults"), "section");
  addStyledRow(sheet, [
    t("financeOverview.category"),
    t("financeOverview.xlsxCurrentPeriod"),
    t("financeOverview.previous"),
    t("financeOverview.xlsxChangePercent"),
  ], "header");
  Object.entries(report.metrics).forEach(([key, metric], index) => {
    const highlighted = key === "revenue" || key === "netProfit";
    const row = addStyledRow(sheet, [
      t(`financeOverview.${key}`),
      metric.amount ?? missing,
      metric.previousAmount ?? missing,
      toPercentage(metric.changePercent),
    ], highlighted ? "highlight" : "body", !highlighted && index % 2 === 1);
    formatAmounts(row, 2, 3);
    alignRight(row.getCell(4), changeFormat);
    if (key === "netProfit" && metric.amount !== null) emphasizeSign(row.getCell(2), metric.amount);
  });
  const margin = addStyledRow(sheet, [t("financeOverview.grossMargin"), toPercentage(report.grossMarginPercent)]);
  alignRight(margin.getCell(2), percentFormat);
  sheet.addRow([]);
  addBand(sheet, t("financeOverview.xlsxSourceBreakdown"), "section");
  addStyledRow(sheet, [
    t("financeOverview.xlsxSource"),
    t("financeOverview.revenue"),
    t("financeOverview.cost"),
    t("financeOverview.grossProfit"),
  ], "header");
  Object.entries(report.sources).forEach(([source, values], index) => {
    const row = addStyledRow(sheet, [
      t(`financeOverview.source${source[0].toUpperCase()}${source.slice(1)}`),
      values.revenue,
      values.cost ?? missing,
      values.grossProfit ?? missing,
    ], "body", index % 2 === 1);
    formatAmounts(row, 2, 3, 4);
  });
}

function toPercentage(value: number | null) {
  return value === null ? missing : value / 100;
}

function addExpenseSheet(workbook: Workbook, report: FinanceOverviewResponse, t: Translate) {
  const sheet = addReportSheet(workbook, t("financeOverview.sheetExpenses"), [57, 23, 30]);
  addBand(sheet, t("financeOverview.xlsxExpenseBreakdown"), "title");
  addMetadata(sheet, t("financeOverview.periodColumn"), formatFinanceDateRange(report.period.startDate, report.period.endDate));
  if (!report.operatingExpense && !report.expenseCategories?.length) {
    addBand(sheet, t("financeOverview.xlsxNoExpenseData"), "note");
    return;
  }

  const status = (included: boolean) =>
    t(included ? "financeOverview.xlsxIncluded" : "financeOverview.xlsxExcluded");
  if (report.operatingExpense) {
    const { amount, supplierPayments, dmsgInvoiceFees } = report.operatingExpense;
    formatAmounts(addStyledRow(sheet, [t("financeOverview.operatingExpense"), amount], "highlight"), 2);
    formatAmounts(addStyledRow(sheet, [t("financeOverview.xlsxSupplierPayments"), supplierPayments, status(false)]), 2);
    formatAmounts(addStyledRow(sheet, [t("financeOverview.xlsxInvoiceFees"), dmsgInvoiceFees, status(true)], "body", true), 2);
    sheet.addRow([]);
  }

  if (!report.expenseCategories?.length) return;
  const header = addStyledRow(sheet, [
    t("financeOverview.category"),
    t("financeOverview.amount"),
    t("financeOverview.xlsxOperatingExpenseStatus"),
  ], "header");
  report.expenseCategories.forEach((category, index) => {
    const label = category.customName || t(`financeOverview.expense.${category.expenseType}`, {
      defaultValue: category.expenseType,
    });
    const row = addStyledRow(sheet, [label, category.amount, status(category.includedInOperatingExpense)], "body", index % 2 === 1);
    if (label.length > 50) row.height = 42;
    formatAmounts(row, 2);
  });
  freezeTableHeader(sheet, header);
}

export async function downloadFinanceWorkbook(report: FinanceOverviewResponse, t: Translate) {
  const { Workbook } = await import("exceljs");
  const workbook = createFinanceWorkbook(report, new Workbook(), t);
  const bytes = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `bao-cao-tai-chinh-${report.period.startDate}-${report.period.endDate}.xlsx`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
