import { createSlice } from "@reduxjs/toolkit";
import type {
  FinanceOverviewFilters,
  FinanceOverviewState,
} from "types/financeOverview";
import { getFinanceOverviewThunk } from "./thunk";

const defaultFilters: FinanceOverviewFilters = {
  preset: "month",
  segment: "all",
};

export const initialFinanceOverviewState: FinanceOverviewState = {
  report: null,
  filters: defaultFilters,
  filterKey: null,
  requestId: null,
  status: "idle",
  error: null,
};

const FinanceOverviewSlice = createSlice({
  name: "FinanceOverview",
  initialState: initialFinanceOverviewState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getFinanceOverviewThunk.pending, (state, action) => {
      const nextFilterKey = serializeFinanceOverviewFilters(action.meta.arg);
      if (state.filterKey !== nextFilterKey) state.report = null;
      state.filters = action.meta.arg;
      state.filterKey = nextFilterKey;
      state.requestId = action.meta.requestId;
      state.status = "loading";
      state.error = null;
    });
    builder.addCase(getFinanceOverviewThunk.fulfilled, (state, action) => {
      if (state.requestId !== action.meta.requestId) return;
      state.report = action.payload;
      state.status = "succeeded";
      state.error = null;
    });
    builder.addCase(getFinanceOverviewThunk.rejected, (state, action) => {
      if (state.requestId !== action.meta.requestId) return;
      state.requestId = null;
      if (action.meta.aborted) {
        state.status = state.report ? "succeeded" : "idle";
        return;
      }
      state.status = "failed";
      state.error = action.payload ?? action.error.message ?? "Request failed";
    });
  },
});

export const serializeFinanceOverviewFilters = (
  filters: FinanceOverviewFilters,
): string =>
  JSON.stringify({
    preset: filters.preset,
    startDate: filters.startDate ?? null,
    endDate: filters.endDate ?? null,
    segment: filters.segment,
    customerId: filters.customerId ?? null,
    groupBy: filters.groupBy ?? null,
  });

export default FinanceOverviewSlice.reducer;
