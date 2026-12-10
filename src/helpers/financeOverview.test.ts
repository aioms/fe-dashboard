import { describe, expect, it } from "@jest/globals";
import {
  formatFinanceDate,
  formatFinanceDateRange,
  formatFinanceDateTime,
  formatFinanceVnd,
} from "./financeOverview";
import i18n from "i18n";

describe("formatFinanceVnd", () => {
  it("renders negative zero as zero", () => {
    expect(formatFinanceVnd(-0)).toBe(formatFinanceVnd(0));
  });

  it("formats finance dates in Vietnamese order", () => {
    expect(formatFinanceDate("2026-12-01")).toBe("01/12/2026");
    expect(formatFinanceDateRange("2026-12-01", "2026-12-01")).toBe("01/12/2026");
    expect(formatFinanceDateRange("2026-12-01", "2026-12-10")).toBe("01/12/2026 – 10/12/2026");
  });

  it("formats report timestamps using the report timezone", () => {
    expect(formatFinanceDateTime("2026-12-10T02:52:00.000Z", "Asia/Ho_Chi_Minh"))
      .toBe("09:52 10/12/2026");
  });

  it("provides Vietnamese finance overview labels", () => {
    const translate = i18n.getFixedT("vi");

    expect(translate("financeOverview.title")).toBe("Doanh thu – Chi phí – Lợi nhuận");
    expect(translate("financeOverview.filters")).toBe("Bộ lọc báo cáo");
    expect(translate("financeOverview.exportError")).toBe("Không thể tạo tệp Excel. Vui lòng thử lại.");
  });
});
