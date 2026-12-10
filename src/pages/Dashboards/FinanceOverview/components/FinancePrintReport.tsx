import type { FinanceOverviewResponse } from "types/financeOverview";
import {
  financeGroupTranslationKey,
  financeWarningExportTranslationKey,
  summarizeFinanceWarnings,
  formatFinanceVnd,
  formatFinancePercent,
  formatFinanceDate,
  formatFinanceDateRange,
  formatFinanceDateTime,
} from "helpers/financeOverview";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";
import "../financeOverview.scss";

interface FinancePrintReportProps {
  report: FinanceOverviewResponse;
}

export default function FinancePrintReport({ report }: FinancePrintReportProps) {
  const t = useFinanceOverviewTranslation();
  const warningSummaries = summarizeFinanceWarnings(report.warnings);
  return (
    <article className="finance-overview-print">
      <header className="finance-print-header">
        <h1>{t("financeOverview.title")}</h1>
        <p>{t("financeOverview.periodSummary", {
          startDate: formatFinanceDate(report.period.startDate),
          endDate: formatFinanceDate(report.period.endDate),
          segment: t(`financeOverview.${report.filters.segment}`),
        })}</p>
        <p>{t("financeOverview.comparison", {
          startDate: formatFinanceDate(report.comparisonPeriod.startDate),
          endDate: formatFinanceDate(report.comparisonPeriod.endDate),
        })}</p>
        <p>{t("financeOverview.printGenerated", { date: formatFinanceDateTime(report.asOf, report.timezone) })}</p>
        {report.filters.customerName && (
          <p>{t("financeOverview.customerNameSummary", {
            name: report.filters.customerName,
          })}</p>
        )}
        <p>{t("financeOverview.chartGroupingSummary", {
          grouping: t(financeGroupTranslationKey(report.filters.groupBy)),
        })}</p>
      </header>
      <section>
        <h2>{t("financeOverview.title")}</h2>
        <table>
          <thead>
            <tr>
              <th>{t("financeOverview.category")}</th>
              <th>{t("financeOverview.amount")}</th>
              <th>{t("financeOverview.previous")}</th>
              <th>{t("financeOverview.change")}</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(report.metrics).map(([key, metric]) => (
              <tr key={key}>
                <th scope="row">{t(`financeOverview.${key}`)}</th>
                <td>{formatFinanceVnd(metric.amount)}</td>
                <td>{formatFinanceVnd(metric.previousAmount)}</td>
                <td>{metric.changePercent === null
                  ? "—"
                  : formatFinancePercent(metric.changePercent)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">{t("financeOverview.grossMargin")}</th>
              <td colSpan={3}>{report.grossMarginPercent === null
                ? "—"
                : formatFinancePercent(report.grossMarginPercent)}</td>
            </tr>
          </tbody>
        </table>
      </section>
      <section>
        <h2>{t("financeOverview.grossProfit")}</h2>
        <table>
          <thead>
            <tr>
              <th>{t("financeOverview.category")}</th>
              <th>{t("financeOverview.revenue")}</th>
              <th>{t("financeOverview.cost")}</th>
              <th>{t("financeOverview.grossProfit")}</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(report.sources).map(([source, values]) => (
              <tr key={source}>
                <th scope="row">{t(`financeOverview.source${source[0].toUpperCase()}${source.slice(1)}`)}</th>
                <td>{formatFinanceVnd(values.revenue)}</td>
                <td>{formatFinanceVnd(values.cost)}</td>
                <td>{formatFinanceVnd(values.grossProfit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {report.expenseCategories && (
        <section>
          <h2>{t("financeOverview.expenses")}</h2>
          <table>
            <thead>
              <tr>
                <th>{t("financeOverview.category")}</th>
                <th>{t("financeOverview.amount")}</th>
                <th>{t("financeOverview.operatingExpense")}</th>
              </tr>
            </thead>
            <tbody>
              {report.expenseCategories.map((category) => (
                <tr key={`${category.expenseType}-${category.customName ?? ""}`}>
                  <th scope="row">{category.customName || t(`financeOverview.expense.${category.expenseType}`, { defaultValue: category.expenseType })}</th>
                  <td>{formatFinanceVnd(category.amount)}</td>
                  <td>{category.includedInOperatingExpense ? t("financeOverview.included") : t("financeOverview.excluded")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {report.operatingExpense && (
            <div className="finance-print-expense-bridge">
              <h3>{t("financeOverview.operatingExpense")}</h3>
              <table>
                <tbody>
                  <tr>
                    <th scope="row">{t("financeOverview.expenses")}</th>
                    <td>{formatFinanceVnd(report.metrics.expenses.amount)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t("financeOverview.supplierPayments")}</th>
                    <td>{formatFinanceVnd(-report.operatingExpense.supplierPayments)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t("financeOverview.invoiceFees")}</th>
                    <td>{formatFinanceVnd(report.operatingExpense.dmsgInvoiceFees)}</td>
                  </tr>
                  <tr>
                    <th scope="row">{t("financeOverview.operatingExpense")}</th>
                    <td>{formatFinanceVnd(report.operatingExpense.amount)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      <section>
        <h2>{t("financeOverview.trendTitle")}</h2>
        <table>
          <thead>
            <tr>
              <th>{t("financeOverview.periodColumn")}</th>
              <th>{t("financeOverview.revenueSeries")}</th>
              <th>{t("financeOverview.expensesSeries")}</th>
              <th>{t("financeOverview.netProfitSeries")}</th>
            </tr>
          </thead>
          <tbody>
            {report.series.map((bucket) => (
              <tr key={`${bucket.startDate}-${bucket.endDate}`}>
                <th scope="row">{formatFinanceDateRange(bucket.startDate, bucket.endDate)}</th>
                <td>{formatFinanceVnd(bucket.revenue)}</td>
                <td>{formatFinanceVnd(bucket.expenses)}</td>
                <td>{formatFinanceVnd(bucket.netProfit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section>
        <h2>{t("financeOverview.warning")}</h2>
        {warningSummaries.length === 0
          ? <p>{t("financeOverview.noWarnings")}</p>
          : (
            <ul>
              {warningSummaries.map((warning) => (
                <li key={[
                  warning.code,
                  warning.source ?? "all",
                  warning.startDate ?? "",
                  warning.endDate ?? "",
                  warning.bucketStartDate ?? "",
                  warning.bucketEndDate ?? "",
                ].join("-")}>
                  {t(financeWarningExportTranslationKey(warning.code, warning.source))}
                  {warning.source && warning.code !== "estimated_cost" && (
                    <span>{` · ${t(`financeOverview.source${warning.source[0].toUpperCase()}${warning.source.slice(1)}`)}`}</span>
                  )}
                  {warning.startDate && warning.endDate && (
                    <span>{` · ${t("financeOverview.warningBucket", {
                      startDate: formatFinanceDate(warning.startDate),
                      endDate: formatFinanceDate(warning.endDate),
                    })}`}</span>
                  )}
                  {warning.bucketStartDate && warning.bucketEndDate && (
                    <span>{` · ${t("financeOverview.warningBucket", {
                      startDate: formatFinanceDate(warning.bucketStartDate),
                      endDate: formatFinanceDate(warning.bucketEndDate),
                    })}`}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
      </section>
    </article>
  );
}
