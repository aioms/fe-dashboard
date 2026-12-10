import { useMemo } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import type { FinanceOverviewResponse } from "types/financeOverview";
import { formatFinanceDate, formatFinanceDateRange, formatFinanceVnd } from "helpers/financeOverview";
import FinanceTrendTable from "./FinanceTrendTable";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

interface FinanceTrendProps {
  report: FinanceOverviewResponse;
}

export default function FinanceTrend({ report }: FinanceTrendProps) {
  const t = useFinanceOverviewTranslation();
  const themeMode = document.documentElement.classList.contains("dark") ||
      document.documentElement.dataset.mode === "dark"
    ? "dark"
    : "light";
  const series = useMemo(() => [
    {
      name: t("financeOverview.revenueSeries"),
      data: report.series.map((bucket) => ({
        x: dateTimestamp(bucket.startDate),
        y: bucket.revenue,
      })),
    },
    {
      name: t("financeOverview.expensesSeries"),
      data: report.series.map((bucket) => ({
        x: dateTimestamp(bucket.startDate),
        y: bucket.expenses,
      })),
    },
    {
      name: t("financeOverview.netProfitSeries"),
      data: report.series.map((bucket) => ({
        x: dateTimestamp(bucket.startDate),
        y: bucket.netProfit,
      })),
    },
  ], [report.series, t]);
  const options = useMemo<ApexOptions>(() => ({
    chart: {
      type: "line",
      height: 320,
      background: "transparent",
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: "Public Sans, sans-serif",
      animations: { enabled: false },
    },
    theme: { mode: themeMode },
    colors: ["#2563eb", "#d97706", "#059669"],
    dataLabels: { enabled: false },
    stroke: { curve: "straight", width: 2, dashArray: [0, 5, 0] },
    markers: { size: 4, hover: { size: 6 } },
    grid: {
      borderColor: themeMode === "dark" ? "#475569" : "#cbd5e1",
      strokeDashArray: 3,
      yaxis: { lines: { show: true } },
    },
    xaxis: {
      type: "datetime",
      labels: {
        datetimeUTC: false,
        formatter: (value, timestamp) => {
          const time = typeof timestamp === "number" ? timestamp : Number(value);
          return Number.isFinite(time)
            ? new Date(time).toLocaleDateString("vi-VN", {
              month: "short",
              day: "numeric",
              timeZone: "Asia/Ho_Chi_Minh",
            })
            : value;
        },
      },
      axisBorder: { color: "#cbd5e1" },
      axisTicks: { color: "#cbd5e1" },
    },
    yaxis: {
      labels: {
        formatter: (value) => compactVnd(value),
      },
      axisBorder: { show: false },
    },
    tooltip: {
      shared: true,
      intersect: false,
      x: {
        formatter: (_value, context) => {
          const index = context.dataPointIndex;
          const bucket = report.series[index];
          return bucket
            ? bucket.startDate === bucket.endDate
              ? formatFinanceDate(bucket.startDate)
              : formatFinanceDateRange(bucket.startDate, bucket.endDate)
            : "";
        },
      },
      y: { formatter: (value) => formatFinanceVnd(value) },
    },
    legend: {
      position: "top",
      horizontalAlign: "left",
      labels: { colors: themeMode === "dark" ? "#e2e8f0" : "#475569" },
      markers: { size: 5 },
    },
    annotations: {
      yaxis: [{
        y: 0,
        borderColor: themeMode === "dark" ? "#94a3b8" : "#64748b",
        strokeDashArray: 4,
        label: {
          text: "0",
          style: { color: themeMode === "dark" ? "#e2e8f0" : "#475569" },
        },
      }],
    },
    noData: { text: t("financeOverview.noSeriesData") },
  }), [report.series, t, themeMode]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zink-600 dark:bg-zink-700 md:p-6">
      <div>
        <h2 className="m-0 text-lg font-semibold text-slate-900 dark:text-zink-50">
          {t("financeOverview.trendTitle")}
        </h2>
        <p className="mt-1 mb-0 text-sm text-slate-500 dark:text-zink-300">
          {t("financeOverview.trendDescription")}
        </p>
        {report.metrics.expenses.amount === null && (
          <p className="mb-0 mt-2 text-sm text-slate-600 dark:text-zink-200">
            {t("financeOverview.expensesNotApplicable")}
          </p>
        )}
        {report.warnings.some((warning) => warning.code === "missing_cost") && (
          <p className="mb-0 mt-2 text-sm text-amber-800 dark:text-amber-200">
            {t("financeOverview.missingCost")}
          </p>
        )}
      </div>
      <div className="mt-4 min-h-[20rem] overflow-hidden" aria-label={t("financeOverview.trendTitle")}>
        <Chart options={options} series={series} type="line" height={320} />
      </div>
      <FinanceTrendTable buckets={report.series} />
    </section>
  );
}

function dateTimestamp(date: string): number {
  return new Date(`${date}T12:00:00`).getTime();
}

function compactVnd(value: number): string {
  const formatter = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
  if (Math.abs(value) >= 1_000_000_000) {
    return `${formatter.format(value / 1_000_000_000)} tỷ ₫`;
  }
  if (Math.abs(value) >= 1_000_000) return `${formatter.format(value / 1_000_000)} triệu ₫`;
  if (Math.abs(value) >= 1_000) return `${formatter.format(value / 1_000)} nghìn ₫`;
  return `${value} ₫`;
}
