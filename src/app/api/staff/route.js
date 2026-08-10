import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Only this route (server-side, using the service-role key) may create or
// remove a staff login — see CLAUDE.md's security note and
// supabase/schema.sql's `staff_write` RLS policy, which independently
// blocks non-admins from touching the `staff` table even if this check
// were somehow bypassed.
async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 }) };

  const { data: profile } = await supabase.from("staff").select("role").eq("id", user.id).maybeSingle();
  if (!profile || profile.role !== "admin") {
    return { error: NextResponse.json({ error: "Chỉ Chủ shop mới có quyền này" }, { status: 403 }) };
  }
  return { user };
}

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { name, email, password, role } = await request.json();
  if (!name || !email || !password || !["admin", "staff"].includes(role)) {
    return NextResponse.json({ error: "Thiếu thông tin hoặc vai trò không hợp lệ" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (createError) {
    return NextResponse.json({ error: createError.message }, { status: 400 });
  }

  const { data: staffRow, error: staffError } = await admin
    .from("staff")
    .insert({ id: created.user.id, name, role })
    .select()
    .single();
  if (staffError) {
    await admin.auth.admin.deleteUser(created.user.id); // roll back the auth user so retry isn't blocked by a duplicate email
    return NextResponse.json({ error: staffError.message }, { status: 400 });
  }

  return NextResponse.json({ staff: { id: staffRow.id, name: staffRow.name, role: staffRow.role } });
}

export async function DELETE(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Thiếu id" }, { status: 400 });

  const admin = createAdminClient();
  const { error: deleteError } = await admin.auth.admin.deleteUser(id); // cascades to the `staff` row
  if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
