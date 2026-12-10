import type { ReactNode } from "react";
import useInventoryAnalysisTranslation from "../useInventoryAnalysisTranslation";

interface InventoryAnalysisStatusProps {
  status: "idle" | "loading" | "succeeded" | "failed";
  onRetry: () => void;
  children?: ReactNode;
}

export default function InventoryAnalysisStatus({ status, onRetry, children }: InventoryAnalysisStatusProps) {
  const { t } = useInventoryAnalysisTranslation();
  if (status === "succeeded") return <>{children}</>;
  if (status === "failed") {
    return (
      <div role="alert" className="flex min-h-32 flex-col items-center justify-center gap-3 text-center text-red-600 dark:text-red-300">
        <p className="m-0">{t("inventoryAnalysis.errorTitle")}</p>
        <button type="button" onClick={onRetry} className="min-h-10 rounded-md border border-current px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500">
          {t("inventoryAnalysis.retry")}
        </button>
      </div>
    );
  }
  return (
    <div role="status" className="flex min-h-32 items-center justify-center gap-3 text-slate-500 dark:text-zink-300">
      <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      <span>{t("inventoryAnalysis.loading")}</span>
    </div>
  );
}
