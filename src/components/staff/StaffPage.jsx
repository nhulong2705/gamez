"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { C, panelStyle } from "@/lib/design-tokens";
import { listStaff, createStaffAccount, updateStaffProfile, deleteStaffAccount, getMyProfile } from "@/lib/data/staff";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import StaffForm from "./StaffForm";

export default function StaffPage() {
  const showToast = useToast();
  const [staff, setStaff] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    Promise.all([listStaff(), getMyProfile()])
      .then(([s, me]) => {
        setStaff(s);
        setCurrentUser(me);
      })
      .catch(() => showToast("Không tải được danh sách nhân viên", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => setModal({ mode: "add", data: { name: "", email: "", password: "", role: "staff" } });
  const openEdit = (s) => setModal({ mode: "edit", data: { ...s } });

  const save = async (data) => {
    if (!data.name.trim()) {
      showToast("Vui lòng nhập tên nhân viên", "coral");
      return;
    }
    try {
      if (modal.mode === "add") {
        if (!data.email.trim() || data.password.length < 6) {
          showToast("Cần email hợp lệ và mật khẩu tối thiểu 6 ký tự", "coral");
          return;
        }
        const created = await createStaffAccount(data);
        setStaff((prev) => [...prev, created]);
        showToast("Đã thêm tài khoản");
      } else {
        const updated = await updateStaffProfile(data.id, data);
        setStaff((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        showToast("Đã cập nhật tài khoản");
      }
      setModal(null);
    } catch (e) {
      showToast(e.message || "Không lưu được tài khoản", "coral");
    }
  };

  const doDelete = async (id) => {
    if (id === currentUser?.id) {
      showToast("Không thể xoá tài khoản đang đăng nhập", "coral");
      setConfirmDelete(null);
      return;
    }
    try {
      await deleteStaffAccount(id);
      setStaff((prev) => prev.filter((s) => s.id !== id));
      showToast("Đã xoá tài khoản", "coral");
    } catch (e) {
      showToast(e.message || "Không xoá được tài khoản", "coral");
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
      <PageHeader module="staff" eyebrow="QUẢN TRỊ" title="Nhân viên" action={<Button variant="accent" onClick={openAdd}><Plus size={16} /> Thêm tài khoản</Button>} />
      <div style={{ background: C.inkFaint, borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 12.5, color: C.inkSoft }}>
        Mỗi tài khoản đăng nhập bằng email + mật khẩu riêng (Supabase Auth). Quyền truy cập dữ liệu được kiểm soát ở máy chủ theo vai trò — xem CLAUDE.md để biết chi tiết.
      </div>
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr style={{ background: C.paperAlt }}>
                {["Tên", "Vai trò", ""].map((h, i) => (
                  <th key={i} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "12px 14px", fontWeight: 500 }}>
                    {s.name} {s.id === currentUser?.id && <span style={{ fontSize: 11, color: C.muted }}>(bạn)</span>}
                  </td>
                  <td style={{ padding: "12px 14px" }}><Badge tone={s.role === "admin" ? "muted" : "mint"}>{s.role === "admin" ? "Chủ shop" : "Nhân viên"}</Badge></td>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <IconBtn onClick={() => openEdit(s)} title="Sửa"><Pencil size={14} /></IconBtn>
                      <IconBtn onClick={() => setConfirmDelete(s)} title="Xoá" tone="coral"><Trash2 size={14} /></IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal && (
        <Modal title={modal.mode === "add" ? "Thêm tài khoản" : "Sửa tài khoản"} onClose={() => setModal(null)} accent={C.ink}>
          <StaffForm mode={modal.mode} data={modal.data} onCancel={() => setModal(null)} onSave={save} />
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Xoá tài khoản?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>
            Xoá tài khoản <strong>{confirmDelete.name}</strong>?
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
