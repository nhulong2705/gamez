"use client";

import { createClient } from "@/lib/supabase/client";

function fromRow(row) {
  return { name: row.name, address: row.address, taxCode: row.tax_code || "", representative: row.representative || "" };
}

export async function getBizInfo() {
  const supabase = createClient();
  const { data, error } = await supabase.from("business_settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return fromRow(data);
}

export async function updateBizInfo(info) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("business_settings")
    .update({ name: info.name, address: info.address, tax_code: info.taxCode, representative: info.representative })
    .eq("id", 1)
    .select()
    .single();
  if (error) throw error;
  return fromRow(data);
}
