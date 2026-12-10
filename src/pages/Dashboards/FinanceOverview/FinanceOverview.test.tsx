import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import FinanceFilters from "./components/FinanceFilters";
import FinanceKpiCard from "./components/FinanceKpiCard";
import FinancePrintReport from "./components/FinancePrintReport";
import FinanceWarnings from "./components/FinanceWarnings";
import type { FinanceFilterDraft } from "./types";
import { financeOverviewFixture } from "./fixtures/financeOverview.fixture";
import { formatFinanceVnd } from "helpers/financeOverview";

jest.mock("react-i18next", () => ({
  useTranslation: (_namespace: undefined, options: { lng: string }) => {
    if (options?.lng !== "vi") throw new Error(`Unexpected report language: ${options?.lng}`);
    return {
    t: (key: string, values?: Record<string, string>) =>
      values?.startDate && values.endDate
        ? `${values.startDate} – ${values.endDate}`
        : key,
    };
  },
}));
jest.mock("./components/FinanceCustomerSelect", () => ({
  __esModule: true,
  default: ({
    selected,
    onSelect,
    label,
    selectId,
  }: {
    selected: { id: string; name: string } | null;
    onSelect: (customer: { id: string; name: string } | null) => void;
    label: string;
    selectId: string;
  }) => (
    <select
      id={selectId}
      aria-label={label}
      value={selected?.id ?? ""}
      onChange={(event) => onSelect({ id: event.target.value, name: "Northwind Retail" })}
    >
      <option value="">Choose a customer</option>
      <option value="customer-1">Northwind Retail</option>
    </select>
  ),
}));

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean;
};
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true;

interface MountedView {
  container: HTMLDivElement;
  root: Root;
  unmount: () => void;
}

function mountView(): MountedView {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  return {
    container,
    root,
    unmount: () => {
      act(() => root.unmount());
      container.remove();
    },
  };
}

