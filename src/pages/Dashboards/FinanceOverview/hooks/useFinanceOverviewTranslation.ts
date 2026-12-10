import { useTranslation } from "react-i18next";

export function useFinanceOverviewTranslation() {
  const { t } = useTranslation(undefined, { lng: "vi" });
  return t;
}
