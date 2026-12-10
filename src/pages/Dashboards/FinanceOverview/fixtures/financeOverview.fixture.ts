import type { FinanceOverviewResponse } from "types/financeOverview";

export const financeOverviewFixture: FinanceOverviewResponse = {
  asOf: "2026-10-02T10:00:00.000Z",
  timezone: "Asia/Ho_Chi_Minh",
  filters: { preset: "custom", segment: "all", groupBy: "day" },
  period: { startDate: "2026-10-01", endDate: "2026-10-02", isPartial: true },
  comparisonPeriod: {
    startDate: "2026-09-29",
    endDate: "2026-09-30",
    isPartial: true,
  },
  metrics: {
    revenue: { amount: 30_000, previousAmount: 20_000, changePercent: 50, direction: "up" },
    grossProfit: { amount: 20_000, previousAmount: 10_000, changePercent: 100, direction: "up" },
    expenses: { amount: 5_000, previousAmount: 4_000, changePercent: 25, direction: "up" },
    netProfit: { amount: -5_000, previousAmount: 6_000, changePercent: -183.3, direction: "down" },
    outstandingDebt: { amount: 0, previousAmount: 0, changePercent: 0, direction: "flat" },
  },
  grossMarginPercent: 66.7,
  sources: {
    orders: { revenue: 30_000, cost: 10_000, grossProfit: 20_000 },
    debtReceipts: { revenue: 0, cost: 0, grossProfit: 0 },
    dmsg: { revenue: 0, cost: 0, grossProfit: 0 },
  },
  expenseCategories: [{
    expenseType: "other",
    customName: "Packaging",
    amount: 5_000,
    includedInOperatingExpense: true,
  }],
  operatingExpense: { amount: 5_000, supplierPayments: 0, dmsgInvoiceFees: 0 },
  series: [
    {
      startDate: "2026-10-01",
      endDate: "2026-10-01",
      isPartial: true,
      revenue: 10_000,
      expenses: 2_000,
      netProfit: 3_000,
    },
    {
      startDate: "2026-10-02",
      endDate: "2026-10-02",
      isPartial: true,
      revenue: 20_000,
      expenses: 3_000,
      netProfit: -8_000,
    },
  ],
  hasActivity: true,
  warnings: [],
};
