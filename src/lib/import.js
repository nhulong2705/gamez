// Bulk product import / template helpers — ported verbatim from the
// original artifact (still uses the `xlsx` package client-side).
import * as XLSX from "xlsx";

export const IMPORT_HEADERS = ["Tên sản phẩm", "Mã SKU", "Danh mục", "Giá vốn", "Giá bán", "Số lượng tồn", "Đơn vị tính"];

const normalizeStr = (s) =>
  s == null
    ? ""
    : s
        .toString()
        .replace(/đ/g, "d")
        .replace(/Đ/g, "d")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

const IMPORT_HEADER_MAP = {
  "ten san pham": "name", ten: "name", "san pham": "name",
  "ma sku": "sku", sku: "sku", ma: "sku", "ma san pham": "sku",
  "danh muc": "category", loai: "category",
  "gia von": "cost", von: "cost",
  "gia ban": "price", gia: "price",
  "so luong ton": "quantity", "so luong": "quantity", "ton kho": "quantity", ton: "quantity",
  "don vi tinh": "unit", "don vi": "unit", dvt: "unit",
};

export function mapImportRow(rawRow) {
  const out = {};
  for (const [k, v] of Object.entries(rawRow)) {
    const field = IMPORT_HEADER_MAP[normalizeStr(k)];
    if (field && out[field] === undefined) out[field] = v;
  }
  const name = (out.name ?? "").toString().trim();
  const sku = (out.sku ?? "").toString().trim();
  const category = (out.category ?? "").toString().trim();
  const unit = (out.unit ?? "").toString().trim() || "cái";
  const price = Number(out.price) || 0;
  const cost = Number(out.cost) || 0;
  const quantity = Number(out.quantity) || 0;
  return { name, sku, category, unit, price, cost, quantity, valid: name.length > 0 };
}

export function parseProductFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });
        resolve(json.map(mapImportRow));
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = () => reject(new Error("Không đọc được file"));
    reader.readAsArrayBuffer(file);
  });
}

export function downloadProductTemplate() {
  const sample = [
    ["Bút bi Thiên Long TL-027", "BB-027", "Bút viết", 2200, 4000, 100, "cây"],
    ["Vở kẻ ngang Campus 96 trang", "VO-096", "Vở - Giấy", 7500, 12000, 50, "quyển"],
  ];
  const ws = XLSX.utils.aoa_to_sheet([IMPORT_HEADERS, ...sample]);
  ws["!cols"] = IMPORT_HEADERS.map(() => ({ wch: 20 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sản phẩm");
  XLSX.writeFile(wb, "mau-nhap-san-pham-VPP-Minh-Kim.xlsx");
}
