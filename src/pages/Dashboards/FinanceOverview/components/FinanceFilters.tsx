import { useState } from "react";
import dayjs from "dayjs";
import type {
  FinanceOverviewGroup,
  FinanceOverviewPreset,
  FinanceOverviewSegment,
} from "types/financeOverview";
import { financeGroupTranslationKey } from "helpers/financeOverview";
import FinanceCustomerSelect from "./FinanceCustomerSelect";
import type { FinanceCustomerOption, FinanceFilterDraft } from "../types";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

interface FinanceFiltersProps {
  draft: FinanceFilterDraft;
  onDraftChange: (draft: FinanceFilterDraft) => void;
  onApply: () => void;
}

interface FilterErrors {
  startDate?: string;
  endDate?: string;
  customerId?: string;
}

const QUICK_PERIODS: FinanceOverviewPreset[] = ["today", "week", "month", "quarter"];
const GROUPS: FinanceOverviewGroup[] = ["day", "month", "quarter", "year"];

export default function FinanceFilters({
  draft,
  onDraftChange,
  onApply,
}: FinanceFiltersProps) {
  const t = useFinanceOverviewTranslation();
  const [submitted, setSubmitted] = useState(false);
  const errors = validateDraft(draft, t);

  const changePreset = (preset: FinanceOverviewPreset) => {
    onDraftChange({ ...draft, preset, startDate: undefined, endDate: undefined });
  };

  const changeSegment = (segment: FinanceOverviewSegment) => {
    onDraftChange({
      ...draft,
      segment,
      customerId: segment === "customer" ? draft.customerId : undefined,
      customerName: segment === "customer" ? draft.customerName : undefined,
    });
  };

  const selectCustomer = (customer: FinanceCustomerOption | null) => {
    onDraftChange({
      ...draft,
      customerId: customer?.id,
      customerName: customer?.name,
    });
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length === 0) onApply();
  };

  return (
    <form
      onSubmit={submit}
      aria-label={t("financeOverview.filters")}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zink-600 dark:bg-zink-700 md:p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="m-0 text-base font-semibold text-slate-900 dark:text-zink-50">
          {t("financeOverview.filters")}
        </h2>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-custom-500 px-4 text-sm font-semibold text-white transition hover:bg-custom-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("financeOverview.apply")}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Field label={t("financeOverview.period")} htmlFor="finance-preset">
          <select
            id="finance-preset"
            value={draft.preset}
            onChange={(event) => changePreset(event.target.value as FinanceOverviewPreset)}
            className={controlClass}
          >
            {QUICK_PERIODS.map((preset) => (
              <option key={preset} value={preset}>{t(`financeOverview.${preset}`)}</option>
            ))}
            <option value="custom">{t("financeOverview.custom")}</option>
          </select>
        </Field>
        <Field label={t("financeOverview.segment")} htmlFor="finance-segment">
          <select
            id="finance-segment"
            value={draft.segment}
            onChange={(event) => changeSegment(event.target.value as FinanceOverviewSegment)}
            className={controlClass}
          >
            {(["all", "retail", "customer", "dmsg"] as const).map((segment) => (
              <option key={segment} value={segment}>
                {t(`financeOverview.${segment}`)}
              </option>
            ))}
          </select>
        </Field>
        {draft.preset === "custom" && (
          <>
            <Field label={t("financeOverview.startDate")} htmlFor="finance-start-date">
              <input
                id="finance-start-date"
                type="date"
                value={draft.startDate ?? ""}
                max={localToday()}
                aria-invalid={submitted && Boolean(errors.startDate)}
                aria-describedby={submitted && errors.startDate ? "finance-start-error" : undefined}
                onChange={(event) => onDraftChange({ ...draft, startDate: event.target.value })}
                className={controlClass}
              />
              {submitted && errors.startDate && (
                <FieldError id="finance-start-error">{errors.startDate}</FieldError>
              )}
            </Field>
            <Field label={t("financeOverview.endDate")} htmlFor="finance-end-date">
              <input
                id="finance-end-date"
                type="date"
                value={draft.endDate ?? ""}
                max={localToday()}
                aria-invalid={submitted && Boolean(errors.endDate)}
                aria-describedby={submitted && errors.endDate ? "finance-end-error" : undefined}
                onChange={(event) => onDraftChange({ ...draft, endDate: event.target.value })}
                className={controlClass}
              />
              {submitted && errors.endDate && (
                <FieldError id="finance-end-error">{errors.endDate}</FieldError>
              )}
            </Field>
          </>
        )}
        <Field label={t("financeOverview.groupBy")} htmlFor="finance-group-by">
          <select
            id="finance-group-by"
            value={draft.groupBy ?? ""}
            onChange={(event) => onDraftChange({
              ...draft,
              groupBy: event.target.value
                ? event.target.value as FinanceOverviewGroup
                : undefined,
            })}
            className={controlClass}
          >
            <option value="">{t("financeOverview.auto")}</option>
            {GROUPS.map((group) => (
              <option key={group} value={group}>
                {t(financeGroupTranslationKey(group))}
              </option>
            ))}
          </select>
        </Field>
        {draft.segment === "customer" && (
          <div className="md:col-span-2 xl:col-span-2">
            <FinanceCustomerSelect
              selected={draft.customerId && draft.customerName
                ? { id: draft.customerId, name: draft.customerName }
                : null}
              onSelect={selectCustomer}
              label={t("financeOverview.customerSelect")}
              searchLabel={t("financeOverview.customerSearch")}
              loadingLabel={t("financeOverview.customerLoading")}
              errorLabel={t("financeOverview.customerError")}
              retryLabel={t("financeOverview.retry")}
              selectId="finance-customer"
            />
            {submitted && errors.customerId && (
              <FieldError id="finance-customer-error">{errors.customerId}</FieldError>
            )}
          </div>
        )}
      </div>
    </form>
  );
}

const controlClass = "form-input mt-1 w-full border-slate-200 bg-white text-slate-900 focus:border-custom-500 focus:outline-none focus:ring-2 focus:ring-custom-500/20 dark:border-zink-500 dark:bg-zink-700 dark:text-zink-100";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-slate-700 dark:text-zink-100"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return <p id={id} className="mt-1 text-xs text-red-600 dark:text-red-300">{children}</p>;
}

function validateDraft(
  draft: FinanceFilterDraft,
  translate: (key: string) => string,
): FilterErrors {
  const errors: FilterErrors = {};
  if (draft.preset === "custom") {
    if (!draft.startDate) errors.startDate = translate("financeOverview.startDateRequired");
    if (!draft.endDate) errors.endDate = translate("financeOverview.endDateRequired");
    if (draft.startDate && draft.endDate) {
      if (dayjs(draft.endDate).isBefore(dayjs(draft.startDate), "day")) {
        errors.endDate = translate("financeOverview.endDateBeforeStart");
      } else if (dayjs(draft.endDate).diff(dayjs(draft.startDate), "day") > 3659) {
        errors.endDate = translate("financeOverview.dateRangeTooLong");
      }
    }
  }
  if (draft.segment === "customer" && !draft.customerId) {
    errors.customerId = translate("financeOverview.customerRequired");
  }
  return errors;
}

function localToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
}
