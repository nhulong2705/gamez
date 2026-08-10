import { C, MOD } from "@/lib/design-tokens";

export default function StatCard({ label, value, icon, mod }) {
  const t = MOD[mod];
  return (
    <div style={{ background: C.paper, border: `1px solid ${C.border}`, borderRadius: 12, padding: "16px 18px", borderLeft: `4px solid ${t.fg}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontSize: 12.5, color: C.muted, fontWeight: 700 }}>{label}</span>
        <span style={{ width: 28, height: 28, borderRadius: 7, background: t.bg, color: t.fg, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</span>
      </div>
      <div className="num" style={{ fontSize: 21, fontWeight: 700, color: C.ink }}>{value}</div>
    </div>
  );
}
