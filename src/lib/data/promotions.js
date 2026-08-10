"use client";

import { createClient } from "@/lib/supabase/client";

function fromRow(row) {
  return { id: row.id, code: row.code, type: row.type, value: Number(row.value) || 0, active: row.active, note: row.note || "" };
}
function toRow(p) {
  return { code: p.code, type: p.type, value: Number(p.value) || 0, active: !!p.active, note: p.note || "" };
}

export async function listPromotions() {
  const supabase = createClient();
  const { data, error } = await supabase.from("promotions").select("*").order("code");
  if (error) throw error;
  return (data || []).map(fromRow);
}

export async function createPromotion(promo) {
  const supabase = createClient();
  const { data, error } = await supabase.from("promotions").insert(toRow(promo)).select().single();
  if (error) throw error;
  return fromRow(data);
}

export async function updatePromotion(id, promo) {
  const supabase = createClient();
  const { data, error } = await supabase.from("promotions").update(toRow(promo)).eq("id", id).select().single();
  if (error) throw error;
  return fromRow(data);
}

export async function deletePromotion(id) {
  const supabase = createClient();
  const { error } = await supabase.from("promotions").delete().eq("id", id);
  if (error) throw error;
}

// Tính số tiền được giảm từ một mã khuyến mãi hợp lệ, dựa trên tổng đơn —
// ported verbatim from the original artifact. Whether the promo is
// `active` is checked by the caller when looking the code up, not here.
export function computeDiscount(promo, subtotal) {
  if (!promo) return 0;
  const raw = promo.type === "percent" ? (subtotal * promo.value) / 100 : promo.value;
  return Math.max(0, Math.min(raw, subtotal));
}
