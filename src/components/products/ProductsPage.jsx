"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Download, Upload, Package, Image as ImageIcon, Loader2 } from "lucide-react";
import { C, panelStyle, inputStyle } from "@/lib/design-tokens";
import { fmtVND } from "@/lib/format";
import { downloadProductTemplate } from "@/lib/import";
import { listProducts, createProduct, createProductsBulk, updateProduct, deleteProduct, uploadProductImage } from "@/lib/data/products";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import IconBtn from "@/components/ui/IconBtn";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import ProductForm from "./ProductForm";
import ImportModal from "./ImportModal";

export default function ProductsPage() {
  const showToast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listProducts()
      .then(setProducts)
      .catch(() => showToast("Không tải được danh sách sản phẩm", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = products.filter((p) => (p.name + p.sku + p.category).toLowerCase().includes(search.toLowerCase()));
  const openAdd = () => setModal({ mode: "add", data: { name: "", sku: "", category: "", price: "", cost: "", quantity: "", unit: "cái", image: "" } });
  const openEdit = (p) => setModal({ mode: "edit", data: { ...p } });

  const save = async ({ imageFile, ...data }) => {
    const clean = { ...data, price: Number(data.price) || 0, cost: Number(data.cost) || 0, quantity: Number(data.quantity) || 0 };
    if (!clean.name.trim()) {
      showToast("Vui lòng nhập tên sản phẩm", "coral");
      return;
    }
    setSaving(true);
    try {
      if (imageFile) clean.image = await uploadProductImage(imageFile, clean.sku || clean.name);
      if (modal.mode === "add") {
        const created = await createProduct(clean);
        setProducts((prev) => [...prev, created]);
        showToast("Đã thêm sản phẩm mới");
      } else {
        const updated = await updateProduct(clean.id, clean);
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showToast("Đã cập nhật sản phẩm");
      }
      setModal(null);
    } catch (e) {
      showToast(e.message || "Không lưu được sản phẩm", "coral");
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async (id) => {
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Đã xoá sản phẩm", "coral");
    } catch (e) {
      showToast(e.message || "Không xoá được sản phẩm", "coral");
    } finally {
      setConfirmDelete(null);
    }
  };

  const doImport = async (rows) => {
    const toUpdate = [];
    const toAdd = [];
    rows.filter((r) => r.valid).forEach((r) => {
      const existing = r.sku ? products.find((p) => p.sku && p.sku.toLowerCase() === r.sku.toLowerCase()) : null;
      if (existing) {
        toUpdate.push({
          ...existing,
          name: r.name || existing.name,
          category: r.category || existing.category,
          price: r.price || existing.price,
          cost: r.cost || existing.cost,
          quantity: r.quantity || existing.quantity,
          unit: r.unit || existing.unit,
        });
      } else {
        toAdd.push({ name: r.name, sku: r.sku, category: r.category, price: r.price, cost: r.cost, quantity: r.quantity, unit: r.unit });
      }
    });

    try {
      const updated = await Promise.all(toUpdate.map((p) => updateProduct(p.id, p)));
      const created = toAdd.length ? await createProductsBulk(toAdd) : [];
      setProducts((prev) => {
        const byId = Object.fromEntries(updated.map((p) => [p.id, p]));
        return prev.map((p) => byId[p.id] || p).concat(created);
      });
      showToast(`Đã thêm ${created.length} sản phẩm mới, cập nhật ${updated.length} sản phẩm`);
      setShowImport(false);
    } catch (e) {
      showToast(e.message || "Nhập hàng loạt thất bại", "coral");
    }
  };

  return (
    <div>
      <PageHeader
        module="products"
        eyebrow="KHO HÀNG"
        title="Sản phẩm"
        action={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button variant="ghost" onClick={downloadProductTemplate}><Download size={15} /> Tải file mẫu</Button>
            <Button variant="ghost" onClick={() => setShowImport(true)}><Upload size={15} /> Nhập hàng loạt</Button>
            <Button variant="accent" onClick={openAdd}><Plus size={16} /> Thêm sản phẩm</Button>
          </div>
        }
      />
      <div style={{ position: "relative", maxWidth: 340, marginBottom: 16 }}>
        <Search size={16} style={{ position: "absolute", left: 11, top: 10, color: C.muted }} />
        <input placeholder="Tìm theo tên, mã SKU, danh mục…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, paddingLeft: 34 }} />
      </div>
      <div style={{ ...panelStyle, padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: C.muted }}><Loader2 size={22} className="spin" /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Package size={32} />} title="Không có sản phẩm" hint={search ? "Thử tìm với từ khoá khác." : "Thêm sản phẩm đầu tiên của bạn."} />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr style={{ background: C.paperAlt }}>
                  {["", "Sản phẩm", "SKU", "Danh mục", "Giá bán", "Tồn kho", ""].map((h, i) => (
                    <th key={i} style={{ padding: "11px 14px", textAlign: i >= 4 && i < 6 ? "right" : "left", fontSize: 11.5, fontWeight: 800, color: C.muted, letterSpacing: 0.4, borderBottom: `1px solid ${C.border}` }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td style={{ padding: "10px 0 10px 14px" }}>
                      <div style={{ width: 38, height: 38, borderRadius: 8, background: C.paperAlt, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {p.image ? <img src={p.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <ImageIcon size={16} color={C.borderStrong} />}
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 500 }}>{p.name}</td>
                    <td className="num" style={{ padding: "12px 14px", color: C.muted, fontSize: 13 }}>{p.sku}</td>
                    <td style={{ padding: "12px 14px" }}><Badge tone="mint">{p.category || "—"}</Badge></td>
                    <td className="num" style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700 }}>{fmtVND(p.price)}</td>
                    <td className="num" style={{ padding: "12px 14px", textAlign: "right" }}>
                      <span style={{ color: p.quantity <= 5 ? C.coral : C.text, fontWeight: p.quantity <= 5 ? 800 : 400 }}>{p.quantity}</span>
                      <span style={{ color: C.muted, fontSize: 12 }}> {p.unit}</span>
                    </td>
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
        <Modal title={modal.mode === "add" ? "Thêm sản phẩm" : "Sửa sản phẩm"} onClose={() => !saving && setModal(null)} accent={C.mint}>
          <ProductForm data={modal.data} onCancel={() => setModal(null)} onSave={save} />
        </Modal>
      )}
      {confirmDelete && (
        <Modal title="Xoá sản phẩm?" onClose={() => setConfirmDelete(null)} width={380} accent={C.coral}>
          <p style={{ fontSize: 14, marginTop: 0 }}>
            Bạn có chắc muốn xoá <strong>{confirmDelete.name}</strong>? Hành động này không thể hoàn tác.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Huỷ</Button>
            <Button variant="danger" onClick={() => doDelete(confirmDelete.id)}><Trash2 size={14} /> Xoá</Button>
          </div>
        </Modal>
      )}
      {showImport && (
        <Modal title="Nhập sản phẩm hàng loạt" onClose={() => setShowImport(false)} width={680} accent={C.mint}>
          <ImportModal onCancel={() => setShowImport(false)} onConfirm={doImport} />
        </Modal>
      )}
    </div>
  );
}
