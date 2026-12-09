import React from "react";
import { useTranslation } from "react-i18next";
import { formatNumberWithSeparator as formatMoney } from "helpers/utils";
import type { PaymentTransaction } from "types/receiptPayment";

interface Item {
  id: string;
  productName: string;
  quantity: number;
  returnedQuantity?: number;
  costPrice: number;
}
export interface PrintPeriod {
  discountAmount: number;
  vatAmount: number;
  adjustmentAmount?: number;
}
interface Props {
  code: string;
  totalAmount: number;
  remainingAmount: number;
  items: Record<string, Item[]>;
  periods: Record<string, PrintPeriod>;
  transactions: (PaymentTransaction & { type?: number })[];
}

export default function ReceiptPrintDocument(props: Props) {
  const { t } = useTranslation();
  const entries = Object.values(props.items).flat();
  const subtotal = entries.reduce((sum, item) => sum + Math.max(0, item.quantity - (item.returnedQuantity ?? 0)) * item.costPrice, 0);
  const tax = Object.values(props.periods).reduce((sum, period) => sum + Number(period.vatAmount || 0), 0);
  const successful = props.transactions.filter((item) => Number(item.status) === 2 && item.type !== 2);
  const lastTime = Math.max(...successful.map((item) => new Date(item.processedAt).getTime()));
  const paid = successful.filter((item) => new Date(item.processedAt).getTime() === lastTime).reduce((sum, item) => sum + Number(item.amount), 0);
  const rows = [
    [t("receipt.print.subtotal", "Tổng"), subtotal],
    [t("receipt.print.tax", "Thuế"), tax],
    [t("receipt.print.total", "Thành tiền"), props.totalAmount],
    [t("receipt.print.due", "Tổng phải trả"), props.remainingAmount + paid],
    [t("receipt.print.paid", "Đã thanh toán"), paid],
    [t("receipt.print.remaining", "Còn lại"), props.remainingAmount],
  ];
  return <section id="receipt-print-document" className="hidden print:block">
    <style>{`@media print {
      body *:not(#receipt-print-document):not(#receipt-print-document *):not(:has(#receipt-print-document)) { display: none !important; }
      body, body *:has(#receipt-print-document) { display: block !important; position: static !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; width: 100% !important; }
      #receipt-print-document, #receipt-print-document * { visibility: visible !important; }
      #receipt-print-document { display: block !important; padding: 24px; background: white; color: black; }
    }`}</style>
    <h1>{t("receipt.print.title", "PHIẾU THU TIỀN")} — {props.code}</h1>
    <table style={{ width: "100%", margin: "24px 0" }}>
      <thead><tr><th>{t("receipt.print.product", "Sản phẩm")}</th><th>{t("receipt.print.quantity", "Số lượng")}</th><th>{t("receipt.print.price", "Đơn giá")}</th></tr></thead>
      <tbody>{entries.map((item) => <tr key={item.id}><td>{item.productName}</td><td>{Math.max(0, item.quantity - (item.returnedQuantity ?? 0))}</td><td>{formatMoney(item.costPrice)}</td></tr>)}</tbody>
    </table>
    {rows.map(([label, value]) => <div key={String(label)} style={{ display: "flex", justifyContent: "space-between", margin: "8px 0" }}><strong>{label}</strong><span>{formatMoney(Number(value))} VND</span></div>)}
  </section>;
}
