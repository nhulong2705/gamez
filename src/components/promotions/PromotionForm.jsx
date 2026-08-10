"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { inputStyle } from "@/lib/design-tokens";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";

export default function PromotionForm({ data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <Field label="Mã giảm giá"><input style={{ ...inputStyle, textTransform: "uppercase" }} value={f.code} onChange={set("code")} placeholder="VD: KHAITRUONG10" autoFocus /></Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Loại giảm giá">
          <select style={inputStyle} value={f.type} onChange={set("type")}>
            <option value="percent">Giảm theo %</option>
            <option value="fixed">Giảm số tiền cố định</option>
          </select>
        </Field>
        <Field label={f.type === "percent" ? "Phần trăm giảm (%)" : "Số tiền giảm (₫)"}>
          <input type="number" style={inputStyle} value={f.value} onChange={set("value")} />
        </Field>
      </div>
      <Field label="Ghi chú"><input style={inputStyle} value={f.note} onChange={set("note")} placeholder="Điều kiện áp dụng, mùa khuyến mãi…" /></Field>
      <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, cursor: "pointer" }}>
        <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />
        <span style={{ fontSize: 13.5 }}>Kích hoạt mã này ngay</span>
      </label>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}
