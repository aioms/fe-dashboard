import type { RootState } from "slices";

export const selectFinanceOverview = (state: RootState) =>
  state.FinanceOverview;
