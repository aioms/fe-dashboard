import type { Workbook, Worksheet } from "exceljs";
import type { FinanceOverviewResponse } from "types/financeOverview";
import {
  financeGroupTranslationKey, financeWarningExportTranslationKey,
  formatFinanceDateRange, summarizeFinanceWarnings,
} from "helpers/financeOverview";
import type { FinanceExportTranslate } from "./exportFinanceXlsx";
import {
  addBand, addMetadata, addReportSheet, addStyledRow,
  emphasizeSign, formatAmounts, freezeTableHeader,
} from "./financeWorkbookStyles";

const profitBarWidth = 18;

export function addFinanceTrendSheet(
  workbook: Workbook,
  report: FinanceOverviewResponse,
  t: FinanceExportTranslate,
) {
  const sheet = addReportSheet(workbook, t("financeOverview.sheetTrend"), [30, 21, 21, 22, 32]);
  addBand(sheet, t("financeOverview.trendTitle"), "title");
  addMetadata(sheet, t("financeOverview.periodColumn"), formatFinanceDateRange(report.period.startDate, report.period.endDate));
  addMetadata(sheet, t("financeOverview.groupBy"), t(financeGroupTranslationKey(report.filters.groupBy)));
  sheet.addRow([]);
  if (report.series.length > 0) {
    addTrendTable(sheet, report.series, t);
  } else {
    addBand(sheet, t("financeOverview.xlsxNoTrendData"), "note");
  }
  addWarningSummaries(sheet, report.warnings, t);
}

function addTrendTable(
  sheet: Worksheet,
  series: FinanceOverviewResponse["series"],
  t: FinanceExportTranslate,
) {
  const header = addStyledRow(sheet, [
    t("financeOverview.periodColumn"),
    t("financeOverview.revenueSeries"),
    t("financeOverview.expensesSeries"),
    t("financeOverview.netProfitSeries"),
    t("financeOverview.xlsxProfitBars"),
  ], "header");
  const scale = series.reduce((max, bucket) => Math.max(max, Math.abs(bucket.netProfit ?? 0)), 0);
  series.forEach((bucket, index) => {
    const { netProfit } = bucket;
    const row = addStyledRow(sheet, [
      formatFinanceDateRange(bucket.startDate, bucket.endDate),
      bucket.revenue ?? "—",
      bucket.expenses ?? "—",
      netProfit ?? "—",
      profitBar(netProfit, scale),
    ], "body", index % 2 === 1);
    formatAmounts(row, 2, 3, 4);
    if (netProfit !== null) {
      emphasizeSign(row.getCell(4), netProfit);
      emphasizeSign(row.getCell(5), netProfit);
    }
  });
  freezeTableHeader(sheet, header);
}

function profitBar(value: number | null, scale: number) {
  if (value === null) return "—";
  if (value === 0) return "0";
  const length = Math.max(1, Math.round(Math.abs(value) / scale * profitBarWidth));
  return `${value < 0 ? "−" : "+"} ${"█".repeat(length)}`;
}

function addWarningSummaries(
  sheet: Worksheet,
  warnings: FinanceOverviewResponse["warnings"],
  t: FinanceExportTranslate,
) {
  const summaries = summarizeFinanceWarnings(warnings);
  const notes = new Set(
    summaries.map((warning) => {
      const message = t(financeWarningExportTranslationKey(warning.code, warning.source));
      const source = warning.code === "estimated_cost" ? undefined : warning.source;
      const start = warning.bucketStartDate ?? warning.startDate;
      const end = warning.bucketEndDate ?? warning.endDate;
      return [
        message,
        source && t(`financeOverview.source${source[0].toUpperCase()}${source.slice(1)}`),
        start && end && formatFinanceDateRange(start, end),
      ].filter(Boolean).join(" · ");
    }),
  );
  if (notes.size === 0) return;
  sheet.addRow([]);
  addBand(sheet, t("financeOverview.warning"), "section");
  notes.forEach((note) => {
    addBand(sheet, note, "note").height = 34;
  });
}
