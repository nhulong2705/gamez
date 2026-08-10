"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, Users, AlertTriangle, Loader2 } from "lucide-react";
import { C, panelStyle, inputStyle } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import { getOrderDebt } from "@/lib/debt";
import { listCustomers, createCustomer, updateCustomer, deleteCustomer } from "@/lib/data/customers";
import { listOrders } from "@/lib/data/orders";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import CustomerForm from "./CustomerForm";
import DebtModal from "./DebtModal";

export default function CustomersPage() {
  const showToast = useToast();
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [debtCustomer, setDebtCustomer] = useState(null);

  const load = useCallback(async () => {
    const [c, o] = await Promise.all([listCustomers(), listOrders()]);
    setCustomers(c);
    setOrders(o);
  }, []);

  useEffect(() => {
    load()
      .catch(() => showToast("Không tải được danh sách khách hàng", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const spendMap = useMemo(() => {
    const map = {};
    orders.filter((o) => o.status !== "Đã hủy").forEach((o) => { map[o.customerId] = (map[o.customerId] || 0) + o.total; });
    return map;
  }, [orders]);
  const debtMap = useMemo(() => {
    const map = {};
    orders.forEach((o) => { map[o.customerId] = (map[o.customerId] || 0) + getOrderDebt(o); });
    return map;
  }, [orders]);
  const filtered = customers.filter((c) => (c.name + c.phone + c.address).toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => setModal({ mode: "add", data: { name: "", phone: "", address: "", note: "" } });
  const openEdit = (c) => setModal({ mode: "edit", data: { ...c } });

  const save = async (data) => {
    if (!data.name.trim()) {
      showToast("Vui lòng nhập tên khách hàng", "coral");
      return;
    }
    try {
      if (modal.mode === "add") {
        const created = await createCustomer(data);
        setCustomers((prev) => [...prev, created]);
        showToast("Đã thêm khách hàng mới");
      } else {
        const updated = await updateCustomer(data.id, data);
        setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        showToast("Đã cập nhật khách hàng");
      }
      setModal(null);
    } catch (e) {
      showToast(e.message || "Không lưu được khách hàng", "coral");
    }
  };

  const doDelete = async (id) => {
    try {
      await deleteCustomer(id);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      showToast("Đã xoá khách hàng", "coral");
    } catch (e) {
      showToast(e.message || "Không xoá được khách hàng", "coral");
    } finally {
      setConfirmDelete(null);
    }
  };

  const totalDebt = Object.values(debtMap).reduce((s, v) => s + v, 0);

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: C.muted }}>
        <Loader2 size={22} className="spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader module="customers" eyebrow="QUAN HỆ KHÁCH HÀNG" title="Khách hàng" action={<Button variant="accent" onClick={openAdd}><Plus size={16} /> Thêm khách hàng</Button>} />
      {totalDebt > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.coralSoft, borderLeft: `4px solid ${C.coral}`, borderRadius: 10, padding: "12px 16px", marginBottom: 16 }}>
          <AlertTriangle size={17} color={C.coral} />
          <div style={{ fontSize: 13.5 }}>
            Tổng công nợ khách hàng đang mở: <strong className="num" style={{ color: C.coral }}>{fmtVND(totalDebt)}</strong>
          </div>
        </div>
      )}
      <div style={{ position: "relative", maxWidth: 340, marginBottom: 16 }}>
        <Search size={16} style={{ position: "absolute", left: 11, top: 10, color: C.muted }} />
        <input placeholder="Tìm theo tên, SĐT, địa chỉ…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
      </div>
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <EmptyState icon={<Users size={32} />} title="Không có khách hàng" hint="Thêm khách hàng đầu tiên của bạn." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr style={{ background: C.paperAlt }}>
                  {["Tên khách hàng", "Số điện thoại", "Địa chỉ", "Tổng chi tiêu", "Công nợ", ""].map((h, i) => (
                    <th key={i} style={{ padding: "11px 14px", textAlign: i === 3 || i === 4 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const debt = debtMap[c.id] || 0;
                  return (
                    <tr key={c.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "12px 14px", fontWeight: 500 }}>{c.name}</td>
                      <td className="num" style={{ padding: "12px 14px", fontSize: 13 }}>{c.phone || "—"}</td>
                      <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{c.address || "—"}</td>
                      <td className="num" style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700, color: C.mint }}>{fmtVND(spendMap[c.id] || 0)}</td>
                      <td className="num" style={{ padding: "12px 14px", textAlign: "right" }}>
                        {debt > 0 ? (
                          <button onClick={() => setDebtCustomer(c)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontWeight: 700, color: C.coral, fontFamily: "IBM Plex Mono, monospace" }}>
                            {fmtVND(debt)}
                          </button>
                        ) : (
                          <span style={{ color: C.muted }}>—</span>
                        )}
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <IconBtn onClick={() => openEdit(c)} title="Sửa"><Pencil size={14} /></IconBtn>
                          <IconBtn onClick={() => setConfirmDelete(c)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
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
      {debtCustomer && (
        <DebtModal
          customer={debtCustomer}
          allOrders={orders}
          onClose={() => setDebtCustomer(null)}
          onPaid={async () => {
            setOrders(await listOrders());
          }}
          showToast={showToast}
        />
      )}
      {modal && (
        <Modal title={modal.mode === "add" ? "Thêm khách hàng" : "Sửa khách hàng"} onClose={() => setModal(null)} accent={C.coral}>
          <CustomerForm data={modal.data} onCancel={() => setModal(null)} onSave={save} />
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Xoá khách hàng?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>
            Xoá <strong>{confirmDelete.name}</strong>? Các đơn hàng liên quan sẽ vẫn được giữ lại.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDelete(confirmDelete.id)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
