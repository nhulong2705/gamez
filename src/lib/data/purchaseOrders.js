"use client";

import { createClient } from "@/lib/supabase/client";

function fromRow(row) {
  return {
    id: row.id,
    code: row.code,
    supplierId: row.supplier_id,
    date: row.order_date,
    total: Number(row.total) || 0,
    status: row.status,
    note: row.note || "",
    items: (row.items || []).map((i) => ({ productId: i.product_id, name: i.name, cost: Number(i.cost) || 0, qty: Number(i.qty) || 0 })),
    payments: (row.payments || []).map((p) => ({ id: p.id, date: p.payment_date, amount: Number(p.amount) || 0, note: p.note || "" })),
  };
}

const SELECT_WITH_CHILDREN = "*, items:po_items(*), payments:po_payments(*)";

export async function listPurchaseOrders() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("purchase_orders")
    .select(SELECT_WITH_CHILDREN)
    .order("order_date", { ascending: false });
  if (error) throw error;
  return (data || []).map(fromRow);
}

// items: [{ productId, name, cost, qty }]
export async function createPurchaseOrder({ code, supplierId, total, status, note, items }) {
  const supabase = createClient();
  const { data: poId, error } = await supabase.rpc("create_purchase_order", {
    p_code: code,
    p_supplier_id: supplierId || null,
    p_total: total,
    p_status: status || "Đã nhận hàng",
    p_note: note || "",
    p_items: items.map((i) => ({ product_id: i.productId, name: i.name, cost: i.cost, qty: i.qty })),
  });
  if (error) throw error;

  const { data, error: fetchError } = await supabase.from("purchase_orders").select(SELECT_WITH_CHILDREN).eq("id", poId).single();
  if (fetchError) throw fetchError;
  return fromRow(data);
}

// Note: like the original artifact, deleting a purchase order does NOT
// undo the stock increase it caused — the delete confirmation says so.
export async function deletePurchaseOrder(id) {
  const supabase = createClient();
  const { error } = await supabase.from("purchase_orders").delete().eq("id", id);
  if (error) throw error;
}

export async function addPOPayment(poId, amount, note) {
  const supabase = createClient();
  const { error } = await supabase.rpc("add_po_payment", { p_po_id: poId, p_amount: amount, p_note: note || "" });
  if (error) throw error;
}
