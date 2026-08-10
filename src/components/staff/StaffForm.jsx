"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { inputStyle } from "@/lib/design-tokens";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";

// Add mode collects email + password to create a real Supabase Auth login
// (via /api/staff — see CLAUDE.md's security note on why the old PIN field
// is gone). Edit mode only touches name/role; changing an existing
// person's email or password isn't wired up here — do that from the
// Supabase dashboard's Authentication page if it's ever needed.
export default function StaffForm({ mode, data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <Field label="Tên hiển thị"><input style={inputStyle} value={f.name} onChange={set("name")} autoFocus /></Field>
      {mode === "add" && (
        <>
          <Field label="Email đăng nhập"><input type="email" style={inputStyle} value={f.email} onChange={set("email")} placeholder="ten@vppminhkim.vn" /></Field>
          <Field label="Mật khẩu"><input type="password" style={inputStyle} value={f.password} onChange={set("password")} placeholder="Tối thiểu 6 ký tự" /></Field>
        </>
      )}
      <Field label="Vai trò">
        <select style={inputStyle} value={f.role} onChange={set("role")}>
          <option value="staff">Nhân viên — quyền bán hàng cơ bản</option>
          <option value="admin">Chủ shop — toàn quyền</option>
        </select>
      </Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}
