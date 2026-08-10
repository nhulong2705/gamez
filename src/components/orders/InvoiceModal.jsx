"use client";

import { Printer } from "lucide-react";
import { C } from "@/lib/design-tokens";
import { fmtVND, fmtDate, numberToVietnameseWords } from "@/lib/format";
import Button from "@/components/ui/Button";

export default function InvoiceModal({ order, customer, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(20,33,61,0.5)", zIndex: 150, display: "flex", alignItems: "flex-start", justifyContent: "center", overflowY: "auto", padding: "24px 16px" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: 720, maxWidth: "100%", borderRadius: 12, boxShadow: "0 24px 64px rgba(20,33,61,0.28)" }}>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: "#fff", borderRadius: "12px 12px 0 0" }}>
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 16, color: C.ink }}>Hoá đơn bán hàng</div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="ghost" onClick={onClose}>Đóng</Button>
            <Button variant="accent" onClick={() => window.print()}><Printer size={14} /> In hoá đơn</Button>
          </div>
        </div>

        <div className="print-area" style={{ padding: "30px 34px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <img src="/logo.jpg" alt="VPP Minh Kim" style={{ width: 50, height: 50, borderRadius: "50%", flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 16.5, color: C.ink }}>VPP MINH KIM</div>
                <div style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.6 }}>
                  243 Hồng Thái, Lâm Đồng
                  <br />
                  ĐT: 0917 365 625
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 18, color: C.ink, letterSpacing: 0.3 }}>HOÁ ĐƠN BÁN HÀNG</div>
              <div className="num" style={{ fontSize: 13, color: C.gold, fontWeight: 700, marginTop: 4 }}>{order.code}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Ngày {fmtDate(order.date)}</div>
            </div>
          </div>

          <div style={{ borderTop: `1px dashed ${C.borderStrong}`, marginBottom: 18 }} />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20, fontSize: 13 }}>
            <div>
              <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, marginBottom: 3, letterSpacing: 0.4 }}>KHÁCH HÀNG</div>
              <div style={{ fontWeight: 600 }}>{customer?.name || "Khách lẻ"}</div>
              {customer?.phone && <div style={{ color: C.muted, fontSize: 12.5 }}>{customer.phone}</div>}
              {(order.address || customer?.address) && <div style={{ color: C.muted, fontSize: 12.5 }}>{order.address || customer.address}</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, marginBottom: 3, letterSpacing: 0.4 }}>KÊNH BÁN</div>
              <div style={{ fontSize: 13 }}>{order.channel === "Website online" ? "Website online" : "Tại quầy"}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr style={{ borderBottom: `2px solid ${C.ink}` }}>
                <th style={{ textAlign: "left", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>STT</th>
                <th style={{ textAlign: "left", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>Sản phẩm</th>
                <th className="num" style={{ textAlign: "right", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>SL</th>
                <th className="num" style={{ textAlign: "right", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>Đơn giá</th>
                <th className="num" style={{ textAlign: "right", padding: "6px 4px", fontSize: 11.5, color: C.muted }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((it, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "7px 4px", fontSize: 13 }}>{i + 1}</td>
                  <td style={{ padding: "7px 4px", fontSize: 13 }}>{it.name}</td>
                  <td className="num" style={{ padding: "7px 4px", fontSize: 13, textAlign: "right" }}>{it.qty}</td>
                  <td className="num" style={{ padding: "7px 4px", fontSize: 13, textAlign: "right" }}>{fmtVND(it.price)}</td>
                  <td className="num" style={{ padding: "7px 4px", fontSize: 13, textAlign: "right", fontWeight: 700 }}>{fmtVND(it.price * it.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 6 }}>
            <div style={{ width: 240, display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700, padding: "10px 0", borderTop: `2px solid ${C.ink}` }}>
              <span>Tổng cộng</span><span className="num" style={{ color: C.mint }}>{fmtVND(order.total)}</span>
            </div>
          </div>
          <div style={{ fontSize: 12.5, fontStyle: "italic", color: C.muted, marginBottom: 30, textAlign: "right" }}>
            Bằng chữ: {numberToVietnameseWords(order.total)}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, fontSize: 12.5, textAlign: "center" }}>
            <div>
              <div style={{ fontWeight: 700, color: C.ink, marginBottom: 54 }}>Người mua hàng</div>
              <div style={{ color: C.muted }}>(Ký, ghi rõ họ tên)</div>
            </div>
            <div>
              <div style={{ fontWeight: 700, color: C.ink, marginBottom: 54 }}>Người bán hàng</div>
              <div style={{ color: C.muted }}>(Ký, ghi rõ họ tên)</div>
            </div>
          </div>

          <div style={{ textAlign: "center", fontSize: 12, color: C.muted, marginTop: 26, borderTop: `1px dashed ${C.borderStrong}`, paddingTop: 14 }}>
            Cảm ơn quý khách đã mua hàng tại VPP Minh Kim — Đồng hành cùng tri thức!
          </div>
        </div>
      </div>
    </div>
  );
}
