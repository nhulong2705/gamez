"use client";

import { useState } from "react";
import { Plus, Minus, X, Save } from "lucide-react";
import { C, inputStyle } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import { computeDiscount } from "@/lib/data/promotions";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";

export default function NewOrderForm({ products, customers, promotions, onCancel, onCreate }) {
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [lines, setLines] = useState([]);
  const [pick, setPick] = useState("");
  const [note, setNote] = useState("");
  const [payMode, setPayMode] = useState("full"); // full | partial | debt
  const [partialAmount, setPartialAmount] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [saving, setSaving] = useState(false);

  const addLine = () => {
    if (!pick) return;
    const p = products.find((x) => x.id === pick);
    if (!p) return;
    if (lines.find((l) => l.productId === p.id)) setLines(lines.map((l) => (l.productId === p.id ? { ...l, qty: Math.min(l.qty + 1, p.quantity) } : l)));
    else setLines([...lines, { productId: p.id, name: p.name, price: p.price, qty: 1, maxQty: p.quantity }]);
    setPick("");
  };
  const changeQty = (id, delta) => setLines(lines.map((l) => (l.productId !== id ? l : { ...l, qty: Math.max(1, Math.min(l.qty + delta, l.maxQty)) })));
  const removeLine = (id) => setLines(lines.filter((l) => l.productId !== id));
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = computeDiscount(appliedPromo, subtotal);
  const total = subtotal - discount;
  const availableProducts = products.filter((p) => p.quantity > 0);

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const found = promotions.find((p) => p.code === code && p.active);
    if (!found) {
      setPromoError("Mã không hợp lệ hoặc đã hết hiệu lực");
      setAppliedPromo(null);
      return;
    }
    setAppliedPromo(found);
    setPromoError("");
  };

  const submit = async () => {
    const paidAmount = payMode === "full" ? total : payMode === "partial" ? Number(partialAmount) || 0 : 0;
    setSaving(true);
    try {
      await onCreate({
        customerId,
        items: lines.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })),
        note,
        paidAmount,
        discount,
        subtotal,
        total,
        promoCode: appliedPromo?.code || "",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Field label="Khách hàng">
        <select style={inputStyle} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">Khách lẻ</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Thêm sản phẩm">
        <div style={{ display: "flex", gap: 8 }}>
          <select style={inputStyle} value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">— Chọn sản phẩm —</option>
            {availableProducts.map((p) => (
              <option key={p.id} value={p.id}>{p.name} · còn {p.quantity} · {fmtVND(p.price)}</option>
            ))}
          </select>
          <Button variant="ghost" onClick={addLine} style={{ flexShrink: 0 }}><Plus size={15} /></Button>
        </div>
      </Field>
      {lines.length > 0 && (
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
          {lines.map((l, i) => (
            <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
              <div style={{ flex: 1, fontSize: 13.5 }}>{l.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <IconBtn onClick={() => changeQty(l.productId, -1)} title="Giảm"><Minus size={12} /></IconBtn>
                <span className="num" style={{ width: 26, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
                <IconBtn onClick={() => changeQty(l.productId, 1)} title="Tăng"><Plus size={12} /></IconBtn>
              </div>
              <div className="num" style={{ width: 96, textAlign: "right", fontWeight: 700, fontSize: 13.5 }}>{fmtVND(l.price * l.qty)}</div>
              <IconBtn onClick={() => removeLine(l.productId)} title="Xoá" tone="coral"><X size={13} /></IconBtn>
            </div>
          ))}
          <div style={{ padding: "10px 12px", background: C.paperAlt }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3 }}>
              <span style={{ color: C.muted }}>Tạm tính</span><span className="num">{fmtVND(subtotal)}</span>
            </div>
            {appliedPromo && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3, color: C.olive }}>
                <span>Giảm giá ({appliedPromo.code})</span><span className="num">−{fmtVND(discount)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, paddingTop: 6, borderTop: `1px dashed ${C.borderStrong}` }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint, fontSize: 16 }}>{fmtVND(total)}</span>
            </div>
          </div>
        </div>
      )}
      <Field label="Mã giảm giá (tuỳ chọn)">
        {appliedPromo ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.oliveSoft, borderRadius: 8, padding: "8px 12px" }}>
            <span style={{ fontSize: 13, color: C.olive, fontWeight: 700 }}>{appliedPromo.code} đã áp dụng</span>
            <button type="button" onClick={() => { setAppliedPromo(null); setPromoInput(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: C.coral, fontSize: 12.5 }}>Bỏ mã</button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <input style={{ ...inputStyle, textTransform: "uppercase" }} value={promoInput} onChange={(e) => { setPromoInput(e.target.value); setPromoError(""); }} placeholder="Nhập mã…" />
            <Button variant="ghost" onClick={applyPromo}>Áp dụng</Button>
          </div>
        )}
        {promoError && <div style={{ color: C.coral, fontSize: 12, marginTop: 5 }}>{promoError}</div>}
      </Field>
      <Field label="Thanh toán">
        <div style={{ display: "flex", gap: 8, marginBottom: payMode === "partial" ? 10 : 0 }}>
          {[
            { id: "full", label: "Đã thanh toán đủ" },
            { id: "partial", label: "Thanh toán một phần" },
            { id: "debt", label: "Ghi nợ (chưa trả)" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPayMode(opt.id)}
              style={{
                flex: 1, border: `1px solid ${payMode === opt.id ? C.ink : C.border}`,
                background: payMode === opt.id ? C.ink : C.paper, color: payMode === opt.id ? "#fff" : C.inkSoft,
                borderRadius: 8, padding: "8px 6px", fontSize: 12.5, fontWeight: 700, cursor: "pointer",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {payMode === "partial" && (
          <input type="number" style={{ ...inputStyle, marginTop: 4 }} value={partialAmount} onChange={(e) => setPartialAmount(e.target.value)} placeholder={`Số tiền khách trả trước (tối đa ${fmtVND(total)})`} />
        )}
        {payMode === "debt" && (
          <div style={{ fontSize: 12.5, color: C.coral, background: C.coralSoft, borderRadius: 8, padding: "8px 10px", marginTop: 4 }}>
            Đơn này sẽ ghi nợ toàn bộ <strong className="num">{fmtVND(total)}</strong> cho khách hàng.
          </div>
        )}
      </Field>
      <Field label="Ghi chú (tuỳ chọn)">
        <input style={inputStyle} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ví dụ: giao hàng buổi chiều" />
      </Field>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" disabled={lines.length === 0 || saving} onClick={submit}>
          <Save size={14} /> Tạo đơn hàng
        </Button>
      </div>
    </div>
  );
}
