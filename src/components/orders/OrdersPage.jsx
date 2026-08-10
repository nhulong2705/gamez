"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Search, ShoppingCart, Printer, Trash2, RotateCcw, MapPin, ClipboardCheck, Loader2 } from "lucide-react";
import { C, panelStyle, inputStyle } from "@/lib/design-tokens";
import { fmtVND, fmtDate } from "@/lib/format";
import { getOrderPaid, getOrderDebt } from "@/lib/debt";
import { listProducts } from "@/lib/data/products";
import { listCustomers } from "@/lib/data/customers";
import { listPromotions } from "@/lib/data/promotions";
import { listOrders, createOrder, updateOrderStatus, addOrderPayment, deleteOrder } from "@/lib/data/orders";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import ChannelBadge from "@/components/layout/ChannelBadge";
import StatusBadge from "@/components/layout/StatusBadge";
import PaymentBadge from "@/components/layout/PaymentBadge";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import NewOrderForm from "./NewOrderForm";
import InvoiceModal from "./InvoiceModal";
import ReturnModal from "./ReturnModal";

export default function OrdersPage() {
  const showToast = useToast();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [showNew, setShowNew] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmountInput, setPaymentAmountInput] = useState("");
  const [returnOrder, setReturnOrder] = useState(null);

  const load = useCallback(async () => {
    const [o, p, c, promo] = await Promise.all([listOrders(), listProducts(), listCustomers(), listPromotions()]);
    setOrders(o);
    setProducts(p);
    setCustomers(c);
    setPromotions(promo);
    return o;
  }, []);

  useEffect(() => {
    load()
      .catch(() => showToast("Không tải được đơn hàng", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const custMap = Object.fromEntries(customers.map((c) => [c.id, c.name]));
  const custObjMap = Object.fromEntries(customers.map((c) => [c.id, c]));
  const filtered = orders
    .filter((o) => statusFilter === "Tất cả" || o.status === statusFilter)
    .filter((o) => (o.code + (custMap[o.customerId] || "")).toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const doCreateOrder = async (draft) => {
    try {
      const paidAmount = Math.max(0, Math.min(Number(draft.paidAmount) || 0, draft.total));
      const newOrder = await createOrder({
        code: "DH" + Math.floor(100000 + Math.random() * 900000),
        customerId: draft.customerId || null,
        subtotal: draft.subtotal,
        promoCode: draft.promoCode,
        discount: draft.discount,
        total: draft.total,
        status: "Hoàn thành",
        note: draft.note,
        channel: "Tại quầy",
        address: "",
        items: draft.items,
        initialPayment: paidAmount,
      });
      setOrders((prev) => [newOrder, ...prev]);
      setProducts(await listProducts());
      showToast(paidAmount < draft.total ? `Đã tạo đơn ${newOrder.code} — còn nợ ${fmtVND(draft.total - paidAmount)}` : "Đã tạo đơn hàng " + newOrder.code);
      setShowNew(false);
    } catch (e) {
      showToast(e.message || "Không tạo được đơn hàng", "coral");
    }
  };

  const updateStatus = async (order, status) => {
    try {
      await updateOrderStatus(order.id, status);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      showToast("Đã cập nhật trạng thái đơn " + order.code);
      setViewOrder(null);
    } catch (e) {
      showToast(e.message || "Không cập nhật được trạng thái", "coral");
    }
  };

  const recordPayment = async (order, amount) => {
    if (!amount || amount <= 0) return;
    try {
      await addOrderPayment(order.id, amount, "Thanh toán công nợ");
      const refreshed = await listOrders();
      setOrders(refreshed);
      setViewOrder(refreshed.find((o) => o.id === order.id));
      showToast(`Đã ghi nhận thanh toán ${fmtVND(amount)}`);
      setShowPaymentForm(false);
      setPaymentAmountInput("");
    } catch (e) {
      showToast(e.message || "Không ghi nhận được thanh toán", "coral");
    }
  };

  const doDelete = async (order) => {
    try {
      await deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      showToast("Đã xoá đơn hàng", "coral");
    } catch (e) {
      showToast(e.message || "Không xoá được đơn hàng", "coral");
    } finally {
      setConfirmDelete(null);
    }
  };

  const afterReturn = async (didUpdate) => {
    const closingOrderId = returnOrder?.id;
    setReturnOrder(null);
    if (!didUpdate) return;
    const [refreshedOrders, refreshedProducts] = await Promise.all([listOrders(), listProducts()]);
    setOrders(refreshedOrders);
    setProducts(refreshedProducts);
    setViewOrder(refreshedOrders.find((o) => o.id === closingOrderId) || null);
  };

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: C.muted }}>
        <Loader2 size={22} className="spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader module="orders" eyebrow="BÁN HÀNG" title="Đơn hàng" action={<Button variant="accent" onClick={() => setShowNew(true)}><Plus size={16} /> Tạo đơn hàng</Button>} />
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: 300 }}>
          <Search size={16} style={{ position: "absolute", left: 11, top: 10, color: C.muted }} />
          <input placeholder="Tìm theo mã đơn, khách hàng…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ ...inputStyle, width: 170 }}>
          {["Tất cả", "Hoàn thành", "Đang xử lý", "Đã hủy"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <EmptyState icon={<ShoppingCart size={32} />} title="Không có đơn hàng" hint="Tạo đơn hàng mới để bắt đầu bán hàng." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr style={{ background: C.paperAlt }}>
                  {["Mã đơn", "Khách hàng", "Kênh", "Ngày", "SL sản phẩm", "Tổng tiền", "Trạng thái", "Thanh toán", ""].map((h, i) => (
                    <th key={i} style={{ padding: "11px 14px", textAlign: i === 5 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr
                    key={o.id}
                    style={{ borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}
                    onClick={() => {
                      setViewOrder(o);
                      setShowPaymentForm(false);
                      setPaymentAmountInput("");
                    }}
                  >
                    <td className="num" style={{ padding: "12px 14px", fontWeight: 700, color: C.gold }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        {o.code}
                        {(o.returns || []).length > 0 && <RotateCcw size={12} color={C.coral} />}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px" }}>{custMap[o.customerId] || "Khách lẻ"}</td>
                    <td style={{ padding: "12px 14px" }}><ChannelBadge channel={o.channel} /></td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{fmtDate(o.date)}</td>
                    <td className="num" style={{ padding: "12px 14px" }}>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="num" style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700 }}>{fmtVND(o.total)}</td>
                    <td style={{ padding: "12px 14px" }}><StatusBadge status={o.status} /></td>
                    <td style={{ padding: "12px 14px" }}><PaymentBadge order={o} /></td>
                    <td style={{ padding: "12px 14px" }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <IconBtn onClick={() => setInvoiceOrder(o)} title="In hoá đơn"><Printer size={14} /></IconBtn>
                        <IconBtn onClick={() => setConfirmDelete(o)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showNew && (
        <Modal title="Tạo đơn hàng mới" onClose={() => setShowNew(false)} width={620} accent={C.gold}>
          <NewOrderForm products={products} customers={customers} promotions={promotions} onCancel={() => setShowNew(false)} onCreate={doCreateOrder} />
        </Modal>
      )}
      {viewOrder && (
        <Modal
          title={`Đơn hàng ${viewOrder.code}`}
          onClose={() => {
            setViewOrder(null);
            setShowPaymentForm(false);
            setPaymentAmountInput("");
          }}
          width={480}
          accent={C.gold}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <div style={{ fontSize: 13.5, color: C.muted }}>Khách hàng</div>
            <ChannelBadge channel={viewOrder.channel} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{custMap[viewOrder.customerId] || "Khách lẻ"}</div>
          {viewOrder.address && (
            <div style={{ fontSize: 13, color: C.muted, marginTop: -10, marginBottom: 14, display: "flex", gap: 5 }}>
              <MapPin size={13} style={{ marginTop: 2, flexShrink: 0 }} /> {viewOrder.address}
            </div>
          )}
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Sản phẩm</div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 14 }}>
            {viewOrder.items.map((it, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none", fontSize: 13.5 }}>
                <span>
                  {it.name} <span className="num" style={{ color: C.muted }}>× {it.qty}</span>
                </span>
                <span className="num" style={{ fontWeight: 700 }}>{fmtVND(it.price * it.qty)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", background: C.paperAlt, borderTop: `1px solid ${C.border}`, fontWeight: 700 }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint }}>{fmtVND(viewOrder.total)}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <div style={{ fontSize: 13.5, color: C.muted }}>Thanh toán</div>
            <PaymentBadge order={viewOrder} />
          </div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px", marginBottom: 10, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ color: C.muted }}>Đã thu</span><span className="num" style={{ fontWeight: 700, color: C.mint }}>{fmtVND(getOrderPaid(viewOrder))}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: C.muted }}>Còn nợ</span>
              <span className="num" style={{ fontWeight: 700, color: getOrderDebt(viewOrder) > 0 ? C.coral : C.text }}>{fmtVND(getOrderDebt(viewOrder))}</span>
            </div>
            {(viewOrder.payments || []).length > 0 && (
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px dashed ${C.border}`, display: "flex", flexDirection: "column", gap: 4 }}>
                {viewOrder.payments.map((p) => (
                  <div key={p.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.muted }}>
                    <span>{fmtDate(p.date)} · {p.note}</span>
                    <span className="num">{fmtVND(p.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {getOrderDebt(viewOrder) > 0 &&
            (showPaymentForm ? (
              <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
                <input type="number" autoFocus style={{ ...inputStyle, flex: 1 }} placeholder={`Tối đa ${fmtVND(getOrderDebt(viewOrder))}`} value={paymentAmountInput} onChange={(e) => setPaymentAmountInput(e.target.value)} />
                <Button variant="accent" onClick={() => recordPayment(viewOrder, Math.min(Number(paymentAmountInput) || 0, getOrderDebt(viewOrder)))}>Lưu</Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowPaymentForm(false);
                    setPaymentAmountInput("");
                  }}
                >
                  Huỷ
                </Button>
              </div>
            ) : (
              <Button variant="ghost" onClick={() => setShowPaymentForm(true)} style={{ width: "100%", justifyContent: "center", marginBottom: 18 }}>
                <ClipboardCheck size={14} /> Ghi nhận thanh toán
              </Button>
            ))}
          {(viewOrder.returns || []).length > 0 && (
            <>
              <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Lịch sử trả / đổi hàng</div>
              <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 14 }}>
                {viewOrder.returns.map((r, i) => (
                  <div key={r.id} style={{ padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none", fontSize: 12.5 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontWeight: 700, color: C.coral }}>{r.type} · {fmtDate(r.date)}</span>
                      <span className="num" style={{ fontWeight: 700, color: r.netAdjustment > 0 ? C.coral : C.mint }}>
                        {r.netAdjustment > 0 ? "+" : ""}
                        {fmtVND(r.netAdjustment)}
                      </span>
                    </div>
                    <div style={{ color: C.muted }}>
                      Trả lại: {r.items.map((it) => `${it.name} ×${it.qty}`).join(", ")}
                      {r.exchangeItems?.length > 0 && <> · Đổi lấy: {r.exchangeItems.map((it) => `${it.name} ×${it.qty}`).join(", ")}</>}
                    </div>
                    {r.note && <div style={{ color: C.muted, fontStyle: "italic", marginTop: 2 }}>{r.note}</div>}
                  </div>
                ))}
              </div>
            </>
          )}
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Trạng thái</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
            {["Đang xử lý", "Hoàn thành", "Đã hủy"].map((s) => (
              <button
                key={s}
                onClick={() => updateStatus(viewOrder, s)}
                style={{ border: `1px solid ${viewOrder.status === s ? C.ink : C.border}`, background: viewOrder.status === s ? C.ink : C.paper, color: viewOrder.status === s ? "#fff" : C.inkSoft, borderRadius: 8, padding: "7px 12px", fontSize: 13, cursor: "pointer", fontWeight: 700 }}
              >
                {s}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {viewOrder.status !== "Đã hủy" && (
              <Button variant="ghost" onClick={() => setReturnOrder(viewOrder)} style={{ flex: 1, justifyContent: "center" }}>
                <RotateCcw size={14} /> Trả / đổi hàng
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                setInvoiceOrder(viewOrder);
                setViewOrder(null);
              }}
              style={{ flex: 1, justifyContent: "center" }}
            >
              <Printer size={14} /> In hoá đơn
            </Button>
          </div>
        </Modal>
      )}
      {returnOrder && <ReturnModal order={returnOrder} products={products} onClose={afterReturn} showToast={showToast} />}
      {invoiceOrder && <InvoiceModal order={invoiceOrder} customer={custObjMap[invoiceOrder.customerId]} onClose={() => setInvoiceOrder(null)} />}
      {confirmDelete && (
        <Modal title="Xoá đơn hàng?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>
            Xoá đơn <strong>{confirmDelete.code}</strong>? Lưu ý: tồn kho sẽ không được hoàn lại tự động.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDelete(confirmDelete)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
