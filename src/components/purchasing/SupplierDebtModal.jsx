"use client";

import { useState } from "react";
import { C, inputStyle } from "@/lib/design-tokens";
import { fmtVND, fmtDate } from "@/lib/format";
import { getPODebt } from "@/lib/debt";
import { addPOPayment } from "@/lib/data/purchaseOrders";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

export default function SupplierDebtModal({ supplier, allPOs, onClose, onPaid, showToast }) {
  const [payingId, setPayingId] = useState(null);
  const [amountInput, setAmountInput] = useState("");
  const [saving, setSaving] = useState(false);
  const unpaid = allPOs.filter((po) => po.supplierId === supplier.id && getPODebt(po) > 0).sort((a, b) => new Date(a.date) - new Date(b.date));
  const totalDebt = unpaid.reduce((s, po) => s + getPODebt(po), 0);

  const pay = async (po, amount) => {
    if (!amount || amount <= 0) return;
    setSaving(true);
    try {
      await addPOPayment(po.id, amount, "Thanh toán cho NCC");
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
    <Modal title={`Công nợ — ${supplier.name}`} onClose={onClose} width={460} accent={C.rust}>
      <div style={{ background: C.rustSoft, borderRadius: 10, padding: "12px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 13.5 }}>Tổng còn nợ NCC</span>
        <span className="num" style={{ fontSize: 19, fontWeight: 700, color: C.rust }}>{fmtVND(totalDebt)}</span>
      </div>
      {unpaid.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13.5, padding: "10px 0" }}>Không còn khoản nợ nào với nhà cung cấp này.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {unpaid.map((po) => {
            const debt = getPODebt(po);
            return (
              <div key={po.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span className="num" style={{ fontWeight: 700, color: C.rust, fontSize: 13 }}>{po.code}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>{fmtDate(po.date)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: payingId === po.id ? 8 : 0 }}>
                  <span style={{ color: C.muted }}>Còn nợ</span>
                  <span className="num" style={{ fontWeight: 700, color: C.rust }}>{fmtVND(debt)}</span>
                </div>
                {payingId === po.id ? (
                  <div style={{ display: "flex", gap: 6 }}>
                    <input type="number" autoFocus disabled={saving} style={{ ...inputStyle, flex: 1 }} placeholder={`Tối đa ${fmtVND(debt)}`} value={amountInput} onChange={(e) => setAmountInput(e.target.value)} />
                    <Button variant="accent" disabled={saving} onClick={() => pay(po, Math.min(Number(amountInput) || 0, debt))}>Lưu</Button>
                    <Button variant="ghost" disabled={saving} onClick={() => { setPayingId(null); setAmountInput(""); }}>Huỷ</Button>
                  </div>
                ) : (
                  <Button variant="ghost" onClick={() => { setPayingId(po.id); setAmountInput(""); }} style={{ width: "100%", justifyContent: "center", marginTop: 6, padding: "6px 12px", fontSize: 12.5 }}>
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
