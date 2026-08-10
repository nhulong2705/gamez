"use client";

import { createClient } from "@/lib/supabase/client";

function fromRow(row) {
  return { id: row.id, name: row.name, phone: row.phone || "", address: row.address || "", note: row.note || "" };
}
function toRow(c) {
  return { name: c.name, phone: c.phone || "", address: c.address || "", note: c.note || "" };
}

export async function listCustomers() {
  const supabase = createClient();
  const { data, error } = await supabase.from("customers").select("*").order("name");
  if (error) throw error;
  return (data || []).map(fromRow);
}

export async function createCustomer(customer) {
  const supabase = createClient();
  const { data, error } = await supabase.from("customers").insert(toRow(customer)).select().single();
  if (error) throw error;
  return fromRow(data);
}

export async function updateCustomer(id, customer) {
  const supabase = createClient();
  const { data, error } = await supabase.from("customers").update(toRow(customer)).eq("id", id).select().single();
  if (error) throw error;
  return fromRow(data);
}

export async function deleteCustomer(id) {
  const supabase = createClient();
  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) throw error;
}
