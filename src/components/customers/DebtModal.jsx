"use client";

import { useState } from "react";
import { C, inputStyle } from "@/lib/design-tokens";
import { fmtVND, fmtDate } from "@/lib/format";
import { getOrderDebt } from "@/lib/debt";
import { addOrderPayment } from "@/lib/data/orders";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

// `onPaid` lets the parent (CustomersPage) refresh its local orders state
// after a payment is recorded — it doesn't refetch everything itself.
export default function DebtModal({ customer, allOrders, onClose, onPaid, showToast }) {
  const [payingId, setPayingId] = useState(null);
  const [amountInput, setAmountInput] = useState("");
  const [saving, setSaving] = useState(false);
  const custOrders = allOrders.filter((o) => o.customerId === customer.id);
  const unpaid = custOrders.filter((o) => getOrderDebt(o) > 0).sort((a, b) => new Date(a.date) - new Date(b.date));
  const totalDebt = unpaid.reduce((s, o) => s + getOrderDebt(o), 0);

  const pay = async (order, amount) => {
    if (!amount || amount <= 0) return;
    setSaving(true);
    try {
      await addOrderPayment(order.id, amount, "Thanh toán công nợ");
      showToast(`Đã ghi nhận thanh toán ${fmtVND(amount)}`);
      await onPaid();
      setPayingId(null);
      setAmountInput("");
    } catch (e) {
      showToast(e.message || "Không ghi nhận được thanh toán", "coral");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={`Công nợ — ${customer.name}`} onClose={onClose} width={460} accent={C.coral}>
      <div style={{ background: C.coralSoft, borderRadius: 10, padding: "12px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 13.5 }}>Tổng còn nợ</span>
        <span className="num" style={{ fontSize: 19, fontWeight: 700, color: C.coral }}>{fmtVND(totalDebt)}</span>
      </div>
      {unpaid.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13.5, padding: "10px 0" }}>Khách hàng không còn nợ nào.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {unpaid.map((o) => {
            const debt = getOrderDebt(o);
            return (
              <div key={o.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span className="num" style={{ fontWeight: 700, color: C.gold, fontSize: 13 }}>{o.code}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>{fmtDate(o.date)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: payingId === o.id ? 8 : 0 }}>
                  <span style={{ color: C.muted }}>Còn nợ</span>
                  <span className="num" style={{ fontWeight: 700, color: C.coral }}>{fmtVND(debt)}</span>
                </div>
                {payingId === o.id ? (
                  <div style={{ display: "flex", gap: 6 }}>
                    <input type="number" autoFocus disabled={saving} style={{ ...inputStyle, flex: 1 }} placeholder={`Tối đa ${fmtVND(debt)}`} value={amountInput} onChange={(e) => setAmountInput(e.target.value)} />
                    <Button variant="accent" disabled={saving} onClick={() => pay(o, Math.min(Number(amountInput) || 0, debt))}>Lưu</Button>
                    <Button variant="ghost" disabled={saving} onClick={() => { setPayingId(null); setAmountInput(""); }}>Huỷ</Button>
                  </div>
                ) : (
                  <Button variant="ghost" onClick={() => { setPayingId(o.id); setAmountInput(""); }} style={{ width: "100%", justifyContent: "center", marginTop: 6, padding: "6px 12px", fontSize: 12.5 }}>
                    Ghi nhận thanh toán
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
