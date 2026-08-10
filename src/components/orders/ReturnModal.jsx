"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, X, RotateCcw } from "lucide-react";
import { C, inputStyle } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import { processOrderReturn } from "@/lib/data/orders";
import Modal from "@/components/ui/Modal";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";

// `onClose(didUpdate)` — the caller (OrdersPage) refetches the order and
// product list itself when `didUpdate` is true, since stock quantities and
// the order total both changed via the process_order_return RPC.
export default function ReturnModal({ order, products, onClose, showToast }) {
  const [returnQtys, setReturnQtys] = useState({});
  const [exchangeMode, setExchangeMode] = useState(false);
  const [exchangeLines, setExchangeLines] = useState([]);
  const [pick, setPick] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const alreadyReturnedMap = useMemo(() => {
    const map = {};
    (order.returns || []).forEach((r) => r.items.forEach((it) => { map[it.productId] = (map[it.productId] || 0) + it.qty; }));
    return map;
  }, [order]);

  const lines = order.items
    .map((it) => {
      const already = alreadyReturnedMap[it.productId] || 0;
      const maxQty = Math.max(0, it.qty - already);
      return { ...it, maxQty };
    })
    .filter((l) => l.maxQty > 0);

  const setQty = (productId, qty, maxQty) => setReturnQtys({ ...returnQtys, [productId]: Math.max(0, Math.min(qty, maxQty)) });
  const returnAmount = lines.reduce((s, l) => s + l.price * (returnQtys[l.productId] || 0), 0);

  const addExchangeLine = () => {
    if (!pick) return;
    const p = products.find((x) => x.id === pick);
    if (!p) return;
    if (exchangeLines.find((l) => l.productId === p.id)) setExchangeLines(exchangeLines.map((l) => (l.productId === p.id ? { ...l, qty: Math.min(l.qty + 1, p.quantity) } : l)));
    else setExchangeLines([...exchangeLines, { productId: p.id, name: p.name, price: p.price, qty: 1, maxQty: p.quantity }]);
    setPick("");
  };
  const changeExchangeQty = (id, delta) => setExchangeLines(exchangeLines.map((l) => (l.productId !== id ? l : { ...l, qty: Math.max(1, Math.min(l.qty + delta, l.maxQty)) })));
  const removeExchangeLine = (id) => setExchangeLines(exchangeLines.filter((l) => l.productId !== id));
  const exchangeAmount = exchangeMode ? exchangeLines.reduce((s, l) => s + l.price * l.qty, 0) : 0;
  const netAdjustment = exchangeAmount - returnAmount;

  const submit = async () => {
    const itemsToReturn = lines.filter((l) => (returnQtys[l.productId] || 0) > 0).map((l) => ({ productId: l.productId, name: l.name, price: l.price, qty: returnQtys[l.productId] }));
    if (itemsToReturn.length === 0) {
      showToast("Chọn ít nhất một sản phẩm để trả", "coral");
      return;
    }
    const type = exchangeMode && exchangeLines.length > 0 ? "Đổi hàng" : "Trả hàng";
    const exchangeItems = exchangeMode ? exchangeLines.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })) : [];

    setSaving(true);
    try {
      await processOrderReturn(order.id, type, itemsToReturn, exchangeItems, note);
      showToast(type === "Đổi hàng" ? "Đã ghi nhận đổi hàng" : "Đã ghi nhận trả hàng");
      onClose(true);
    } catch (e) {
      showToast(e.message || "Không xử lý được trả/đổi hàng", "coral");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={`Trả / đổi hàng — ${order.code}`} onClose={() => onClose(false)} width={600} accent={C.coral}>
      {lines.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13.5, padding: "10px 0" }}>Tất cả sản phẩm trong đơn này đã được trả hết trước đó.</div>
      ) : (
        <>
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Chọn sản phẩm và số lượng cần trả lại</div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
            {lines.map((l, i) => (
              <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5 }}>{l.name}</div>
                  <div style={{ fontSize: 11.5, color: C.muted }}>Đã mua {l.qty} · tối đa trả {l.maxQty}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <IconBtn onClick={() => setQty(l.productId, (returnQtys[l.productId] || 0) - 1, l.maxQty)} title="Giảm"><Minus size={12} /></IconBtn>
                  <span className="num" style={{ width: 24, textAlign: "center", fontSize: 13 }}>{returnQtys[l.productId] || 0}</span>
                  <IconBtn onClick={() => setQty(l.productId, (returnQtys[l.productId] || 0) + 1, l.maxQty)} title="Tăng"><Plus size={12} /></IconBtn>
                </div>
                <div className="num" style={{ width: 90, textAlign: "right", fontSize: 13, color: C.coral, fontWeight: 700 }}>{fmtVND(l.price * (returnQtys[l.productId] || 0))}</div>
              </div>
            ))}
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, cursor: "pointer" }}>
            <input type="checkbox" checked={exchangeMode} onChange={(e) => setExchangeMode(e.target.checked)} />
            <span style={{ fontSize: 13.5 }}>Đổi sang sản phẩm khác (thay vì hoàn tiền)</span>
          </label>

          {exchangeMode && (
            <>
              <Field label="Chọn sản phẩm đổi lấy">
                <div style={{ display: "flex", gap: 8 }}>
                  <select style={inputStyle} value={pick} onChange={(e) => setPick(e.target.value)}>
                    <option value="">— Chọn sản phẩm —</option>
                    {products.filter((p) => p.quantity > 0).map((p) => (
                      <option key={p.id} value={p.id}>{p.name} · còn {p.quantity} · {fmtVND(p.price)}</option>
                    ))}
                  </select>
                  <Button variant="ghost" onClick={addExchangeLine} style={{ flexShrink: 0 }}><Plus size={15} /></Button>
                </div>
              </Field>
              {exchangeLines.length > 0 && (
                <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
                  {exchangeLines.map((l, i) => (
                    <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none" }}>
                      <div style={{ flex: 1, fontSize: 13.5 }}>{l.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <IconBtn onClick={() => changeExchangeQty(l.productId, -1)} title="Giảm"><Minus size={12} /></IconBtn>
                        <span className="num" style={{ width: 24, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
                        <IconBtn onClick={() => changeExchangeQty(l.productId, 1)} title="Tăng"><Plus size={12} /></IconBtn>
                      </div>
                      <div className="num" style={{ width: 90, textAlign: "right", fontSize: 13, fontWeight: 700, color: C.mint }}>{fmtVND(l.price * l.qty)}</div>
                      <IconBtn onClick={() => removeExchangeLine(l.productId)} title="Xoá" tone="coral"><X size={13} /></IconBtn>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px", marginBottom: 16, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ color: C.muted }}>Tiền hàng trả lại</span><span className="num" style={{ color: C.coral }}>−{fmtVND(returnAmount)}</span>
            </div>
            {exchangeMode && (
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ color: C.muted }}>Tiền hàng đổi mới</span><span className="num" style={{ color: C.mint }}>+{fmtVND(exchangeAmount)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, paddingTop: 6, borderTop: `1px dashed ${C.borderStrong}` }}>
              <span>{netAdjustment >= 0 ? "Khách cần trả thêm" : "Hoàn lại cho khách"}</span>
              <span className="num" style={{ color: netAdjustment >= 0 ? C.text : C.mint }}>{fmtVND(Math.abs(netAdjustment))}</span>
            </div>
          </div>

          <Field label="Lý do (tuỳ chọn)">
            <input style={inputStyle} value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: sản phẩm lỗi, khách đổi ý…" />
          </Field>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <Button variant="ghost" onClick={() => onClose(false)}>Huỷ</Button>
            <Button variant="danger" disabled={returnAmount === 0 || saving} onClick={submit}>
              <RotateCcw size={14} /> {exchangeMode && exchangeLines.length > 0 ? "Xác nhận đổi hàng" : "Xác nhận trả hàng"}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
