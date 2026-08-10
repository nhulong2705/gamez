"use client";

import { useState } from "react";
import { Plus, Minus, X, Save } from "lucide-react";
import { C, inputStyle } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";

export default function PurchaseOrderForm({ products, suppliers, onCancel, onCreate }) {
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || "");
  const [lines, setLines] = useState([]);
  const [pick, setPick] = useState("");
  const [note, setNote] = useState("");
  const [payMode, setPayMode] = useState("full");
  const [partialAmount, setPartialAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const addLine = () => {
    if (!pick) return;
    const p = products.find((x) => x.id === pick);
    if (!p) return;
    if (lines.find((l) => l.productId === p.id)) setLines(lines.map((l) => (l.productId === p.id ? { ...l, qty: l.qty + 1 } : l)));
    else setLines([...lines, { productId: p.id, name: p.name, cost: p.cost, qty: 1 }]);
    setPick("");
  };
  const changeQty = (id, delta) => setLines(lines.map((l) => (l.productId !== id ? l : { ...l, qty: Math.max(1, l.qty + delta) })));
  const changeCost = (id, cost) => setLines(lines.map((l) => (l.productId !== id ? l : { ...l, cost: Number(cost) || 0 })));
  const removeLine = (id) => setLines(lines.filter((l) => l.productId !== id));
  const total = lines.reduce((s, l) => s + l.cost * l.qty, 0);

  const submit = async () => {
    const paidAmount = payMode === "full" ? total : payMode === "partial" ? Number(partialAmount) || 0 : 0;
    setSaving(true);
    try {
      await onCreate({ supplierId, items: lines.map(({ productId, name, cost, qty }) => ({ productId, name, cost, qty })), note, total, paidAmount });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Field label="Nhà cung cấp">
        <select style={inputStyle} value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
          <option value="">— Chọn nhà cung cấp —</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Thêm sản phẩm nhập">
        <div style={{ display: "flex", gap: 8 }}>
          <select style={inputStyle} value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">— Chọn sản phẩm —</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name} · giá vốn hiện tại {fmtVND(p.cost)}</option>
            ))}
          </select>
          <Button variant="ghost" onClick={addLine} style={{ flexShrink: 0 }}><Plus size={15} /></Button>
        </div>
      </Field>
      {lines.length > 0 && (
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
          {lines.map((l, i) => (
            <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
              <div style={{ flex: 1, fontSize: 13.5 }}>{l.name}</div>
              <input type="number" value={l.cost} onChange={(e) => changeCost(l.productId, e.target.value)} style={{ ...inputStyle, width: 90, padding: "5px 8px", fontSize: 12.5 }} />
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <IconBtn onClick={() => changeQty(l.productId, -1)} title="Giảm"><Minus size={12} /></IconBtn>
                <span className="num" style={{ width: 26, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
                <IconBtn onClick={() => changeQty(l.productId, 1)} title="Tăng"><Plus size={12} /></IconBtn>
              </div>
              <div className="num" style={{ width: 90, textAlign: "right", fontWeight: 700, fontSize: 13 }}>{fmtVND(l.cost * l.qty)}</div>
              <IconBtn onClick={() => removeLine(l.productId)} title="Xoá" tone="coral"><X size={13} /></IconBtn>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", background: C.paperAlt, fontWeight: 700 }}>
            <span>Tổng tiền nhập</span><span className="num" style={{ color: C.rust, fontSize: 16 }}>{fmtVND(total)}</span>
          </div>
        </div>
      )}
      <Field label="Thanh toán cho nhà cung cấp">
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { id: "full", label: "Trả đủ" },
            { id: "partial", label: "Trả một phần" },
            { id: "debt", label: "Ghi nợ NCC" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPayMode(opt.id)}
              style={{ flex: 1, border: `1px solid ${payMode === opt.id ? C.ink : C.border}`, background: payMode === opt.id ? C.ink : C.paper, color: payMode === opt.id ? "#fff" : C.inkSoft, borderRadius: 8, padding: "8px 6px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {payMode === "partial" && <input type="number" style={{ ...inputStyle, marginTop: 8 }} value={partialAmount} onChange={(e) => setPartialAmount(e.target.value)} placeholder={`Số tiền trả trước (tối đa ${fmtVND(total)})`} />}
      </Field>
      <Field label="Ghi chú (tuỳ chọn)"><input style={inputStyle} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" disabled={lines.length === 0 || !supplierId || saving} onClick={submit}>
          <Save size={14} /> Tạo đơn nhập hàng
        </Button>
      </div>
    </div>
  );
}
