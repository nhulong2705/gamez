"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, ShoppingCart, Users, BarChart3,
  Store, Truck, Tag, UserCog, LogOut,
} from "lucide-react";
import { C, MOD } from "@/lib/design-tokens";
import { createClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/", id: "dashboard", label: "Tổng quan", icon: LayoutDashboard, roles: ["admin", "staff"] },
  { href: "/storefront", id: "storefront", label: "Cửa hàng online", icon: Store, roles: ["admin", "staff"] },
  { href: "/products", id: "products", label: "Sản phẩm", icon: Package, roles: ["admin", "staff"] },
  { href: "/orders", id: "orders", label: "Đơn hàng", icon: ShoppingCart, roles: ["admin", "staff"] },
  { href: "/purchasing", id: "purchasing", label: "Nhập hàng", icon: Truck, roles: ["admin"] },
  { href: "/customers", id: "customers", label: "Khách hàng", icon: Users, roles: ["admin", "staff"] },
  { href: "/promotions", id: "promotions", label: "Khuyến mãi", icon: Tag, roles: ["admin"] },
  { href: "/reports", id: "reports", label: "Báo cáo", icon: BarChart3, roles: ["admin"] },
  { href: "/staff", id: "staff", label: "Nhân viên", icon: UserCog, roles: ["admin"] },
];

export default function Sidebar({ profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const navItems = NAV_ITEMS.filter((item) => item.roles.includes(profile.role));

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <aside style={{ width: 226, background: C.ink, color: "#fff", display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0 }}>
      <div style={{ padding: "0 20px 26px 20px", display: "flex", alignItems: "center", gap: 10 }}>
        <img src="/logo.jpg" alt="VPP Minh Kim" style={{ width: 38, height: 38, borderRadius: "50%", flexShrink: 0, objectFit: "cover", boxShadow: "0 0 0 2px rgba(242,193,78,0.35)" }} />
        <div>
          <div style={{ fontFamily: "Poppins, sans-serif", fontSize: 16.5, fontWeight: 700, color: "#fff", lineHeight: 1.15, letterSpacing: 0.3 }}>VPP MINH KIM</div>
          <div style={{ fontSize: 9.5, color: C.gold, letterSpacing: 0.6, fontWeight: 600, marginTop: 1 }}>ĐỒNG HÀNH CÙNG TRI THỨC</div>
        </div>
      </div>
      <nav style={{ display: "flex", flexDirection: "column", gap: 2, padding: "0 12px" }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const mod = MOD[item.id];
          return (
            <Link
              key={item.id}
              href={item.href}
              style={{
                display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 8,
                textDecoration: "none", position: "relative",
                background: active ? "rgba(255,255,255,0.08)" : "transparent",
                color: active ? "#fff" : "rgba(255,255,255,0.62)",
                fontFamily: "Inter, sans-serif", fontSize: 14.5, fontWeight: active ? 700 : 500,
              }}
            >
              <span style={{ width: 5, height: active ? 20 : 8, borderRadius: 3, background: mod.fg, transition: "height .15s", flexShrink: 0 }} />
              <Icon size={16.5} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div style={{ marginTop: "auto", padding: "14px 20px 0", borderTop: "1px solid rgba(255,255,255,0.1)", marginLeft: 12, marginRight: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 12.5, color: "#fff", fontWeight: 600 }}>{profile.name}</div>
            <div style={{ fontSize: 10.5, color: C.gold, fontWeight: 600 }}>{profile.role === "admin" ? "Chủ shop" : "Nhân viên"}</div>
          </div>
          <button onClick={handleLogout} title="Đăng xuất" style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 7, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.7)", cursor: "pointer" }}>
            <LogOut size={14} />
          </button>
        </div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", lineHeight: 1.7 }}>
          0917 365 625
          <br />
          243 Hồng Thái, Lâm Đồng
        </div>
        <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.32)", marginTop: 8 }}>Dữ liệu lưu trên Supabase, dùng chung cho mọi thiết bị.</div>
      </div>
    </aside>
  );
}
