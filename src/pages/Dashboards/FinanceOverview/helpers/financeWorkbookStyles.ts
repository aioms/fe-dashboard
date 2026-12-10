import type { Cell, CellValue, Row, Workbook, Worksheet } from "exceljs";

const palette = {
  navy: "FF142744",
  blue: "FF24548A",
  ink: "FF24344A",
  muted: "FF51637A",
  line: "FFD8E2EF",
  stripe: "FFF5F8FC",
  highlight: "FFE5F0FD",
  white: "FFFFFFFF",
  loss: "FFAA3029",
  profit: "FF08744F",
  note: "FFFFF6DD",
};

export const moneyFormat = '#,##0" ₫";-#,##0" ₫";0" ₫"';
export const percentFormat = "0.0%";
export const changeFormat = "+0.0%;-0.0%;0.0%";

export function addReportSheet(workbook: Workbook, name: string, widths: number[]) {
  const sheet = workbook.addWorksheet(name, {
    views: [{ showGridLines: false }],
    properties: { defaultRowHeight: 19, tabColor: { argb: palette.blue } },
  });
  sheet.columns = widths.map((width) => ({ width }));
  return sheet;
}

type RowStyle = "title" | "section" | "header" | "body" | "highlight" | "note" | "meta";

const rowStyles = {
  title: { background: palette.navy, color: palette.white, height: 37, size: 17, bold: true },
  section: { background: palette.blue, color: palette.white, height: 25, size: 11, bold: true },
  header: { background: palette.highlight, color: palette.navy, height: 27, size: 11, bold: true },
  body: { background: palette.white, color: palette.ink, height: 22, size: 11, bold: false },
  highlight: { background: palette.highlight, color: palette.navy, height: 26, size: 11, bold: true },
  note: { background: palette.note, color: palette.ink, height: 24, size: 11, bold: false },
  meta: { background: palette.stripe, color: palette.muted, height: 22, size: 11, bold: false },
};

export function addStyledRow(
  sheet: Worksheet,
  values: CellValue[],
  style: RowStyle = "body",
  alternate = false,
): Row {
  const row = sheet.addRow(values);
  const { background, color, height, size, bold } = rowStyles[style];
  row.height = height;
  for (let column = 1; column <= sheet.columns.length; column++) {
    const cell = row.getCell(column);
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: alternate ? palette.stripe : background },
    };
    cell.font = { name: "Calibri", size, bold, color: { argb: color } };
    cell.alignment = { vertical: "middle", horizontal: "left", indent: 1, wrapText: true };
    cell.border = { bottom: { style: "thin", color: { argb: palette.line } } };
  }
  return row;
}

export function addBand(sheet: Worksheet, title: string, style: "title" | "section" | "note") {
  const row = addStyledRow(sheet, [title], style);
  sheet.mergeCells(row.number, 1, row.number, sheet.columns.length);
  return row;
}

export function addMetadata(sheet: Worksheet, label: string, value: string) {
  const row = addStyledRow(sheet, [label, value], "meta");
  sheet.mergeCells(row.number, 2, row.number, sheet.columns.length);
  row.getCell(1).font = { ...row.getCell(1).font, bold: true };
  return row;
}

export function alignRight(cell: Cell, numberFormat?: string) {
  cell.alignment = { ...cell.alignment, horizontal: "right" };
  if (numberFormat) cell.numFmt = numberFormat;
}

export function formatAmounts(row: Row, ...columns: number[]) {
  for (const column of columns) alignRight(row.getCell(column), moneyFormat);
}

export function emphasizeSign(cell: Cell, value: number) {
  if (value === 0) return;
  cell.font = { ...cell.font, bold: true, color: { argb: value < 0 ? palette.loss : palette.profit } };
}

export function freezeTableHeader(sheet: Worksheet, header: Row) {
  sheet.views = [{ state: "frozen", ySplit: header.number, showGridLines: false }];
}
