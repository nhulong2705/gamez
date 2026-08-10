"use client";

import { useMemo, useState } from "react";
import { Printer, Pencil } from "lucide-react";
import { C, inputStyle } from "@/lib/design-tokens";
import { fmtVND, fmtDate } from "@/lib/format";
import { updateBizInfo } from "@/lib/data/bizInfo";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";

// SỔ DOANH THU BÁN HÀNG HÓA, DỊCH VỤ — Mẫu số S1a-HKD
// Ban hành kèm theo Thông tư số 152/2025/TT-BTC ngày 31/12/2025 của Bộ
// trưởng Bộ Tài chính (áp dụng cho hộ, cá nhân kinh doanh không thuộc
// diện chịu thuế GTGT, không phải nộp thuế TNCN). See CLAUDE.md's
// compliance note — this is a convenience export, not approved tax
// software; have an accountant review before filing.
export default function LedgerS1aModal({ orders, bizInfo, onBizInfoSaved, onClose }) {
  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1).padStart(2, "0"));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [editingInfo, setEditingInfo] = useState(false);
  const [info, setInfo] = useState(bizInfo);
  const [saving, setSaving] = useState(false);

  const rows = useMemo(() => {
    return orders
      .filter((o) => o.status !== "Đã hủy")
      .filter((o) => {
        const d = new Date(o.date);
        return String(d.getMonth() + 1).padStart(2, "0") === month && String(d.getFullYear()) === year;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((o) => ({ date: o.date, desc: `Bán hàng hóa, dịch vụ — Đơn ${o.code}`, amount: o.total }));
  }, [orders, month, year]);

  const total = rows.reduce((s, r) => s + r.amount, 0);

  const saveInfo = async () => {
    setSaving(true);
    try {
      const saved = await updateBizInfo(info);
      onBizInfoSaved(saved);
      setEditingInfo(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(20,33,61,0.5)", zIndex: 150, display: "flex", alignItems: "flex-start", justifyContent: "center", overflowY: "auto", padding: "24px 16px" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: 760, maxWidth: "100%", borderRadius: 12, boxShadow: "0 24px 64px rgba(20,33,61,0.28)" }}>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: "#fff", borderRadius: "12px 12px 0 0", flexWrap: "wrap", gap: 10 }}>
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15.5, color: C.ink }}>Sổ doanh thu bán hàng hóa, dịch vụ — S1a-HKD</div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="month"
              value={`${year}-${month}`}
              onChange={(e) => {
                const [y, m] = e.target.value.split("-");
                setYear(y);
                setMonth(m);
              }}
              style={{ ...inputStyle, width: 150, padding: "7px 10px" }}
            />
            <Button variant="ghost" onClick={onClose}>Đóng</Button>
            <Button variant="accent" onClick={() => window.print()}><Printer size={14} /> In sổ</Button>
          </div>
        </div>

        <div className="no-print" style={{ padding: "14px 20px 0" }}>
          {editingInfo ? (
            <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, marginBottom: 4 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Field label="Tên hộ, cá nhân kinh doanh"><input style={inputStyle} value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} /></Field>
                <Field label="Mã số thuế"><input style={inputStyle} value={info.taxCode} onChange={(e) => setInfo({ ...info, taxCode: e.target.value })} /></Field>
                <Field label="Địa chỉ / địa điểm kinh doanh"><input style={inputStyle} value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} /></Field>
                <Field label="Người đại diện (để ký sổ)"><input style={inputStyle} value={info.representative} onChange={(e) => setInfo({ ...info, representative: e.target.value })} /></Field>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setInfo(bizInfo);
                    setEditingInfo(false);
                  }}
                >
                  Huỷ
                </Button>
                <Button variant="accent" disabled={saving} onClick={saveInfo}>Lưu thông tin</Button>
              </div>
            </div>
          ) : (
            <button onClick={() => setEditingInfo(true)} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: C.inkSoft, fontSize: 12.5, display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
              <Pencil size={12} /> Sửa thông tin hộ kinh doanh (tên, MST, địa chỉ, người đại diện)
            </button>
          )}
        </div>

        <div className="print-area" style={{ padding: "20px 28px 30px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, fontSize: 12.5, flexWrap: "wrap", gap: 10 }}>
            <div style={{ lineHeight: 1.7 }}>
              <div style={{ fontWeight: 700 }}>HỘ, CÁ NHÂN KINH DOANH: {info.name || "………………………"}</div>
              <div>Địa chỉ: {info.address || "………………………"}</div>
              <div>Mã số thuế: {info.taxCode || "………………………"}</div>
            </div>
            <div style={{ textAlign: "right", lineHeight: 1.6 }}>
              <div style={{ fontWeight: 700 }}>Mẫu số S1a-HKD</div>
              <div style={{ fontSize: 11, color: C.muted, maxWidth: 220 }}>(Kèm theo Thông tư số 152/2025/TT-BTC ngày 31 tháng 12 năm 2025 của Bộ trưởng Bộ Tài chính)</div>
            </div>
          </div>

          <div style={{ textAlign: "center", marginBottom: 4 }}>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: 0.3, color: C.ink }}>SỔ DOANH THU BÁN HÀNG HÓA, DỊCH VỤ</div>
          </div>
          <div style={{ textAlign: "center", fontSize: 12.5, marginBottom: 18 }}>
            Địa điểm kinh doanh: {info.address || "………………………"}
            <br />
            Kỳ kê khai: Tháng {Number(month)}/{year}
          </div>

          <table>
            <thead>
              <tr style={{ borderBottom: `1.5px solid ${C.ink}` }}>
                <th style={{ padding: "6px 6px", fontSize: 12, fontWeight: 700, textAlign: "left", width: 110 }}>Ngày tháng</th>
                <th style={{ padding: "6px 6px", fontSize: 12, fontWeight: 700, textAlign: "left" }}>Diễn giải</th>
                <th className="num" style={{ padding: "6px 6px", fontSize: 12, fontWeight: 700, textAlign: "right", width: 140 }}>Số tiền</th>
              </tr>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ padding: "3px 6px", fontSize: 11, color: C.muted, textAlign: "center" }}>A</td>
                <td style={{ padding: "3px 6px", fontSize: 11, color: C.muted, textAlign: "center" }}>B</td>
                <td style={{ padding: "3px 6px", fontSize: 11, color: C.muted, textAlign: "center" }}>1</td>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ padding: "18px 6px", textAlign: "center", color: C.muted, fontSize: 13 }}>Không có doanh thu phát sinh trong kỳ này.</td>
                </tr>
              ) : (
                rows.map((r, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td style={{ padding: "7px 6px", fontSize: 12.5 }}>{fmtDate(r.date)}</td>
                    <td style={{ padding: "7px 6px", fontSize: 12.5 }}>{r.desc}</td>
                    <td className="num" style={{ padding: "7px 6px", fontSize: 12.5, textAlign: "right" }}>{fmtVND(r.amount)}</td>
                  </tr>
                ))
              )}
              <tr style={{ borderTop: `1.5px solid ${C.ink}` }}>
                <td></td>
                <td style={{ padding: "8px 6px", fontWeight: 700, fontSize: 13 }}>Tổng cộng</td>
                <td className="num" style={{ padding: "8px 6px", fontWeight: 700, fontSize: 13, textAlign: "right" }}>{fmtVND(total)}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 40 }}>
            <div style={{ textAlign: "center", fontSize: 12.5, width: 240 }}>
              <div style={{ marginBottom: 4 }}>Ngày ... tháng ... năm ...</div>
              <div style={{ fontWeight: 700, marginBottom: 56 }}>
                NGƯỜI ĐẠI DIỆN HỘ KINH DOANH/
                <br />
                CÁ NHÂN KINH DOANH
              </div>
              <div style={{ color: C.muted, fontSize: 11.5 }}>(Ký, ghi rõ họ tên, đóng dấu nếu có)</div>
              {info.representative && <div style={{ marginTop: 4, fontWeight: 600 }}>{info.representative}</div>}
            </div>
          </div>

          <div className="no-print" style={{ marginTop: 26, fontSize: 11.5, color: C.muted, borderTop: `1px dashed ${C.borderStrong}`, paddingTop: 12 }}>
            Sổ được lập tự động từ dữ liệu đơn hàng trong phần mềm, theo đúng bố cục Mẫu số S1a-HKD (Thông tư 152/2025/TT-BTC). Vui lòng đối chiếu với kế toán/cơ quan thuế trước khi sử dụng chính thức.
          </div>
        </div>
      </div>
    </div>
  );
}
