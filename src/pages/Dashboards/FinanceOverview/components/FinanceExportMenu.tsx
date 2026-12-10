import { useRef, useState } from "react";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { toast } from "react-toastify";
import type { FinanceOverviewResponse } from "types/financeOverview";
import { downloadFinanceWorkbook } from "../helpers/exportFinanceXlsx";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

interface FinanceExportMenuProps {
  report: FinanceOverviewResponse | null;
  disabled: boolean;
}

export default function FinanceExportMenu({ report, disabled }: FinanceExportMenuProps) {
  const t = useFinanceOverviewTranslation();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const [exporting, setExporting] = useState(false);
  const unavailable = disabled || !report || exporting;

  const downloadWorkbook = async () => {
    if (!report || unavailable) return;
    setExporting(true);
    menuRef.current?.removeAttribute("open");
    try {
      await downloadFinanceWorkbook(report, t);
    } catch {
      toast.error(t("financeOverview.exportError"));
    } finally {
      setExporting(false);
    }
  };

  const printReport = () => {
    if (unavailable) return;
    menuRef.current?.removeAttribute("open");
    window.print();
  };

  return (
    <details ref={menuRef} className="relative print:hidden">
      <summary
        aria-label={t("financeOverview.export")}
        aria-disabled={unavailable}
        className={`inline-flex min-h-11 list-none cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 ${unavailable
          ? "cursor-not-allowed border-slate-200 text-slate-400 dark:border-zink-600 dark:text-zink-400"
          : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-zink-500 dark:bg-zink-700 dark:text-zink-100 dark:hover:bg-zink-600"}`}
        title={unavailable ? t("financeOverview.exportDisabled") : undefined}
        onClick={(event) => {
          if (unavailable) event.preventDefault();
        }}
      >
        <Download aria-hidden="true" className="size-4" />
        {t("financeOverview.export")}
      </summary>
      {!unavailable && (
        <div className="absolute right-0 top-full z-40 mt-2 min-w-56 rounded-md border border-slate-200 bg-white p-1 shadow-lg dark:border-zink-500 dark:bg-zink-800">
          <button
            type="button"
            onClick={downloadWorkbook}
            className="flex min-h-11 w-full items-center gap-2 rounded px-3 text-left text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 dark:text-zink-100 dark:hover:bg-zink-700"
          >
            <FileSpreadsheet aria-hidden="true" className="size-4" />
            {t("financeOverview.exportExcel")}
          </button>
          <button
            type="button"
            onClick={printReport}
            className="flex min-h-11 w-full items-center gap-2 rounded px-3 text-left text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-custom-500 dark:text-zink-100 dark:hover:bg-zink-700"
          >
            <Printer aria-hidden="true" className="size-4" />
            {t("financeOverview.savePdf")}
          </button>
        </div>
      )}
    </details>
  );
}
