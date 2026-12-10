import { createAsyncThunk } from "@reduxjs/toolkit";
import { getFinanceOverview } from "apis/financeOverview";
import type {
  FinanceOverviewFilters,
  FinanceOverviewResponse,
} from "types/financeOverview";

const FALLBACK_ERROR = "Unable to load the finance overview";

export const getFinanceOverviewThunk = createAsyncThunk<
  FinanceOverviewResponse,
  FinanceOverviewFilters,
  { rejectValue: string }
>(
  "financeOverview/fetch",
  async (filters, { rejectWithValue, signal }) => {
    try {
      return await getFinanceOverview(filters, signal);
    } catch (error) {
      if (signal.aborted) throw error;
      return rejectWithValue(
        error instanceof Error && error.message ? error.message : FALLBACK_ERROR,
      );
    }
  },
);
