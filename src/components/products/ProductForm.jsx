"use client";

import { useRef, useState } from "react";
import { Loader2, ImagePlus, Save } from "lucide-react";
import { C, inputStyle } from "@/lib/design-tokens";
import { resizeImageFile } from "@/lib/image";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";

// `onSave` receives the form fields plus `imageFile` (a Blob, only present
// when the user picked a new photo) — the caller (ProductsPage) is
// responsible for uploading it to Supabase Storage and swapping it for a
// URL before persisting, since this form has no Supabase access itself.
export default function ProductForm({ data, onCancel, onSave }) {
  const [f, setF] = useState(data);
  const [previewUrl, setPreviewUrl] = useState(data.image || "");
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const handleImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const blob = await resizeImageFile(file);
      setImageFile(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch {
      // bỏ qua lỗi đọc ảnh
    }
    setUploading(false);
  };

  const removeImage = () => {
    setImageFile(null);
    setPreviewUrl("");
    setF({ ...f, image: null });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ ...f, imageFile });
      }}
    >
      <Field label="Ảnh sản phẩm">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            onClick={() => fileRef.current?.click()}
            style={{ width: 72, height: 72, borderRadius: 10, background: C.paperAlt, border: `1.5px dashed ${C.borderStrong}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden", flexShrink: 0 }}
          >
            {uploading ? (
              <Loader2 size={20} className="spin" color={C.muted} />
            ) : previewUrl ? (
              <img src={previewUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <ImagePlus size={22} color={C.muted} />
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleImage(e.target.files?.[0])} />
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <Button variant="ghost" onClick={() => fileRef.current?.click()} style={{ padding: "6px 12px", fontSize: 12.5 }}>
              <ImagePlus size={13} /> {previewUrl ? "Đổi ảnh" : "Tải ảnh lên"}
            </Button>
            {previewUrl && (
              <button type="button" onClick={removeImage} style={{ background: "none", border: "none", color: C.coral, fontSize: 12, cursor: "pointer", padding: 0, textAlign: "left" }}>
                Xoá ảnh
              </button>
            )}
          </div>
        </div>
      </Field>
      <Field label="Tên sản phẩm">
        <input style={inputStyle} value={f.name} onChange={set("name")} autoFocus />
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Mã SKU">
          <input style={inputStyle} value={f.sku} onChange={set("sku")} />
        </Field>
        <Field label="Danh mục">
          <input style={inputStyle} value={f.category} onChange={set("category")} />
        </Field>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Giá vốn (₫)">
          <input type="number" style={inputStyle} value={f.cost} onChange={set("cost")} />
        </Field>
        <Field label="Giá bán (₫)">
          <input type="number" style={inputStyle} value={f.price} onChange={set("price")} />
        </Field>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Số lượng tồn">
          <input type="number" style={inputStyle} value={f.quantity} onChange={set("quantity")} />
        </Field>
        <Field label="Đơn vị tính">
          <input style={inputStyle} value={f.unit} onChange={set("unit")} placeholder="cây, quyển, hộp…" />
        </Field>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="accent" type="submit"><Save size={14} /> Lưu</Button>
      </div>
    </form>
  );
}
