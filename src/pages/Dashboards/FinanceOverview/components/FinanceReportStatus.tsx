import { AlertCircle, Loader2 } from "lucide-react";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

interface FinanceReportStatusProps {
  status: "idle" | "loading" | "failed";
  onRetry: () => void;
}

export default function FinanceReportStatus({ status, onRetry }: FinanceReportStatusProps) {
  const t = useFinanceOverviewTranslation();

  if (status === "failed") {
    return (
      <section
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200"
      >
        <div className="flex items-start gap-3">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <h2 className="m-0 text-base font-semibold">{t("financeOverview.errorTitle")}</h2>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex min-h-10 items-center rounded-md bg-white px-3 text-sm font-semibold text-red-800 shadow-sm ring-1 ring-inset ring-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:bg-zink-700 dark:text-red-200 dark:ring-red-800 dark:hover:bg-zink-600"
            >
              {t("financeOverview.retry")}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-28 items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-600 shadow-sm dark:border-zink-600 dark:bg-zink-700 dark:text-zink-200"
    >
      <Loader2 aria-hidden="true" className="size-5 animate-spin text-custom-600" />
      {t("financeOverview.loading")}
    </div>
  );
}
