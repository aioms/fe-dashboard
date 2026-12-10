import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Info, Minus } from "lucide-react";
import type {
  FinanceOverviewMetric,
  FinanceOverviewPeriod,
} from "types/financeOverview";
import { formatFinancePercent, formatFinanceVnd } from "helpers/financeOverview";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

interface FinanceKpiCardProps {
  metricKey: "revenue" | "grossProfit" | "expenses" | "netProfit" | "outstandingDebt";
  label: string;
  metric: FinanceOverviewMetric;
  formula: string;
  accent: "blue" | "teal" | "amber" | "green" | "yellow";
  marginPercent?: number | null;
  comparisonPeriod: FinanceOverviewPeriod;
  detailAction?: (target: HTMLButtonElement) => void;
}

const ACCENTS = {
  blue: "text-blue-700 dark:text-blue-300",
  teal: "text-teal-700 dark:text-teal-300",
  amber: "text-amber-700 dark:text-amber-300",
  green: "text-green-700 dark:text-green-300",
  yellow: "text-yellow-700 dark:text-yellow-300",
};

export default function FinanceKpiCard({
  metricKey,
  label,
  metric,
  formula,
  accent,
  marginPercent,
  comparisonPeriod,
  detailAction,
}: FinanceKpiCardProps) {
  const t = useFinanceOverviewTranslation();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const tooltipId = `finance-kpi-tooltip-${metricKey}`;
  const isOpen = hovered || focused || pinned;
  const difference = metric.amount !== null && metric.previousAmount !== null
    ? metric.amount - metric.previousAmount
    : null;
  const trendText = getTrendText(metric, difference, t);

  return (
    <article className="relative min-w-0 rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-zink-600 dark:bg-zink-700">
      <div className="flex min-h-8 items-start justify-between gap-2">
        <h3 className={`m-0 text-sm font-semibold leading-5 ${ACCENTS[accent]}`}>
          {label}
        </h3>
        <button
          type="button"
          aria-label={`${t("financeOverview.formula")}: ${label}`}
          aria-describedby={isOpen ? tooltipId : undefined}
          aria-expanded={isOpen}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onClick={() => setPinned((value) => !value)}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-custom-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 dark:text-zink-200 dark:hover:bg-zink-600 dark:hover:text-custom-300"
        >
          <Info aria-hidden="true" className="size-4" />
        </button>
      </div>
      {isOpen && (
        <div
          id={tooltipId}
          role="tooltip"
          className="absolute right-2 top-11 z-30 w-64 rounded-md border border-slate-200 bg-white p-3 text-sm font-normal text-slate-700 shadow-lg dark:border-zink-500 dark:bg-zink-800 dark:text-zink-100"
        >
          <p className="mb-1 font-semibold">{t("financeOverview.formula")}</p>
          <p className="m-0 leading-5">{formula}</p>
          {metric.previousAmount !== null && (
            <p className="mt-2 mb-0 text-xs text-slate-500 dark:text-zink-300">
              {t("financeOverview.comparison", {
                startDate: comparisonPeriod.startDate,
                endDate: comparisonPeriod.endDate,
              })}
            </p>
          )}
        </div>
      )}
      <p className="mt-4 mb-1 break-words text-2xl font-bold tabular-nums leading-tight text-slate-950 dark:text-zink-50 sm:text-3xl">
        {formatFinanceVnd(metric.amount)}
      </p>
      {metricKey === "netProfit" && metric.amount !== null && metric.amount < 0 && (
        <p className="mb-1 text-xs font-semibold text-red-700 dark:text-red-300">
          {t("financeOverview.lost")}
        </p>
      )}
      {metricKey === "grossProfit" && marginPercent !== undefined && (
        <p className="mb-1 text-xs text-slate-600 dark:text-zink-200">
          {t("financeOverview.grossMargin")}: {marginPercent === null
            ? "—"
            : formatFinancePercent(marginPercent)}
        </p>
      )}
      <div className="mt-3 flex min-h-6 items-center gap-1.5 text-xs font-medium">
        <TrendIcon direction={metric.direction} />
        <span className={trendColor(metric.direction)}>{trendText}</span>
      </div>
      {metric.previousAmount !== null && (
        <p className="mt-1 mb-0 text-xs leading-5 text-slate-500 dark:text-zink-300">
          {t("financeOverview.previousValue", {
            amount: formatFinanceVnd(metric.previousAmount),
          })}
          {metric.amount !== null && metric.changePercent === null && (
            <span>{` · ${t("financeOverview.percentUnavailable")}`}</span>
          )}
        </p>
      )}
      {metric.previousAmount === null && metric.previousUnavailableReason === "missing_cost" && (
        <p className="mt-1 mb-0 text-xs leading-5 text-slate-500 dark:text-zinc-300">
          {t("financeOverview.previousValue", {
            amount: t("financeOverview.missingCost"),
          })}
        </p>
      )}
      {metric.amount === null && metric.unavailableReason && (
        <p className="mt-2 mb-0 text-xs leading-5 text-slate-500 dark:text-zink-300">
          {reasonText(metric.unavailableReason, t)}
        </p>
      )}
      {detailAction && (
        <button
          type="button"
          onClick={(event) => detailAction(event.currentTarget)}
          className="mt-3 min-h-10 rounded-sm text-sm font-semibold text-custom-700 underline decoration-custom-300 underline-offset-4 hover:text-custom-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 dark:text-custom-300 dark:hover:text-custom-200"
        >
          {t("financeOverview.detail")}
        </button>
      )}
    </article>
  );
}

function TrendIcon({ direction }: { direction: FinanceOverviewMetric["direction"] }) {
  if (direction === "up") return <ArrowUpRight aria-hidden="true" className="size-4" />;
  if (direction === "down") return <ArrowDownRight aria-hidden="true" className="size-4" />;
  return <Minus aria-hidden="true" className="size-4" />;
}

function trendColor(direction: FinanceOverviewMetric["direction"]): string {
  if (direction === "up") return "text-green-700 dark:text-green-300";
  if (direction === "down") return "text-red-700 dark:text-red-300";
  return "text-slate-500 dark:text-zink-300";
}

function getTrendText(
  metric: FinanceOverviewMetric,
  difference: number | null,
  translate: (key: string, options?: Record<string, unknown>) => string,
): string {
  if (metric.direction === "flat") {
    return metric.changePercent === null
      ? translate("financeOverview.trendFlat")
      : translate("financeOverview.trendFlatPercent", {
        percent: formatFinancePercent(metric.changePercent),
      });
  }
  if (metric.direction === "unavailable" || difference === null) {
    return translate("financeOverview.trendUnavailable");
  }
  const amount = metric.changePercent === null
    ? formatFinanceVnd(Math.abs(difference))
    : formatFinancePercent(Math.abs(metric.changePercent));
  return translate(
    metric.direction === "up"
      ? "financeOverview.trendUp"
      : "financeOverview.trendDown",
    { percent: amount },
  );
}

function reasonText(
  reason: string,
  translate: (key: string) => string,
): string {
  if (reason === "missing_cost") return translate("financeOverview.missingCost");
  if (reason === "not_applicable") {
    return translate("financeOverview.expensesNotApplicable");
  }
  return translate("financeOverview.notApplicable");
}
