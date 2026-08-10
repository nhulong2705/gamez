"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, BarChart3, ShoppingCart, AlertTriangle, ClipboardCheck, Truck, Loader2 } from "lucide-react";
import { C, panelStyle, panelTitleStyle } from "@/lib/design-tokens";
import { fmtVND, fmtDate, isSameDay, daysAgo } from "@/lib/format";
import { getOrderDebt, getPODebt } from "@/lib/debt";
import { listProducts } from "@/lib/data/products";
import { listCustomers } from "@/lib/data/customers";
import { listOrders } from "@/lib/data/orders";
import { listPurchaseOrders } from "@/lib/data/purchaseOrders";
import { useToast } from "@/components/layout/ToastProvider";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/layout/StatCard";
import StatusBadge from "@/components/layout/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";

export default function Dashboard() {
  const router = useRouter();
  const showToast = useToast();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listProducts(), listCustomers(), listOrders(), listPurchaseOrders()])
      .then(([p, c, o, po]) => {
        setProducts(p);
        setCustomers(c);
        setOrders(o);
        setPurchaseOrders(po);
      })
      .catch(() => showToast("Không tải được dữ liệu tổng quan", "coral"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validOrders = orders.filter((o) => o.status !== "Đã hủy");
  const today = new Date();
  const revenueToday = validOrders.filter((o) => isSameDay(o.date, today)).reduce((s, o) => s + o.total, 0);
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const revenueMonth = validOrders.filter((o) => new Date(o.date) >= startOfMonth).reduce((s, o) => s + o.total, 0);
  const ordersToday = validOrders.filter((o) => isSameDay(o.date, today)).length;
  const lowStock = products.filter((p) => p.quantity <= 5);
  const totalDebt = orders.reduce((s, o) => s + getOrderDebt(o), 0);
  const totalPayable = purchaseOrders.reduce((s, po) => s + getPODebt(po), 0);

  const chartData = useMemo(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const d = daysAgo(i);
      const rev = validOrders.filter((o) => isSameDay(o.date, d)).reduce((s, o) => s + o.total, 0);
      arr.push({ day: d.toLocaleDateString("vi-VN", { weekday: "short" }), rev });
    }
    return arr;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const topProducts = useMemo(() => {
    const map = {};
    validOrders.forEach((o) => o.items.forEach((it) => { map[it.name] = (map[it.name] || 0) + it.qty; }));
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const recentOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const custMap = Object.fromEntries(customers.map((c) => [c.id, c.name]));

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: C.muted }}>
        <Loader2 size={22} className="spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader module="dashboard" eyebrow="TRANG CHỦ" title="Tổng quan cửa hàng" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 22 }}>
        <StatCard label="Doanh thu hôm nay" value={fmtVND(revenueToday)} icon={<TrendingUp size={15} />} mod="products" />
        <StatCard label="Doanh thu tháng này" value={fmtVND(revenueMonth)} icon={<BarChart3 size={15} />} mod="reports" />
        <StatCard label="Đơn hàng hôm nay" value={ordersToday} icon={<ShoppingCart size={15} />} mod="orders" />
        <div onClick={() => router.push("/products")} style={{ cursor: "pointer" }}>
          <StatCard label="Sản phẩm sắp hết" value={lowStock.length} icon={<AlertTriangle size={15} />} mod="customers" />
        </div>
        <div onClick={() => router.push("/customers")} style={{ cursor: "pointer" }}>
          <StatCard label="Tổng công nợ phải thu" value={fmtVND(totalDebt)} icon={<ClipboardCheck size={15} />} mod="customers" />
        </div>
        <div onClick={() => router.push("/purchasing")} style={{ cursor: "pointer" }}>
          <StatCard label="Công nợ phải trả NCC" value={fmtVND(totalPayable)} icon={<Truck size={15} />} mod="purchasing" />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Doanh thu 7 ngày qua</div>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={C.border} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: C.muted, fontFamily: "Inter" }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: C.muted, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000000 ? (v / 1000000).toFixed(1) + "tr" : v)} />
                <Tooltip formatter={(v) => fmtVND(v)} contentStyle={{ fontFamily: "Inter", fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                <Line type="monotone" dataKey="rev" stroke={C.mint} strokeWidth={2.5} dot={{ r: 3, fill: C.mint }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Sản phẩm bán chạy</div>
          {topProducts.length === 0 ? (
            <div style={{ color: C.muted, fontSize: 13.5, padding: "20px 0" }}>Chưa có dữ liệu.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6 }}>
              {topProducts.map(([name, qty]) => {
                const max = topProducts[0][1];
                return (
                  <div key={name}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                      <span style={{ fontWeight: 500 }}>{name}</span>
                      <span className="num" style={{ color: C.muted }}>{qty}</span>
                    </div>
                    <div style={{ height: 6, background: C.inkFaint, borderRadius: 4 }}>
                      <div style={{ height: 6, width: `${(qty / max) * 100}%`, background: C.mint, borderRadius: 4 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Đơn hàng gần đây</div>
          {recentOrders.length === 0 ? (
            <EmptyState icon={<ShoppingCart size={32} />} title="Chưa có đơn hàng" hint="Tạo đơn hàng đầu tiên ở mục Đơn hàng." />
          ) : (
            <table>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} style={{ borderTop: `1px solid ${C.border}` }}>
                    <td className="num" style={{ padding: "9px 4px", fontSize: 13, color: C.gold, fontWeight: 700 }}>{o.code}</td>
                    <td style={{ padding: "9px 4px", fontSize: 13 }}>{custMap[o.customerId] || "Khách lẻ"}</td>
                    <td style={{ padding: "9px 4px", fontSize: 12.5, color: C.muted }}>{fmtDate(o.date)}</td>
                    <td style={{ padding: "9px 4px" }}><StatusBadge status={o.status} /></td>
                    <td className="num" style={{ padding: "9px 4px", fontSize: 13, fontWeight: 700, textAlign: "right" }}>{fmtVND(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div style={panelStyle}>
          <div style={panelTitleStyle}>Cảnh báo tồn kho</div>
          {lowStock.length === 0 ? (
            <div style={{ color: C.muted, fontSize: 13.5, padding: "20px 0" }}>Tất cả sản phẩm còn đủ hàng.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
              {lowStock.map((p) => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: C.coralSoft, borderRadius: 8, borderLeft: `3px solid ${C.coral}` }}>
                  <span style={{ fontSize: 13 }}>{p.name}</span>
                  <span className="num" style={{ fontSize: 12.5, color: C.coral, fontWeight: 800 }}>còn {p.quantity} {p.unit}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
