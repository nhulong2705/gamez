// Công nợ (debt) / payment-status helpers — ported verbatim from the
// original artifact. Always reuse these instead of recomputing totals
// inline; see CLAUDE.md's "Data model" section. `order`/`po` shapes now
// come from Supabase joins (order.payments / order.returns / po.payments
// are the child-table rows attached client-side after fetch — see
// src/lib/data/orders.js).
export const getOrderPaid = (order) =>
  (order.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);

export const getOrderDebt = (order) =>
  order.status === "Đã hủy" ? 0 : Math.max(0, (order.total || 0) - getOrderPaid(order));

export function getPaymentInfo(order) {
  if (order.status === "Đã hủy") return { label: "—", tone: "muted" };
  const paid = getOrderPaid(order);
  const debt = getOrderDebt(order);
  if (debt <= 0) return { label: "Đã thu đủ", tone: "mint" };
  if (paid > 0) return { label: "Thu một phần", tone: "gold" };
  return { label: "Ghi nợ", tone: "coral" };
}

export const getCustomerDebt = (customerId, orders) =>
  orders.filter((o) => o.customerId === customerId).reduce((s, o) => s + getOrderDebt(o), 0);

export const getOrderReturnedAmount = (order) =>
  (order.returns || []).reduce((s, r) => s + (Number(r.netAdjustment) || 0), 0);

export const getPOPaid = (po) => (po.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);

export const getPODebt = (po) => Math.max(0, (po.total || 0) - getPOPaid(po));

export function getPOPaymentInfo(po) {
  const paid = getPOPaid(po);
  const debt = getPODebt(po);
  if (debt <= 0) return { label: "Đã thanh toán", tone: "mint" };
  if (paid > 0) return { label: "Trả một phần", tone: "gold" };
  return { label: "Còn nợ NCC", tone: "coral" };
}

export const getSupplierDebt = (supplierId, purchaseOrders) =>
  purchaseOrders.filter((po) => po.supplierId === supplierId).reduce((s, po) => s + getPODebt(po), 0);
