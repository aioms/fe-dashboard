import type { FinanceOverviewResponse } from "types/financeOverview";
import type { FinanceBreakdownSection } from "../types";
import FinanceKpiCard from "./FinanceKpiCard";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

interface FinanceKpiGridProps {
  report: FinanceOverviewResponse;
  onOpenBreakdown: (section: FinanceBreakdownSection, target: HTMLButtonElement) => void;
}

export default function FinanceKpiGrid({ report, onOpenBreakdown }: FinanceKpiGridProps) {
  const t = useFinanceOverviewTranslation();
  return (
    <section aria-label={t("financeOverview.title")}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <FinanceKpiCard
          metricKey="revenue"
          label={t("financeOverview.revenue")}
          metric={report.metrics.revenue}
          formula={t("financeOverview.revenueFormula")}
          accent="blue"
          comparisonPeriod={report.comparisonPeriod}
          detailAction={(target) => onOpenBreakdown("revenue", target)}
        />
        <FinanceKpiCard
          metricKey="grossProfit"
          label={t("financeOverview.grossProfit")}
          metric={report.metrics.grossProfit}
          formula={t("financeOverview.grossProfitFormula")}
          accent="teal"
          marginPercent={report.grossMarginPercent}
          comparisonPeriod={report.comparisonPeriod}
          detailAction={(target) => onOpenBreakdown("grossProfit", target)}
        />
        <FinanceKpiCard
          metricKey="expenses"
          label={t("financeOverview.expenses")}
          metric={report.metrics.expenses}
          formula={t("financeOverview.expensesFormula")}
          accent="amber"
          comparisonPeriod={report.comparisonPeriod}
          detailAction={(target) => onOpenBreakdown("expenses", target)}
        />
        <FinanceKpiCard
          metricKey="netProfit"
          label={t("financeOverview.netProfit")}
          metric={report.metrics.netProfit}
          formula={t("financeOverview.netProfitFormula")}
          accent="green"
          comparisonPeriod={report.comparisonPeriod}
        />
        <FinanceKpiCard
          metricKey="outstandingDebt"
          label={t("financeOverview.outstandingDebt")}
          metric={report.metrics.outstandingDebt}
          formula={t("financeOverview.debtFormula")}
          accent="yellow"
          comparisonPeriod={report.comparisonPeriod}
        />
      </div>
    </section>
  );
}
