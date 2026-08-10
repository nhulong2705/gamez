"use client";

import { useRef, useState } from "react";
import { Loader2, FileSpreadsheet, CheckCircle2, XCircle, ArrowLeft, Upload } from "lucide-react";
import { C } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import { parseProductFile } from "@/lib/import";
import Button from "@/components/ui/Button";

export default function ImportModal({ onCancel, onConfirm }) {
  const [rows, setRows] = useState(null); // null = chưa chọn file
  const [fileName, setFileName] = useState("");
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setParsing(true);
    setError("");
    try {
      const parsed = await parseProductFile(file);
      if (parsed.length === 0) {
        setError("File không có dữ liệu sản phẩm nào.");
        setParsing(false);
        return;
      }
      setRows(parsed);
      setFileName(file.name);
    } catch {
      setError("Không đọc được file. Hãy dùng file .xlsx hoặc .csv đúng định dạng file mẫu.");
    }
    setParsing(false);
  };

  const validRows = rows ? rows.filter((r) => r.valid) : [];
  const invalidCount = rows ? rows.length - validRows.length : 0;

  if (!rows) {
    return (
      <div>
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
          style={{ border: `2px dashed ${C.borderStrong}`, borderRadius: 12, padding: "40px 20px", textAlign: "center", cursor: "pointer", background: C.paperAlt }}
        >
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files?.[0])} />
          {parsing ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, color: C.inkSoft }}>
              <Loader2 size={26} className="spin" />
              <span style={{ fontSize: 14 }}>Đang đọc file…</span>
            </div>
          ) : (
            <>
              <FileSpreadsheet size={32} color={C.mint} style={{ marginBottom: 10 }} />
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15.5, color: C.ink, marginBottom: 4 }}>Chọn hoặc kéo thả file vào đây</div>
              <div style={{ fontSize: 13, color: C.muted }}>Hỗ trợ file .xlsx hoặc .csv</div>
            </>
          )}
        </div>
        {error && <div style={{ marginTop: 12, color: C.coral, fontSize: 13.5, background: C.coralSoft, padding: "9px 12px", borderRadius: 8 }}>{error}</div>}
        <div style={{ marginTop: 16, padding: "12px 14px", background: C.mintSoft, borderRadius: 10, fontSize: 13, color: C.inkSoft, lineHeight: 1.6 }}>
          File cần có các cột: <strong>Tên sản phẩm</strong> (bắt buộc), Mã SKU, Danh mục, Giá vốn, Giá bán, Số lượng tồn, Đơn vị tính. Nếu Mã SKU trùng với sản phẩm đã có, sản phẩm đó sẽ được <strong>cập nhật</strong> thay vì tạo mới. Chưa có file? Bấm{" "}
          <strong>&quot;Tải file mẫu&quot;</strong> ở trang Sản phẩm để lấy khung sẵn.
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
          <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <button
          onClick={() => {
            setRows(null);
            setFileName("");
          }}
          style={{ background: "none", border: "none", cursor: "pointer", color: C.inkSoft, display: "flex", alignItems: "center" }}
        >
          <ArrowLeft size={17} />
        </button>
        <div style={{ fontSize: 13.5, color: C.muted }}>
          Đã đọc file <strong style={{ color: C.ink }}>{fileName}</strong>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <div style={{ flex: 1, background: C.mintSoft, borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <CheckCircle2 size={17} color={C.mint} />
          <span style={{ fontSize: 13.5, color: C.ink }}>
            <strong className="num">{validRows.length}</strong> dòng hợp lệ
          </span>
        </div>
        {invalidCount > 0 && (
          <div style={{ flex: 1, background: C.coralSoft, borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <XCircle size={17} color={C.coral} />
            <span style={{ fontSize: 13.5, color: C.ink }}>
              <strong className="num">{invalidCount}</strong> dòng thiếu tên, sẽ bị bỏ qua
            </span>
          </div>
        )}
      </div>

      <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", maxHeight: 320, overflowY: "auto" }}>
        <table>
          <thead style={{ position: "sticky", top: 0 }}>
            <tr style={{ background: C.paperAlt }}>
              {["", "Tên sản phẩm", "SKU", "Danh mục", "Giá vốn", "Giá bán", "Tồn", "ĐVT"].map((h, i) => (
                <th key={i} style={{ padding: "8px 10px", textAlign: "left", fontSize: 11, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${C.border}`, opacity: r.valid ? 1 : 0.5 }}>
                <td style={{ padding: "7px 10px" }}>{r.valid ? <CheckCircle2 size={14} color={C.mint} /> : <XCircle size={14} color={C.coral} />}</td>
                <td style={{ padding: "7px 10px", fontSize: 13 }}>{r.name || "—"}</td>
                <td className="num" style={{ padding: "7px 10px", fontSize: 12.5, color: C.muted }}>{r.sku || "—"}</td>
                <td style={{ padding: "7px 10px", fontSize: 12.5 }}>{r.category || "—"}</td>
                <td className="num" style={{ padding: "7px 10px", fontSize: 12.5 }}>{fmtVND(r.cost)}</td>
                <td className="num" style={{ padding: "7px 10px", fontSize: 12.5 }}>{fmtVND(r.price)}</td>
                <td className="num" style={{ padding: "7px 10px", fontSize: 12.5 }}>{r.quantity}</td>
                <td style={{ padding: "7px 10px", fontSize: 12.5 }}>{r.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" disabled={validRows.length === 0} onClick={() => onConfirm(rows)}>
          <Upload size={14} /> Nhập {validRows.length} sản phẩm
        </Button>
      </div>
    </div>
  );
}
