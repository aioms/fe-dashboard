import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { getCustomersThunk } from "slices/customer/thunk";
import type { RootState } from "slices";
import type { FinanceCustomerOption } from "../types";

interface FinanceCustomerSelectProps {
  selected: FinanceCustomerOption | null;
  onSelect: (customer: FinanceCustomerOption | null) => void;
  label: string;
  searchLabel: string;
  loadingLabel: string;
  errorLabel: string;
  retryLabel: string;
  selectId: string;
}

type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;

export default function FinanceCustomerSelect({
  selected,
  onSelect,
  label,
  searchLabel,
  loadingLabel,
  errorLabel,
  retryLabel,
  selectId,
}: FinanceCustomerSelectProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [keyword, setKeyword] = useState("");
  const [settledKeyword, setSettledKeyword] = useState("");
  const [customers, setCustomers] = useState<FinanceCustomerOption[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSettledKeyword(keyword.trim());
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [keyword]);

  useEffect(() => {
    let active = true;
    const task = dispatch(getCustomersThunk({
      page: 1,
      limit: 25,
      keyword: settledKeyword,
    }));
    setStatus("loading");
    task.unwrap().then((response) => {
      if (!active) return;
      const records = Array.isArray(response.data) ? response.data : [];
      const options = records.flatMap((record: { id?: string; name?: string }) =>
        record.id && record.name
          ? [{ id: String(record.id), name: String(record.name) }]
          : []
      );
      setCustomers(options);
      setStatus("idle");
    }).catch(() => {
      if (active) setStatus("failed");
    });
    return () => {
      active = false;
      task.abort();
    };
  }, [dispatch, requestVersion, settledKeyword]);

  const options = useMemo(() => {
    if (!selected || customers.some((customer) => customer.id === selected.id)) {
      return customers;
    }
    return [selected, ...customers];
  }, [customers, selected]);

  return (
    <div className="space-y-2">
      <label
        htmlFor={`${selectId}-search`}
        className="block text-sm font-medium text-slate-700 dark:text-zink-100"
      >
        {searchLabel}
      </label>
      <input
        id={`${selectId}-search`}
        type="search"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        placeholder={searchLabel}
        className="form-input w-full border-slate-200 dark:border-zink-500 dark:bg-zink-700 dark:text-zink-100 focus:border-custom-500 focus:outline-none focus:ring-2 focus:ring-custom-500/20"
      />
      <label
        htmlFor={selectId}
        className="block text-sm font-medium text-slate-700 dark:text-zink-100"
      >
        {label}
      </label>
      <select
        id={selectId}
        value={selected?.id ?? ""}
        onChange={(event) => {
          const customer = options.find((option) => option.id === event.target.value);
          onSelect(customer ?? null);
        }}
        aria-busy={status === "loading"}
        className="form-input w-full border-slate-200 dark:border-zink-500 dark:bg-zink-700 dark:text-zink-100 focus:border-custom-500 focus:outline-none focus:ring-2 focus:ring-custom-500/20"
      >
        <option value="">{label}</option>
        {options.map((customer) => (
          <option key={customer.id} value={customer.id}>{customer.name}</option>
        ))}
      </select>
      {status === "loading" && (
        <p className="text-xs text-slate-500 dark:text-zink-300">{loadingLabel}</p>
      )}
      {status === "failed" && (
        <div className="flex items-center justify-between gap-3 text-xs text-red-600 dark:text-red-300">
          <span>{errorLabel}</span>
          <button
            type="button"
            onClick={() => setRequestVersion((version) => version + 1)}
            className="rounded underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500"
          >
            {retryLabel}
          </button>
        </div>
      )}
    </div>
  );
}
