import type { FinanceOverviewWarning } from "types/financeOverview";
import { useFinanceOverviewTranslation } from "../hooks/useFinanceOverviewTranslation";

interface FinanceWarningDetailsProps {
  warning: FinanceOverviewWarning;
}

const quantityFormatter = new Intl.NumberFormat("vi-VN");

export default function FinanceWarningDetails({ warning }: FinanceWarningDetailsProps) {
  const t = useFinanceOverviewTranslation();
  if (!warning.orderCode) return null;

  return (
    <section className="mt-2 rounded-md border border-amber-200 bg-white/60 p-3 dark:border-amber-900 dark:bg-black/10">
      <h3 className="mb-2 text-sm font-semibold">
        {t("financeOverview.warningOrder")}: {warning.orderCode}
      </h3>
      {warning.estimatedProducts && warning.estimatedProducts.length > 0 && (
        <ul className="mb-0 divide-y divide-amber-100 pl-0 dark:divide-amber-900">
          {warning.estimatedProducts.map((product, index) => (
            <li key={`${product.productCode}-${index}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2 first:pt-0 last:pb-0">
              <span className="font-medium">{product.productName}</span>
              <span className="text-xs text-amber-800 dark:text-amber-200">
                {t("financeOverview.warningProductCode")}: {product.productCode}
                {` · ${t("financeOverview.warningQuantity")}: ${quantityFormatter.format(product.quantity)} ${t("financeOverview.quantityUnit")}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
