"use client";

import { createClient } from "@/lib/supabase/client";

function fromRow(row) {
  return {
    id: row.id,
    code: row.code,
    customerId: row.customer_id,
    date: row.order_date,
    subtotal: Number(row.subtotal) || 0,
    promoCode: row.promo_code || "",
    discount: Number(row.discount) || 0,
    total: Number(row.total) || 0,
    status: row.status,
    note: row.note || "",
    channel: row.channel,
    address: row.address || "",
    items: (row.items || []).map((i) => ({ productId: i.product_id, name: i.name, price: Number(i.price) || 0, qty: Number(i.qty) || 0 })),
    payments: (row.payments || []).map((p) => ({ id: p.id, date: p.payment_date, amount: Number(p.amount) || 0, note: p.note || "" })),
    returns: (row.returns || []).map((r) => ({
      id: r.id,
      date: r.return_date,
      type: r.type,
      returnAmount: Number(r.return_amount) || 0,
      exchangeAmount: Number(r.exchange_amount) || 0,
      netAdjustment: Number(r.net_adjustment) || 0,
      note: r.note || "",
      items: r.items || [],
      exchangeItems: r.exchange_items || [],
    })),
  };
}

const SELECT_WITH_CHILDREN =
  "*, items:order_items(*), payments:order_payments(*), returns:order_returns(*)";

export async function listOrders() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(SELECT_WITH_CHILDREN)
    .order("order_date", { ascending: false });
  if (error) throw error;
  return (data || []).map(fromRow);
}

// items: [{ productId, name, price, qty }]
export async function createOrder({ code, customerId, subtotal, promoCode, discount, total, status, note, channel, address, items, initialPayment }) {
  const supabase = createClient();
  const { data: orderId, error } = await supabase.rpc("create_order", {
    p_code: code,
    p_customer_id: customerId || null,
    p_subtotal: subtotal,
    p_promo_code: promoCode || null,
    p_discount: discount || 0,
    p_total: total,
    p_status: status,
    p_note: note || "",
    p_channel: channel,
    p_address: address || "",
    p_items: items.map((i) => ({ product_id: i.productId, name: i.name, price: i.price, qty: i.qty })),
    p_initial_payment: initialPayment || 0,
  });
  if (error) throw error;

  const { data, error: fetchError } = await supabase.from("orders").select(SELECT_WITH_CHILDREN).eq("id", orderId).single();
  if (fetchError) throw fetchError;
  return fromRow(data);
}

// Note: like the original artifact, deleting an order does NOT restore
// stock automatically (order_items are gone, so there's nothing to
// reverse against) — the delete confirmation dialog says so.
export async function deleteOrder(id) {
  const supabase = createClient();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw error;
}

export async function updateOrderStatus(id, status) {
  const supabase = createClient();
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function addOrderPayment(orderId, amount, note) {
  const supabase = createClient();
  const { error } = await supabase.rpc("add_order_payment", { p_order_id: orderId, p_amount: amount, p_note: note || "" });
  if (error) throw error;
}

// items / exchangeItems: [{ productId, name, price, qty }]
export async function processOrderReturn(orderId, type, items, exchangeItems, note) {
  const supabase = createClient();
  const { error } = await supabase.rpc("process_order_return", {
    p_order_id: orderId,
    p_type: type,
    p_items: items.map((i) => ({ product_id: i.productId, name: i.name, price: i.price, qty: i.qty })),
    p_exchange_items: exchangeItems.map((i) => ({ product_id: i.productId, name: i.name, price: i.price, qty: i.qty })),
    p_note: note || "",
  });
  if (error) throw error;
}
