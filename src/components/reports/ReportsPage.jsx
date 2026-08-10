"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, BarChart3, ShoppingCart, ShoppingBag, ClipboardCheck, Loader2 } from "lucide-react";
import { C, panelStyle, panelTitleStyle } from "@/lib/design-tokens";
import { fmtVND, isSameDay, daysAgo } from "@/lib/format";
import { listOrders } from "@/lib/data/orders";
import { listProducts } from "@/lib/data/products";
import { getBizInfo } from "@/lib/data/bizInfo";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/layout/StatCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import LedgerS1aModal from "./LedgerS1aModal";

const PIE_COLORS = [C.mint, C.gold, C.coral, C.plum, C.inkSoft, "#8CA88F"];

export default function ReportsPage() {
  const showToast = useToast();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [bizInfo, setBizInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLedger, setShowLedger] = useState(false);

  useEffect(() => {
    Promise.all([listOrders(), listProducts(), getBizInfo()])
      .then(([o, p, biz]) => {
        setOrders(o);
        setProducts(p);
        setBizInfo(biz);
      })
      .catch(() => showToast("Không tải được báo cáo", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validOrders = orders.filter((o) => o.status !== "Đã hủy");

  const last30 = useMemo(() => {
    const arr = [];
    for (let i = 29; i >= 0; i -= 3) {
      const d = daysAgo(i);
      const rev = validOrders.filter((o) => isSameDay(o.date, d)).reduce((s, o) => s + o.total, 0);
      arr.push({ day: d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }), rev });
    }
    return arr;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const byCategory = useMemo(() => {
    const catMap = Object.fromEntries(products.map((p) => [p.id, p.category || "Khác"]));
    const map = {};
    validOrders.forEach((o) => o.items.forEach((it) => { const cat = catMap[it.productId] || "Khác"; map[cat] = (map[cat] || 0) + it.price * it.qty; }));
    return Object.entries(map).map(([name, value]) => ({ name, value }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, products]);

  const topProducts = useMemo(() => {
    const map = {};
    validOrders.forEach((o) =>
      o.items.forEach((it) => {
        if (!map[it.name]) map[it.name] = { qty: 0, revenue: 0 };
        map[it.name].qty += it.qty;
        map[it.name].revenue += it.price * it.qty;
      })
    );
    return Object.entries(map).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const totalOrders = validOrders.length;
  const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;
  const estProfit = useMemo(() => {
    const costMap = Object.fromEntries(products.map((p) => [p.id, p.cost]));
    return validOrders.reduce((s, o) => s + o.items.reduce((s2, it) => s2 + (it.price - (costMap[it.productId] || 0)) * it.qty, 0), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, products]);

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: C.muted }}>
        <Loader2 size={22} className="spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader module="reports" eyebrow="PHÂN TÍCH" title="Báo cáo doanh thu" action={<Button variant="ghost" onClick={() => setShowLedger(true)}><ClipboardCheck size={15} /> Sổ doanh thu (Mẫu S1a-HKD)</Button>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 22 }}>
        <StatCard label="Tổng doanh thu" value={fmtVND(totalRevenue)} icon={<TrendingUp size={15} />} mod="products" />
        <StatCard label="Lợi nhuận ước tính" value={fmtVND(estProfit)} icon={<BarChart3 size={15} />} mod="reports" />
        <StatCard label="Tổng số đơn" value={totalOrders} icon={<ShoppingCart size={15} />} mod="orders" />
        <StatCard label="Giá trị đơn TB" value={fmtVND(avgOrder)} icon={<ShoppingBag size={15} />} mod="customers" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Doanh thu 30 ngày qua</div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last30} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={C.border} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: C.muted, fontFamily: "Inter" }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: C.muted, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000000 ? (v / 1000000).toFixed(1) + "tr" : v)} />
                <Tooltip formatter={(v) => fmtVND(v)} contentStyle={{ fontFamily: "Inter", fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                <Bar dataKey="rev" fill={C.plum} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Doanh thu theo danh mục</div>
          {byCategory.length === 0 ? (
            <div style={{ color: C.muted, fontSize: 13.5, padding: "20px 0" }}>Chưa có dữ liệu.</div>
          ) : (
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2}>
                    {byCategory.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => fmtVND(v)} contentStyle={{ fontFamily: "Inter", fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 4 }}>
                {byCategory.map((c, i) => (
                  <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {c.name}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div style={panelStyle}>
        <div style={panelTitleStyle}>Top sản phẩm theo doanh thu</div>
        {topProducts.length === 0 ? (
          <EmptyState icon={<BarChart3 size={32} />} title="Chưa có dữ liệu" hint="Doanh số sẽ hiển thị khi có đơn hàng." />
        ) : (
          <table>
            <thead>
              <tr>
                {["Sản phẩm", "Số lượng bán", "Doanh thu"].map((h, i) => (
                  <th key={i} style={{ padding: "9px 4px", textAlign: i === 0 ? "left" : "right", fontSize: 11.5, fontWeight: 800, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p, i) => (
                <tr key={p.name} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ padding: "10px 4px", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 20, height: 20, borderRadius: 5, background: C.plumSoft, color: C.plum, fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                    {p.name}
                  </td>
                  <td className="num" style={{ padding: "10px 4px", textAlign: "right" }}>{p.qty}</td>
                  <td className="num" style={{ padding: "10px 4px", textAlign: "right", fontWeight: 700 }}>{fmtVND(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showLedger && bizInfo && (
        <LedgerS1aModal orders={orders} bizInfo={bizInfo} onBizInfoSaved={setBizInfo} onClose={() => setShowLedger(false)} />
      )}
    </div>
  );
}