function changeValue(container: HTMLElement, selector: string, value: string): void {
  const input = container.querySelector<HTMLInputElement | HTMLSelectElement>(selector);
  if (!input) throw new Error(`Missing form control: ${selector}`);
  input.value = value;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function FilterHarness({
  initialDraft,
  onDraftChange,
  onApply,
}: {
  initialDraft: FinanceFilterDraft;
  onDraftChange?: (draft: FinanceFilterDraft) => void;
  onApply: () => void;
}) {
  const [draft, setDraft] = useState(initialDraft);
  return (
    <FinanceFilters
      draft={draft}
      onDraftChange={(next) => {
        setDraft(next);
        onDraftChange?.(next);
      }}
      onApply={onApply}
    />
  );
}

describe("Finance overview controls", () => {
  let view: MountedView;

  beforeEach(() => {
    view = mountView();
  });

  afterEach(() => view.unmount());


  it("requires a complete and ordered custom period before applying filters", () => {
    const onApply = jest.fn();
    act(() => view.root.render(
      <FilterHarness
        initialDraft={{ preset: "month", segment: "all" }}
        onApply={onApply}
      />,
    ));
    act(() => changeValue(view.container, "#finance-preset", "custom"));
    act(() => view.container.querySelector("form")?.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    ));

    expect(view.container.textContent).toContain("financeOverview.startDateRequired");
    expect(view.container.textContent).toContain("financeOverview.endDateRequired");
    expect(onApply).not.toHaveBeenCalled();
  });

  it("loads a named customer option and returns its id and name to the filter draft", async () => {
    const onDraftChange = jest.fn();
    const onApply = jest.fn();
    act(() => view.root.render(
      <FilterHarness
        initialDraft={{ preset: "month", segment: "customer" }}
        onDraftChange={onDraftChange}
        onApply={onApply}
      />,
    ));
    const customerSelect = view.container.querySelector<HTMLSelectElement>("#finance-customer");
    expect(customerSelect).not.toBeNull();
    expect(customerSelect?.querySelector('option[value="customer-1"]')?.textContent)
      .toBe("Northwind Retail");
    act(() => changeValue(view.container, "#finance-customer", "customer-1"));

    expect(onDraftChange).toHaveBeenCalledWith(expect.objectContaining({
      customerId: "customer-1",
      customerName: "Northwind Retail",
    }));
  });

  it("opens the KPI formula by keyboard and renders negative, positive, and unavailable values", () => {
    const commonProps = {
      metricKey: "netProfit" as const,
      label: "Net profit",
      formula: "Gross profit minus operating expenses.",
      accent: "green" as const,
      comparisonPeriod: financeOverviewFixture.comparisonPeriod,
    };
    const negativeMetric = financeOverviewFixture.metrics.netProfit;
    act(() => view.root.render(
      <FinanceKpiCard {...commonProps} metric={negativeMetric} />,
    ));
    expect(view.container.textContent).toContain(formatFinanceVnd(-5_000));
    expect(view.container.textContent).toContain("financeOverview.lost");

    const formulaButton = view.container.querySelector<HTMLButtonElement>("button");
    expect(formulaButton).not.toBeNull();
    act(() => formulaButton?.focus());
    expect(view.container.querySelector('[role="tooltip"]')?.textContent)
      .toContain("Gross profit minus operating expenses.");

    act(() => view.root.render(
      <FinanceKpiCard
        {...commonProps}
        metric={{ amount: 5_000, previousAmount: 2_000, changePercent: 150, direction: "up" }}
      />,
    ));
    expect(view.container.textContent).toContain(formatFinanceVnd(5_000));
    expect(view.container.textContent).not.toContain("financeOverview.lost");

    act(() => view.root.render(
      <FinanceKpiCard
        {...commonProps}
        metric={{ amount: 5_000, previousAmount: 0, changePercent: null, direction: "up" }}
      />,
    ));
    expect(view.container.textContent).toContain(formatFinanceVnd(0));
    expect(view.container.textContent).toContain("financeOverview.percentUnavailable");

    act(() => view.root.render(
      <FinanceKpiCard
        {...commonProps}
        metric={{ amount: 2_000, previousAmount: 2_000, changePercent: 0, direction: "flat" }}
      />,
    ));
    expect(view.container.textContent).toContain("financeOverview.trendFlatPercent");

    act(() => view.root.render(
      <FinanceKpiCard
        {...commonProps}
        metric={{
          amount: null,
          previousAmount: null,
          changePercent: null,
          direction: "unavailable",
          unavailableReason: "missing_cost",
        }}
      />,
    ));
    expect(view.container.textContent).toContain("—");
    expect(view.container.textContent).toContain("financeOverview.missingCost");
  });

  it("prints the operating expense bridge and bucket dates for missing cost", () => {
    const report = {
      ...financeOverviewFixture,
      expenseCategories: [{
        expenseType: "utilities",
        amount: 40_000,
        includedInOperatingExpense: true,
      }],
      operatingExpense: {
        amount: 50_000,
        supplierPayments: 60_000,
        dmsgInvoiceFees: 10_000,
      },
      warnings: [{
        code: "missing_cost" as const,
        source: "debtReceipts" as const,
        startDate: "2026-12-07",
        endDate: "2026-12-09",
        bucketStartDate: "2026-12-09",
        bucketEndDate: "2026-12-09",
      }],
    };
    act(() => view.root.render(<FinancePrintReport report={report} />));

    expect(view.container.textContent).toContain("financeOverview.supplierPayments");
    expect(view.container.textContent).toContain(formatFinanceVnd(-60_000));
    expect(view.container.textContent).toContain("financeOverview.invoiceFees");
    expect(view.container.textContent).toContain(formatFinanceVnd(10_000));
    expect(view.container.textContent).toContain("financeOverview.operatingExpense");
    expect(view.container.textContent).toContain(formatFinanceVnd(50_000));
    expect(view.container.textContent).toContain("09/12/2026");
    expect(view.container.textContent).toContain("financeOverview.sourceDebtReceipts");
    expect(view.container.textContent).toContain("07/12/2026 – 09/12/2026");
  });

  it("keeps order details collapsed in the UI and exports only a concise warning", () => {
    const warning = {
      code: "estimated_cost" as const,
      source: "orders" as const,
      orderCode: "DH-001",
      estimatedProducts: [{
        productName: "Sample product",
        productCode: "1001",
        quantity: 2,
      }],
    };
    act(() => view.root.render(<FinanceWarnings warnings={[warning]} />));

    expect(view.container.textContent).not.toContain("DH-001");
    const expandButton = view.container.querySelector<HTMLButtonElement>("button");
    expect(expandButton?.tagName).toBe("BUTTON");
    expandButton?.focus();
    expect(document.activeElement).toBe(expandButton);
    expect(expandButton?.getAttribute("aria-expanded")).toBe("false");
    const detailsRegion = view.container.querySelector<HTMLDivElement>("#finance-warning-details");
    expect(detailsRegion?.hasAttribute("hidden")).toBe(true);
    act(() => expandButton?.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(view.container.textContent).toContain("DH-001");
    expect(view.container.textContent).toContain("Sample product");
    expect(view.container.textContent).toContain("1001");
    expect(view.container.textContent).toContain("2");
    expect(view.container.textContent).toContain("financeOverview.warningEstimatedOrders");
    expect(view.container.textContent?.match(/financeOverview.warningEstimatedOrders/g)).toHaveLength(1);
    expect(view.container.querySelector("button")?.getAttribute("aria-expanded")).toBe("true");
    expect(detailsRegion?.hasAttribute("hidden")).toBe(false);
    act(() => view.container.querySelector("button")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    ));
    expect(view.container.textContent).not.toContain("DH-001");
    expect(detailsRegion?.hasAttribute("hidden")).toBe(true);

    act(() => view.root.render(
      <FinancePrintReport report={{
        ...financeOverviewFixture,
        warnings: [
          warning,
          { ...warning, orderCode: "DH-002" },
          { code: "estimated_cost", source: "debtReceipts" },
        ],
      }} />,
    ));
    expect(view.container.textContent).toContain("financeOverview.warningEstimatedExportOrders");
    expect(view.container.textContent).toContain("financeOverview.warningEstimatedExportDebtReceipts");
    expect(view.container.textContent?.match(/financeOverview.warningEstimatedExportOrders/g)).toHaveLength(1);
    expect(view.container.textContent).not.toContain("DH-001");
    expect(view.container.textContent).not.toContain("Sample product");
  });

  it("shows payment reconciliation guidance and uses a short print note", () => {
    const warning = { code: "unreconciled_receipt", source: "debtReceipts" } as const;
    act(() => view.root.render(<FinanceWarnings warnings={[warning]} />));
    expect(view.container.textContent).toContain("financeOverview.warningUnreconciledReceipt");

    act(() => view.root.render(
      <FinancePrintReport report={{ ...financeOverviewFixture, warnings: [warning, warning] }} />,
    ));
    expect(view.container.textContent?.match(/financeOverview.warningUnreconciledReceiptExport/g))
      .toHaveLength(1);
  });

  it("uses receipt-specific guidance when estimated cost comes from customer receipts", () => {
    act(() => view.root.render(
      <FinanceWarnings warnings={[{
        code: "estimated_cost",
        source: "debtReceipts",
      }]} />,
    ));

    expect(view.container.textContent).toContain("financeOverview.warningEstimatedDebtReceipts");
    expect(view.container.textContent).not.toContain("financeOverview.warningEstimatedOrders");
    expect(view.container.textContent).not.toContain("financeOverview.warningOrder");
    expect(view.container.querySelector("button")).toBeNull();
  });
});
