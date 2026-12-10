import type {
  FinanceOverviewFilters,
  FinanceOverviewSegment,
} from "types/financeOverview";

export interface FinanceFilterDraft extends FinanceOverviewFilters {
  customerName?: string;
}

export interface FinanceCustomerOption {
  id: string;
  name: string;
}

export type FinanceBreakdownSection = "revenue" | "grossProfit" | "expenses";

export function toFinanceOverviewFilters(
  draft: FinanceFilterDraft,
): FinanceOverviewFilters {
  return {
    preset: draft.preset,
    segment: draft.segment,
    ...(draft.preset === "custom"
      ? { startDate: draft.startDate, endDate: draft.endDate }
      : {}),
    ...(draft.segment === "customer" && draft.customerId
      ? { customerId: draft.customerId }
      : {}),
    ...(draft.groupBy ? { groupBy: draft.groupBy } : {}),
  };
}

export function segmentLabelKey(segment: FinanceOverviewSegment): string {
  return `financeOverview.${segment}`;
}
