"use client";

import { createClient } from "@/lib/supabase/client";

function fromRow(row) {
  return { id: row.id, name: row.name, phone: row.phone || "", address: row.address || "", note: row.note || "" };
}
function toRow(s) {
  return { name: s.name, phone: s.phone || "", address: s.address || "", note: s.note || "" };
}

export async function listSuppliers() {
  const supabase = createClient();
  const { data, error } = await supabase.from("suppliers").select("*").order("name");
  if (error) throw error;
  return (data || []).map(fromRow);
}

export async function createSupplier(supplier) {
  const supabase = createClient();
  const { data, error } = await supabase.from("suppliers").insert(toRow(supplier)).select().single();
  if (error) throw error;
  return fromRow(data);
}

export async function updateSupplier(id, supplier) {
  const supabase = createClient();
  const { data, error } = await supabase.from("suppliers").update(toRow(supplier)).eq("id", id).select().single();
  if (error) throw error;
  return fromRow(data);
}

export async function deleteSupplier(id) {
  const supabase = createClient();
  const { error } = await supabase.from("suppliers").delete().eq("id", id);
  if (error) throw error;
}
