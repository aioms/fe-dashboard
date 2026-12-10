import { HttpStatusCode } from "Common/constants/http-code-constant";
import { request } from "helpers/axios";
import { ErrorHandler } from "helpers/error/error-handler";
import { convertObjToQueryString } from "helpers/utils";
import type {
  FinanceOverviewFilters,
  FinanceOverviewResponse,
} from "types/financeOverview";
import type { IHttpResponse } from "types";

export const getFinanceOverview = async (
  filters: FinanceOverviewFilters,
  signal?: AbortSignal,
): Promise<FinanceOverviewResponse> => {
  const query = convertObjToQueryString(filters);
  const response: IHttpResponse<FinanceOverviewResponse> = await request.get(
    `/revenue/finance-overview?${query}`,
    { signal },
  );
  const { isHasError, message } = ErrorHandler.checkResponse(
    response,
    HttpStatusCode.OK,
  );

  if (isHasError || !response.data) {
    throw new Error(message || "Unable to load the finance overview");
  }

  return response.data;
};
