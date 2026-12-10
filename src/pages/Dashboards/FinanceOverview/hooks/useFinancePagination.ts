import { useState } from "react";

export function useFinancePagination<T>(items: readonly T[], pageSize = 10) {
  const [requestedPage, setRequestedPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, items.length);

  return {
    visibleItems: items.slice(start, end),
    pagination: {
      page,
      totalPages,
      firstItem: items.length ? start + 1 : 0,
      lastItem: end,
      totalItems: items.length,
      onPageChange: setRequestedPage,
    },
  };
}
