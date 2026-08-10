"use client";

import { createClient } from "@/lib/supabase/client";

// Maps a `products` row (snake_case, as Postgres stores it) to the
// camelCase shape every component expects (same field names the original
// artifact used, so ProductForm/ProductsPage/etc. didn't need to change).
function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku || "",
    category: row.category || "",
    price: Number(row.price) || 0,
    cost: Number(row.cost) || 0,
    quantity: Number(row.quantity) || 0,
    unit: row.unit || "cái",
    image: row.image_url || null,
  };
}

function toRow(p) {
  return {
    name: p.name,
    sku: p.sku || null,
    category: p.category || "",
    price: Number(p.price) || 0,
    cost: Number(p.cost) || 0,
    quantity: Number(p.quantity) || 0,
    unit: p.unit || "cái",
    image_url: p.image || null,
  };
}

export async function listProducts() {
  const supabase = createClient();
  const { data, error } = await supabase.from("products").select("*").order("name");
  if (error) throw error;
  return (data || []).map(fromRow);
}

export async function createProduct(product) {
  const supabase = createClient();
  const { data, error } = await supabase.from("products").insert(toRow(product)).select().single();
  if (error) throw error;
  return fromRow(data);
}

export async function createProductsBulk(products) {
  const supabase = createClient();
  const { data, error } = await supabase.from("products").insert(products.map(toRow)).select();
  if (error) throw error;
  return (data || []).map(fromRow);
}

export async function updateProduct(id, product) {
  const supabase = createClient();
  const { data, error } = await supabase.from("products").update(toRow(product)).eq("id", id).select().single();
  if (error) throw error;
  return fromRow(data);
}

export async function deleteProduct(id) {
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

// Uploads a resized product photo to the public `product-images` Storage
// bucket (see supabase/schema.sql) and returns its public URL — replaces
// the old inline-base64 `image` field.
export async function uploadProductImage(blob, filename) {
  const supabase = createClient();
  const path = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9.\-_]/g, "_")}`;
  const { error } = await supabase.storage.from("product-images").upload(path, blob, {
    contentType: blob.type || "image/jpeg",
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return data.publicUrl;
}
