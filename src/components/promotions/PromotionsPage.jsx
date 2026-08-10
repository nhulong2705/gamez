"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Tag, Loader2 } from "lucide-react";
import { C, panelStyle } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import { listPromotions, createPromotion, updatePromotion, deletePromotion } from "@/lib/data/promotions";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import PromotionForm from "./PromotionForm";

export default function PromotionsPage() {
  const showToast = useToast();
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    listPromotions()
      .then(setPromotions)
      .catch(() => showToast("Không tải được danh sách khuyến mãi", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => setModal({ mode: "add", data: { code: "", type: "percent", value: "", active: true, note: "" } });
  const openEdit = (p) => setModal({ mode: "edit", data: { ...p } });

  const save = async (data) => {
    const code = data.code.trim().toUpperCase();
    if (!code) {
      showToast("Vui lòng nhập mã giảm giá", "coral");
      return;
    }
    const clean = { ...data, code, value: Number(data.value) || 0 };
    try {
      if (modal.mode === "add") {
        if (promotions.some((p) => p.code === code)) {
          showToast("Mã này đã tồn tại", "coral");
          return;
        }
        const created = await createPromotion(clean);
        setPromotions((prev) => [...prev, created]);
        showToast("Đã thêm mã khuyến mãi");
      } else {
        const updated = await updatePromotion(clean.id, clean);
        setPromotions((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showToast("Đã cập nhật mã khuyến mãi");
      }
      setModal(null);
    } catch (e) {
      showToast(e.message || "Không lưu được mã khuyến mãi", "coral");
    }
  };

  const toggleActive = async (p) => {
    const updated = await updatePromotion(p.id, { ...p, active: !p.active });
    setPromotions((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
  };

  const doDelete = async (id) => {
    try {
      await deletePromotion(id);
      setPromotions((prev) => prev.filter((p) => p.id !== id));
      showToast("Đã xoá mã khuyến mãi", "coral");
    } catch (e) {
      showToast(e.message || "Không xoá được mã khuyến mãi", "coral");
    } finally {
      setConfirmDelete(null);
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
      <PageHeader module="promotions" eyebrow="ƯU ĐÃI" title="Khuyến mãi" action={<Button variant="accent" onClick={openAdd}><Plus size={16} /> Tạo mã giảm giá</Button>} />
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        {promotions.length === 0 ? (
          <EmptyState icon={<Tag size={32} />} title="Chưa có mã khuyến mãi" hint="Tạo mã để áp dụng giảm giá khi lên đơn." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr style={{ background: C.paperAlt }}>
                  {["Mã", "Loại", "Giá trị", "Trạng thái", "Ghi chú", ""].map((h, i) => (
                    <th key={i} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {promotions.map((p) => (
                  <tr key={p.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td className="num" style={{ padding: "12px 14px", fontWeight: 700, color: C.olive }}>{p.code}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13 }}>{p.type === "percent" ? "Giảm %" : "Giảm số tiền"}</td>
                    <td className="num" style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600 }}>{p.type === "percent" ? `${p.value}%` : fmtVND(p.value)}</td>
                    <td style={{ padding: "12px 14px" }}>
                      <button onClick={() => toggleActive(p)} style={{ border: "none", cursor: "pointer", padding: 0, background: "none" }}>
                        <Badge tone={p.active ? "mint" : "muted"}>{p.active ? "Đang bật" : "Đã tắt"}</Badge>
                      </button>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12.5, color: C.muted }}>{p.note || "—"}</td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <IconBtn onClick={() => openEdit(p)} title="Sửa"><Pencil size={14} /></IconBtn>
                        <IconBtn onClick={() => setConfirmDelete(p)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {modal && (
        <Modal title={modal.mode === "add" ? "Tạo mã giảm giá" : "Sửa mã giảm giá"} onClose={() => setModal(null)} accent={C.olive}>
          <PromotionForm data={modal.data} onCancel={() => setModal(null)} onSave={save} />
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Xoá mã giảm giá?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>
            Xoá mã <strong>{confirmDelete.code}</strong>?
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
