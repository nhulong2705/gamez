"use client";

import { createClient } from "@/lib/supabase/client";

function fromRow(row) {
  return { id: row.id, name: row.name, role: row.role };
}

// Only admins can see the full roster (RLS in supabase/schema.sql).
export async function listStaff() {
  const supabase = createClient();
  const { data, error } = await supabase.from("staff").select("*").order("name");
  if (error) throw error;
  return (data || []).map(fromRow);
}

export async function getMyProfile() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("staff").select("*").eq("id", user.id).maybeSingle();
  if (error) throw error;
  return data ? fromRow(data) : null;
}

// Name/role can be changed directly (RLS's staff_write policy already
// restricts this to admins) — only creating/removing the login itself
// needs the service-role API route below.
export async function updateStaffProfile(id, { name, role }) {
  const supabase = createClient();
  const { data, error } = await supabase.from("staff").update({ name, role }).eq("id", id).select().single();
  if (error) throw error;
  return fromRow(data);
}

// Creating/removing a login (auth.users row) requires the service-role key,
// which only exists server-side — see src/app/api/staff/route.js. This
// posts to that route instead of touching Supabase Auth directly, so the
// secret key never reaches the browser.
export async function createStaffAccount({ name, email, password, role }) {
  const res = await fetch("/api/staff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || "Không tạo được tài khoản nhân viên");
  return body.staff;
}

export async function deleteStaffAccount(id) {
  const res = await fetch(`/api/staff?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Không xoá được nhân viên");
  }
}
