# Finance Overview Dashboard

## Purpose

The authenticated `/revenue` page displays the backend finance overview from a
single applied filter snapshot. The page keeps draft controls separate from the
currently applied report and sends no financial calculations to the browser.

## Data flow

```mermaid
flowchart LR
  F[Filter draft] --> V[Validate on apply]
  V --> T[Finance overview thunk]
  T --> A[Typed API client with abort signal]
  A --> B[Authenticated backend endpoint]
  B --> R[requestId and filter-key guarded reducer]
  R --> U[KPI, detail, chart, composition and export]
```

- API functions live in `src/apis/financeOverview/`; components do not issue
  raw HTTP requests.
- The reducer records the active request ID and canonical filter key. A stale
  response cannot replace a newer report. Changing applied filters hides the
  previous report and disables export until the matching request succeeds.
- The customer selector uses the existing customer thunk and server-side name
  search. It aborts replaced requests and commits the customer ID only after
  selection.
- User-facing text is registered in English and Vietnamese locale files. The
  active dashboard language remains unchanged.

## Page structure

`index.tsx` coordinates route state and sections. Filters, KPI cards, detail
panels, trend table/chart, composition, warnings, export menu, and print report
are separate components under `components/`. Pure date, currency, and warning
label helpers are kept outside page orchestration.

The page provides loading, retryable error, empty-period, and success states.
KPI formula controls work with focus and touch. Detail panels close on Escape
and restore focus to their trigger. Historical data is available as an
accessible table below the ApexCharts visualization.

The trend table, expense detail, and expense composition show up to 10 entries
per page. Report notes show up to five. Each uses independent display pagination
on the current aggregate response and starts at page one after filters are
applied. Page changes require no requests. Expense reconciliation totals are
shown on every expense detail page. The chart, KPIs, print and Excel still use
the full report snapshot.

Estimated-cost notes explain when the report uses the current catalog purchase cost.
Unreconciled receipt warnings guide users to compare the adjusted amount due,
collections and refunds. Their related report or comparison periods appear in
the expanded notes. Exports contain one short note per warning type and source.
Each affected order has a separate, paginated block with product name, code, and
quantity. The UI starts collapsed and exposes an accessible toggle. Print and
Excel always contain the complete detail list.

## Export snapshot

- Excel is created from the same typed report object used by the visible page.
  VND amounts remain numeric cells; custom `OTHER` expense names remain text.
- The Excel workbook contains Overview, Expenses, and Trend sheets, including
  applied customer/grouping, comparison period, report timestamp, and warnings.
- The workbook uses numeric VND and percentage cells, highlighted totals, and
  frozen headers on detail tables. Trend bars show the sign of net profit and
  scale against the largest absolute net profit in the exported period.
- Excel and print exports contain short warning summaries without individual
  order or product details.
- Print uses a dedicated multi-page A4 document rendered from that same report
  object and the browser print dialog. The application shell is hidden only in
  print media styles.
- Both export actions are unavailable while the report is loading or failed.

## Edge cases

- An incomplete, reversed, overlong, or future custom period stays in draft
  state and shows a field-level error without replacing the applied report.
- Narrow segments show expense and net-profit values as unavailable; zero is
  still displayed as zero. The chart table shows null series as an em dash.
- Previous-period amounts remain visible when percentage growth is undefined.
- The dashboard does not persist report snapshots or recompute finance rules.

## Evidence

- Reducer request ordering and retry: `src/slices/financeOverview/financeOverview.test.ts`.
- Filter, named-customer wiring, keyboard tooltip, negative/positive/null KPI
  rendering: `src/pages/Dashboards/FinanceOverview/FinanceOverview.test.tsx`.
- Numeric workbook values and custom expense labels:
  `src/pages/Dashboards/FinanceOverview/helpers/exportFinanceXlsx.test.ts`.
- Build: `yarn build`; full test and live-browser proof are recorded in the
  feature execution log at the workspace root.
