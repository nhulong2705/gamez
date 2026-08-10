"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Store, Package, Plus, ArrowLeft, ClipboardCheck, ShoppingBasket, Loader2 } from "lucide-react";
import { C, panelStyle, inputStyle } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import { listProducts } from "@/lib/data/products";
import { listCustomers, createCustomer } from "@/lib/data/customers";
import { listPromotions, computeDiscount } from "@/lib/data/promotions";
import { createOrder } from "@/lib/data/orders";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Field from "@/components/ui/Field";
import EmptyState from "@/components/ui/EmptyState";
import CartSummaryPanel from "./CartSummaryPanel";

export default function StorefrontPage() {
  const showToast = useToast();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Tất cả");
  const [cart, setCart] = useState([]);
  const [step, setStep] = useState("browse"); // browse | checkout | done
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");

  useEffect(() => {
    Promise.all([listProducts(), listCustomers(), listPromotions()])
      .then(([p, c, promo]) => {
        setProducts(p);
        setCustomers(c);
        setPromotions(promo);
      })
      .catch(() => showToast("Không tải được cửa hàng online", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = useMemo(() => ["Tất cả", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))], [products]);
  const filtered = products
    .filter((p) => p.quantity > 0)
    .filter((p) => categoryFilter === "Tất cả" || p.category === categoryFilter)
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const inCartQty = (productId) => cart.find((l) => l.productId === productId)?.qty || 0;

  const addToCart = (p) => {
    const already = cart.find((l) => l.productId === p.id);
    if (already) {
      if (already.qty >= p.quantity) {
        showToast(`Chỉ còn ${p.quantity} ${p.unit} trong kho`, "coral");
        return;
      }
      setCart(cart.map((l) => (l.productId === p.id ? { ...l, qty: l.qty + 1 } : l)));
    } else {
      setCart([...cart, { productId: p.id, name: p.name, price: p.price, qty: 1, maxQty: p.quantity, unit: p.unit }]);
    }
  };
  const changeQty = (id, delta) => setCart(cart.map((l) => (l.productId !== id ? l : { ...l, qty: Math.max(1, Math.min(l.qty + delta, l.maxQty)) })));
  const removeLine = (id) => setCart(cart.filter((l) => l.productId !== id));
  const cartSubtotal = cart.reduce((s, l) => s + l.price * l.qty, 0);
  const cartDiscount = computeDiscount(appliedPromo, cartSubtotal);
  const cartTotal = cartSubtotal - cartDiscount;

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

  const submitOrder = async () => {
    if (!form.name.trim()) {
      showToast("Vui lòng nhập tên khách hàng", "coral");
      return;
    }
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      let customerId;
      const existing = form.phone ? customers.find((c) => c.phone === form.phone.trim()) : null;
      if (existing) {
        customerId = existing.id;
      } else {
        const newCust = await createCustomer({ name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), note: "Khách đặt qua website" });
        setCustomers((prev) => [...prev, newCust]);
        customerId = newCust.id;
      }

      const newOrder = await createOrder({
        code: "DH" + Math.floor(100000 + Math.random() * 900000),
        customerId,
        subtotal: cartSubtotal,
        promoCode: appliedPromo?.code || "",
        discount: cartDiscount,
        total: cartTotal,
        status: "Đang xử lý",
        note: form.note || "",
        channel: "Website online",
        address: form.address.trim(),
        items: cart.map(({ productId, name, price, qty }) => ({ productId, name, price, qty })),
        initialPayment: 0,
      });
      setProducts(await listProducts());
      setPlacedOrder(newOrder);
      setStep("done");
    } catch (e) {
      showToast(e.message || "Không đặt được đơn hàng", "coral");
    } finally {
      setSubmitting(false);
    }
  };

  const startOver = () => {
    setCart([]);
    setForm({ name: "", phone: "", address: "", note: "" });
    setPlacedOrder(null);
    setAppliedPromo(null);
    setPromoInput("");
    setStep("browse");
  };

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: C.muted }}>
        <Loader2 size={22} className="spin" />
      </div>
    );
  }

  if (step === "done" && placedOrder) {
    return (
      <div>
        <PageHeader module="storefront" eyebrow="CỬA HÀNG ONLINE" title="Đặt hàng thành công" />
        <div style={{ ...panelStyle, maxWidth: 460, margin: "20px auto", textAlign: "center", padding: "36px 28px" }}>
          <img src="/logo.jpg" alt="VPP Minh Kim" style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 14px", display: "block" }} />
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: C.mintSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <ClipboardCheck size={20} color={C.mint} />
          </div>
          <div style={{ fontFamily: "Poppins, sans-serif", fontSize: 19, fontWeight: 700, color: C.ink, marginBottom: 6 }}>Cảm ơn bạn đã đặt hàng!</div>
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 18 }}>Mã đơn hàng của bạn</div>
          <div className="num" style={{ fontSize: 24, fontWeight: 700, color: C.gold, marginBottom: 22 }}>{placedOrder.code}</div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", textAlign: "left", marginBottom: 22 }}>
            {placedOrder.items.map((it, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none", fontSize: 13.5 }}>
                <span>{it.name} <span className="num" style={{ color: C.muted }}>× {it.qty}</span></span>
                <span className="num" style={{ fontWeight: 600 }}>{fmtVND(it.price * it.qty)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", background: C.paperAlt, fontWeight: 700 }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint }}>{fmtVND(placedOrder.total)}</span>
            </div>
          </div>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 22 }}>Cửa hàng sẽ liên hệ xác nhận và giao hàng sớm nhất.</div>
          <Button variant="accent" onClick={startOver}><ShoppingBasket size={15} /> Đặt đơn khác</Button>
        </div>
      </div>
    );
  }

  if (step === "checkout") {
    return (
      <div>
        <PageHeader module="storefront" eyebrow="CỬA HÀNG ONLINE" title="Thông tin giao hàng" />
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16, alignItems: "flex-start" }}>
          <div style={panelStyle}>
            <button onClick={() => setStep("browse")} style={{ background: "none", border: "none", cursor: "pointer", color: C.inkSoft, display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, marginBottom: 16, padding: 0 }}>
              <ArrowLeft size={15} /> Quay lại giỏ hàng
            </button>
            <Field label="Họ và tên"><input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nguyễn Văn A" /></Field>
            <Field label="Số điện thoại"><input style={inputStyle} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09xxxxxxxx" /></Field>
            <Field label="Địa chỉ giao hàng"><input style={inputStyle} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Số nhà, đường, phường/xã, tỉnh/thành" /></Field>
            <Field label="Ghi chú (tuỳ chọn)"><input style={inputStyle} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Giao giờ hành chính…" /></Field>
            <Button variant="accent" onClick={submitOrder} disabled={submitting} style={{ width: "100%", justifyContent: "center", marginTop: 6 }}>
              {submitting ? <Loader2 size={15} className="spin" /> : <ClipboardCheck size={15} />} Xác nhận đặt hàng
            </Button>
          </div>
          <CartSummaryPanel cart={cart} subtotal={cartSubtotal} discount={cartDiscount} appliedPromo={appliedPromo} total={cartTotal} readOnly />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        module="storefront"
        eyebrow="CỬA HÀNG ONLINE"
        title="Chọn sản phẩm"
        action={<Badge tone="muted">Chế độ tự đặt hàng — dành cho khách xem tại quầy hoặc qua link chia sẻ</Badge>}
      />
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
            <div style={{ position: "relative", width: 260 }}>
              <Search size={16} style={{ position: "absolute", left: 11, top: 10, color: C.muted }} />
              <input placeholder="Tìm sản phẩm…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
            </div>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ ...inputStyle, width: 180 }}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={<Store size={32} />} title="Không có sản phẩm" hint="Thử tìm với từ khoá hoặc danh mục khác." />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 12 }}>
              {filtered.map((p) => {
                const qtyInCart = inCartQty(p.id);
                return (
                  <div key={p.id} style={{ background: C.paper, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ width: "100%", aspectRatio: "1.5", background: C.caramelSoft, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                      {p.image ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Package size={26} color={C.caramel} />}
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.35, minHeight: 36 }}>{p.name}</div>
                    <Badge tone="mint">{p.category || "Khác"}</Badge>
                    <div className="num" style={{ fontSize: 16, fontWeight: 700, color: C.ink }}>{fmtVND(p.price)}</div>
                    <div style={{ fontSize: 11.5, color: C.muted }}>Còn {p.quantity} {p.unit}</div>
                    <Button variant={qtyInCart > 0 ? "ghost" : "accent"} onClick={() => addToCart(p)} style={{ width: "100%", justifyContent: "center", marginTop: 2 }} disabled={qtyInCart >= p.quantity}>
                      <Plus size={14} /> {qtyInCart > 0 ? `Đã thêm (${qtyInCart})` : "Thêm vào giỏ"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <CartSummaryPanel
          cart={cart}
          subtotal={cartSubtotal}
          discount={cartDiscount}
          appliedPromo={appliedPromo}
          total={cartTotal}
          onChangeQty={changeQty}
          onRemove={removeLine}
          onCheckout={() => setStep("checkout")}
          promoInput={promoInput}
          setPromoInput={setPromoInput}
          promoError={promoError}
          onApplyPromo={applyPromo}
          onRemovePromo={() => {
            setAppliedPromo(null);
            setPromoInput("");
          }}
        />
      </div>
    </div>
  );
}
