import { ShoppingBasket, Minus, Plus, X, ClipboardCheck } from "lucide-react";
import { C, panelStyle, panelTitleStyle, inputStyle } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";

export default function CartSummaryPanel({ cart, subtotal, discount, appliedPromo, total, onChangeQty, onRemove, onCheckout, promoInput, setPromoInput, promoError, onApplyPromo, onRemovePromo, readOnly }) {
  return (
    <div style={{ ...panelStyle, position: "sticky", top: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <ShoppingBasket size={17} color={C.caramel} />
        <div style={panelTitleStyle}>
          Giỏ hàng {cart.length > 0 && <span className="num" style={{ color: C.muted, fontWeight: 500, fontSize: 13 }}>({cart.reduce((s, l) => s + l.qty, 0)})</span>}
        </div>
      </div>
      {cart.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 13.5, padding: "16px 0" }}>Giỏ hàng đang trống. Chọn sản phẩm để bắt đầu.</div>
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14, maxHeight: 340, overflowY: "auto" }}>
            {cart.map((l) => (
              <div key={l.productId} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.name}</div>
                  <div className="num" style={{ fontSize: 12, color: C.muted }}>{fmtVND(l.price)} × {l.qty}</div>
                </div>
                {!readOnly && (
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <IconBtn onClick={() => onChangeQty(l.productId, -1)} title="Giảm"><Minus size={11} /></IconBtn>
                    <span className="num" style={{ width: 20, textAlign: "center", fontSize: 12.5 }}>{l.qty}</span>
                    <IconBtn onClick={() => onChangeQty(l.productId, 1)} title="Tăng"><Plus size={11} /></IconBtn>
                    <IconBtn onClick={() => onRemove(l.productId)} title="Xoá" tone="coral"><X size={11} /></IconBtn>
                  </div>
                )}
              </div>
            ))}
          </div>

          {!readOnly && (
            <div style={{ marginBottom: 14 }}>
              {appliedPromo ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.oliveSoft, borderRadius: 8, padding: "8px 10px" }}>
                  <span style={{ fontSize: 12.5, color: C.olive, fontWeight: 700 }}>{appliedPromo.code} đã áp dụng</span>
                  <button onClick={onRemovePromo} style={{ background: "none", border: "none", cursor: "pointer", color: C.coral, fontSize: 12 }}>Bỏ mã</button>
                </div>
              ) : (
                <div style={{ display: "flex", gap: 6 }}>
                  <input style={{ ...inputStyle, textTransform: "uppercase", fontSize: 12.5, padding: "7px 9px" }} value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Mã giảm giá" />
                  <Button variant="ghost" onClick={onApplyPromo} style={{ padding: "7px 12px", fontSize: 12.5, flexShrink: 0 }}>Áp dụng</Button>
                </div>
              )}
              {promoError && <div style={{ color: C.coral, fontSize: 11.5, marginTop: 4 }}>{promoError}</div>}
            </div>
          )}

          <div style={{ paddingTop: 12, borderTop: `1px solid ${C.border}`, marginBottom: 14 }}>
            {discount > 0 && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3, color: C.muted }}>
                  <span>Tạm tính</span><span className="num">{fmtVND(subtotal)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, color: C.olive }}>
                  <span>Giảm giá</span><span className="num">−{fmtVND(discount)}</span>
                </div>
              </>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint, fontSize: 17 }}>{fmtVND(total)}</span>
            </div>
          </div>
          {!readOnly && onCheckout && (
            <Button variant="accent" onClick={onCheckout} style={{ width: "100%", justifyContent: "center" }}>
              <ClipboardCheck size={15} /> Tiến hành đặt hàng
            </Button>
          )}
        </>
      )}
    </div>
  );
}
