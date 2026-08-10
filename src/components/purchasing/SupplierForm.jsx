"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { inputStyle } from "@/lib/design-tokens";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";

export default function SupplierForm({ data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <Field label="Tên nhà cung cấp"><input style={inputStyle} value={f.name} onChange={set("name")} autoFocus /></Field>
      <Field label="Số điện thoại"><input style={inputStyle} value={f.phone} onChange={set("phone")} /></Field>
      <Field label="Địa chỉ"><input style={inputStyle} value={f.address} onChange={set("address")} /></Field>
      <Field label="Ghi chú"><input style={inputStyle} value={f.note} onChange={set("note")} /></Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}
