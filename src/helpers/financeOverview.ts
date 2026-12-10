import type {
  FinanceOverviewGroup,
  FinanceOverviewWarning,
} from "types/financeOverview";

const vndFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export function formatFinanceVnd(amount: number | null): string {
  if (amount === null) return "—";
  return vndFormatter.format(Object.is(amount, -0) ? 0 : amount);
}

export function formatFinancePercent(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(amount)}%`;
}

export function formatFinanceDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return date;

  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export function formatFinanceDateRange(startDate: string, endDate: string): string {
  const start = formatFinanceDate(startDate);
  if (startDate === endDate) return start;
  return `${start} – ${formatFinanceDate(endDate)}`;
}

export function formatFinanceDateTime(value: string, timezone: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: timezone,
  }).format(date);
}

const WARNING_TRANSLATION_KEYS: Record<
  FinanceOverviewWarning["code"],
  string
> = {
  estimated_cost: "financeOverview.warningEstimatedGeneric",
  missing_cost: "financeOverview.warningMissing",
  unreconciled_receipt: "financeOverview.warningUnreconciledReceipt",
  legacy_debt_returns: "financeOverview.warningLegacyReturns",
  recalculated_history: "financeOverview.warningRecalculated",
};

export function financeWarningTranslationKey(
  code: FinanceOverviewWarning["code"],
  source?: FinanceOverviewWarning["source"],
): string {
  if (code === "estimated_cost") return financeEstimatedWarningTranslationKey(source);
  return WARNING_TRANSLATION_KEYS[code];
}

export function financeWarningExportTranslationKey(
  code: FinanceOverviewWarning["code"],
  source?: FinanceOverviewWarning["source"],
): string {
  if (code === "estimated_cost") {
    if (source === "orders") return "financeOverview.warningEstimatedExportOrders";
    if (source === "debtReceipts") return "financeOverview.warningEstimatedExportDebtReceipts";
    return "financeOverview.warningEstimatedExportGeneric";
  }
  if (code === "missing_cost") return "financeOverview.warningMissingExport";
  if (code === "unreconciled_receipt") return "financeOverview.warningUnreconciledReceiptExport";
  return financeWarningTranslationKey(code);
}

export function financeEstimatedWarningTranslationKey(
  source?: FinanceOverviewWarning["source"],
): string {
  if (source === "orders") return "financeOverview.warningEstimatedOrders";
  if (source === "debtReceipts") return "financeOverview.warningEstimatedDebtReceipts";
  return "financeOverview.warningEstimatedGeneric";
}

export function summarizeFinanceWarnings(
  warnings: FinanceOverviewWarning[],
): FinanceOverviewWarning[] {
  const summaries = new Map<string, FinanceOverviewWarning>();
  for (const warning of warnings) {
    const key = [
      warning.code,
      warning.source ?? "all",
      warning.startDate ?? "",
      warning.endDate ?? "",
      warning.bucketStartDate ?? "",
      warning.bucketEndDate ?? "",
    ].join(":");
    if (!summaries.has(key)) {
      summaries.set(key, {
        code: warning.code,
        ...(warning.source ? { source: warning.source } : {}),
        ...(warning.startDate ? { startDate: warning.startDate } : {}),
        ...(warning.endDate ? { endDate: warning.endDate } : {}),
        ...(warning.bucketStartDate ? { bucketStartDate: warning.bucketStartDate } : {}),
        ...(warning.bucketEndDate ? { bucketEndDate: warning.bucketEndDate } : {}),
      });
    }
  }
  return Array.from(summaries.values());
}

export function financeGroupTranslationKey(group: FinanceOverviewGroup): string {
  if (group === "month") return "financeOverview.monthGroup";
  if (group === "quarter") return "financeOverview.quarterGroup";
  return `financeOverview.${group}`;
}
