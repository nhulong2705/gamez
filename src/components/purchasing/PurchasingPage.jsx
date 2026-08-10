"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Truck, AlertTriangle, ClipboardCheck, Loader2 } from "lucide-react";
import { C, panelStyle, inputStyle } from "@/lib/design-tokens";
import { fmtVND, fmtDate } from "@/lib/format";
import { getPODebt, getPOPaid, getPOPaymentInfo, getSupplierDebt } from "@/lib/debt";
import { listProducts } from "@/lib/data/products";
import { listSuppliers, createSupplier, updateSupplier, deleteSupplier } from "@/lib/data/suppliers";
import { listPurchaseOrders, createPurchaseOrder, addPOPayment, deletePurchaseOrder } from "@/lib/data/purchaseOrders";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import SupplierForm from "./SupplierForm";
import PurchaseOrderForm from "./PurchaseOrderForm";
import SupplierDebtModal from "./SupplierDebtModal";

export default function PurchasingPage() {
  const showToast = useToast();
  const [suppliers, setSuppliers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("orders"); // orders | suppliers
  const [supplierModal, setSupplierModal] = useState(null);
  const [confirmDeleteSupplier, setConfirmDeleteSupplier] = useState(null);
  const [showNewPO, setShowNewPO] = useState(false);
  const [viewPO, setViewPO] = useState(null);
  const [confirmDeletePO, setConfirmDeletePO] = useState(null);
  const [debtSupplier, setDebtSupplier] = useState(null);
  const [payingPO, setPayingPO] = useState(false);
  const [payAmount, setPayAmount] = useState("");

  const load = useCallback(async () => {
    const [s, po, p] = await Promise.all([listSuppliers(), listPurchaseOrders(), listProducts()]);
    setSuppliers(s);
    setPurchaseOrders(po);
    setProducts(p);
  }, []);

  useEffect(() => {
    load()
      .catch(() => showToast("Không tải được dữ liệu nhập hàng", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const supMap = Object.fromEntries(suppliers.map((s) => [s.id, s.name]));
  const totalPayable = purchaseOrders.reduce((s, po) => s + getPODebt(po), 0);

  const openAddSupplier = () => setSupplierModal({ mode: "add", data: { name: "", phone: "", address: "", note: "" } });
  const openEditSupplier = (s) => setSupplierModal({ mode: "edit", data: { ...s } });

  const saveSupplier = async (data) => {
    if (!data.name.trim()) {
      showToast("Vui lòng nhập tên nhà cung cấp", "coral");
      return;
    }
    try {
      if (supplierModal.mode === "add") {
        const created = await createSupplier(data);
        setSuppliers((prev) => [...prev, created]);
        showToast("Đã thêm nhà cung cấp");
      } else {
        const updated = await updateSupplier(data.id, data);
        setSuppliers((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        showToast("Đã cập nhật nhà cung cấp");
      }
      setSupplierModal(null);
    } catch (e) {
      showToast(e.message || "Không lưu được nhà cung cấp", "coral");
    }
  };

  const doDeleteSupplier = async (id) => {
    try {
      await deleteSupplier(id);
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
      showToast("Đã xoá nhà cung cấp", "coral");
    } catch (e) {
      showToast(e.message || "Không xoá được nhà cung cấp", "coral");
    } finally {
      setConfirmDeleteSupplier(null);
    }
  };

  const createPO = async (draft) => {
    try {
      const paidAmount = Math.max(0, Math.min(Number(draft.paidAmount) || 0, draft.total));
      const newPO = await createPurchaseOrder({
        code: "PN" + Math.floor(100000 + Math.random() * 900000),
        supplierId: draft.supplierId,
        total: draft.total,
        status: "Đã nhận hàng",
        note: draft.note,
        items: draft.items,
      });
      if (paidAmount > 0) await addPOPayment(newPO.id, paidAmount, paidAmount >= draft.total ? "Thanh toán đủ khi nhập" : "Trả trước một phần");
      const [refreshedPOs, refreshedProducts] = await Promise.all([listPurchaseOrders(), listProducts()]);
      setPurchaseOrders(refreshedPOs);
      setProducts(refreshedProducts);
      showToast(paidAmount < draft.total ? `Đã nhập hàng ${newPO.code} — còn nợ NCC ${fmtVND(draft.total - paidAmount)}` : "Đã nhập hàng " + newPO.code);
      setShowNewPO(false);
    } catch (e) {
      showToast(e.message || "Không tạo được đơn nhập hàng", "coral");
    }
  };

  const doDeletePO = async (po) => {
    try {
      await deletePurchaseOrder(po.id);
      setPurchaseOrders((prev) => prev.filter((p) => p.id !== po.id));
      showToast("Đã xoá đơn nhập hàng", "coral");
    } catch (e) {
      showToast(e.message || "Không xoá được đơn nhập hàng", "coral");
    } finally {
      setConfirmDeletePO(null);
    }
  };

  const recordPOPayment = async (po, amount) => {
    if (!amount || amount <= 0) return;
    try {
      await addPOPayment(po.id, amount, "Thanh toán cho NCC");
      const refreshed = await listPurchaseOrders();
      setPurchaseOrders(refreshed);
      setViewPO(refreshed.find((p) => p.id === po.id));
      showToast(`Đã ghi nhận thanh toán ${fmtVND(amount)}`);
      setPayingPO(false);
      setPayAmount("");
    } catch (e) {
      showToast(e.message || "Không ghi nhận được thanh toán", "coral");
    }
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
      <PageHeader
        module="purchasing"
        eyebrow="KHO HÀNG"
        title="Nhập hàng"
        action={
          <Button variant="accent" onClick={() => (view === "orders" ? setShowNewPO(true) : openAddSupplier())}>
            <Plus size={16} /> {view === "orders" ? "Tạo đơn nhập hàng" : "Thêm nhà cung cấp"}
          </Button>
        }
      />

      {totalPayable > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.rustSoft, borderLeft: `4px solid ${C.rust}`, borderRadius: 10, padding: "12px 16px", marginBottom: 16 }}>
          <AlertTriangle size={17} color={C.rust} />
          <div style={{ fontSize: 13.5 }}>
            Tổng công nợ phải trả nhà cung cấp: <strong className="num" style={{ color: C.rust }}>{fmtVND(totalPayable)}</strong>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => setView("orders")} style={{ border: `1px solid ${view === "orders" ? C.ink : C.border}`, background: view === "orders" ? C.ink : C.paper, color: view === "orders" ? "#fff" : C.inkSoft, borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
          Đơn nhập hàng
        </button>
        <button onClick={() => setView("suppliers")} style={{ border: `1px solid ${view === "suppliers" ? C.ink : C.border}`, background: view === "suppliers" ? C.ink : C.paper, color: view === "suppliers" ? "#fff" : C.inkSoft, borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
          Nhà cung cấp
        </button>
      </div>

      {view === "orders" ? (
        <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
          {purchaseOrders.length === 0 ? (
            <EmptyState icon={<Truck size={32} />} title="Chưa có đơn nhập hàng" hint="Tạo đơn nhập hàng đầu tiên để nhập kho." />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr style={{ background: C.paperAlt }}>
                    {["Mã phiếu", "Nhà cung cấp", "Ngày", "Tổng tiền", "Thanh toán", ""].map((h, i) => (
                      <th key={i} style={{ padding: "11px 14px", textAlign: i === 3 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...purchaseOrders]
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .map((po) => {
                      const info = getPOPaymentInfo(po);
                      return (
                        <tr
                          key={po.id}
                          style={{ borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}
                          onClick={() => {
                            setViewPO(po);
                            setPayingPO(false);
                            setPayAmount("");
                          }}
                        >
                          <td className="num" style={{ padding: "12px 14px", fontWeight: 700, color: C.rust }}>{po.code}</td>
                          <td style={{ padding: "12px 14px" }}>{supMap[po.supplierId] || "—"}</td>
                          <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{fmtDate(po.date)}</td>
                          <td className="num" style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700 }}>{fmtVND(po.total)}</td>
                          <td style={{ padding: "12px 14px" }}><Badge tone={info.tone}>{info.label}</Badge></td>
                          <td style={{ padding: "12px 14px" }} onClick={(e) => e.stopPropagation()}>
                            <IconBtn onClick={() => setConfirmDeletePO(po)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
          {suppliers.length === 0 ? (
            <EmptyState icon={<Truck size={32} />} title="Chưa có nhà cung cấp" hint="Thêm nhà cung cấp đầu tiên của bạn." />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr style={{ background: C.paperAlt }}>
                    {["Nhà cung cấp", "Điện thoại", "Địa chỉ", "Công nợ", ""].map((h, i) => (
                      <th key={i} style={{ padding: "11px 14px", textAlign: i === 3 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s) => {
                    const debt = getSupplierDebt(s.id, purchaseOrders);
                    return (
                      <tr key={s.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                        <td style={{ padding: "12px 14px", fontWeight: 500 }}>{s.name}</td>
                        <td className="num" style={{ padding: "12px 14px", fontSize: 13 }}>{s.phone || "—"}</td>
                        <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{s.address || "—"}</td>
                        <td className="num" style={{ padding: "12px 14px", textAlign: "right" }}>
                          {debt > 0 ? (
                            <button onClick={() => setDebtSupplier(s)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontWeight: 700, color: C.rust, fontFamily: "IBM Plex Mono, monospace" }}>
                              {fmtVND(debt)}
                            </button>
                          ) : (
                            <span style={{ color: C.muted }}>—</span>
                          )}
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                            <IconBtn onClick={() => openEditSupplier(s)} title="Sửa"><Pencil size={14} /></IconBtn>
                            <IconBtn onClick={() => setConfirmDeleteSupplier(s)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showNewPO && (
        <Modal title="Tạo đơn nhập hàng" onClose={() => setShowNewPO(false)} width={620} accent={C.rust}>
          <PurchaseOrderForm products={products} suppliers={suppliers} onCancel={() => setShowNewPO(false)} onCreate={createPO} />
        </Modal>
      )}

      {viewPO && (
        <Modal title={`Đơn nhập hàng ${viewPO.code}`} onClose={() => setViewPO(null)} width={480} accent={C.rust}>
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 4 }}>Nhà cung cấp</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{supMap[viewPO.supplierId] || "—"}</div>
          <div style={{ fontSize: 13.5, color: C.muted, marginBottom: 6 }}>Sản phẩm nhập</div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 14 }}>
            {viewPO.items.map((it, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 12px", borderTop: i ? `1px solid ${C.border}` : "none", fontSize: 13.5 }}>
                <span>
                  {it.name} <span className="num" style={{ color: C.muted }}>× {it.qty}</span>
                </span>
                <span className="num" style={{ fontWeight: 700 }}>{fmtVND(it.cost * it.qty)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", background: C.paperAlt, borderTop: `1px solid ${C.border}`, fontWeight: 700 }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.rust }}>{fmtVND(viewPO.total)}</span>
            </div>
          </div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 12px", marginBottom: 10, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ color: C.muted }}>Đã trả NCC</span><span className="num" style={{ fontWeight: 700, color: C.mint }}>{fmtVND(getPOPaid(viewPO))}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: C.muted }}>Còn nợ</span>
              <span className="num" style={{ fontWeight: 700, color: getPODebt(viewPO) > 0 ? C.rust : C.text }}>{fmtVND(getPODebt(viewPO))}</span>
            </div>
          </div>
          {getPODebt(viewPO) > 0 &&
            (payingPO ? (
              <div style={{ display: "flex", gap: 6 }}>
                <input type="number" autoFocus style={{ ...inputStyle, flex: 1 }} placeholder={`Tối đa ${fmtVND(getPODebt(viewPO))}`} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
                <Button variant="accent" onClick={() => recordPOPayment(viewPO, Math.min(Number(payAmount) || 0, getPODebt(viewPO)))}>Lưu</Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setPayingPO(false);
                    setPayAmount("");
                  }}
                >
                  Huỷ
                </Button>
              </div>
            ) : (
              <Button variant="ghost" onClick={() => setPayingPO(true)} style={{ width: "100%", justifyContent: "center" }}>
                <ClipboardCheck size={14} /> Ghi nhận thanh toán cho NCC
              </Button>
            ))}
        </Modal>
      )}

      {debtSupplier && (
        <SupplierDebtModal
          supplier={debtSupplier}
          allPOs={purchaseOrders}
          onClose={() => setDebtSupplier(null)}
          onPaid={async () => setPurchaseOrders(await listPurchaseOrders())}
          showToast={showToast}
        />
      )}

      {supplierModal && (
        <Modal title={supplierModal.mode === "add" ? "Thêm nhà cung cấp" : "Sửa nhà cung cấp"} onClose={() => setSupplierModal(null)} accent={C.rust}>
          <SupplierForm data={supplierModal.data} onCancel={() => setSupplierModal(null)} onSave={saveSupplier} />
        </Modal>
      )}
      {confirmDeleteSupplier && (
        <Modal title="Xoá nhà cung cấp?" onClose={() => setConfirmDeleteSupplier(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>
            Xoá <strong>{confirmDeleteSupplier.name}</strong>? Các đơn nhập hàng liên quan vẫn được giữ lại.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDeleteSupplier(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDeleteSupplier(confirmDeleteSupplier.id)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
      {confirmDeletePO && (
        <Modal title="Xoá đơn nhập hàng?" onClose={() => setConfirmDeletePO(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>
            Xoá phiếu <strong>{confirmDeletePO.code}</strong>? Lưu ý: tồn kho đã nhập sẽ không tự động trừ lại.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDeletePO(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDeletePO(confirmDeletePO)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
