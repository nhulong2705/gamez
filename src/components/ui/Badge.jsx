import { C, MOD } from "@/lib/design-tokens";

export default function Badge({ children, tone = "muted" }) {
  const map = { mint: MOD.products, gold: MOD.orders, coral: MOD.customers, plum: MOD.reports, muted: { fg: C.inkSoft, bg: C.inkFaint } };
  const t = map[tone];
  return (
    <span style={{ background: t.bg, color: t.fg, fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 6, display: "inline-block", whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}
