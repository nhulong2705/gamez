import { C, MOD } from "@/lib/design-tokens";
import RulerRule from "@/components/ui/RulerRule";

export default function PageHeader({ module, eyebrow, title, action }) {
  const mod = MOD[module];
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, color: mod.fg, letterSpacing: 1.2, marginBottom: 4 }}>{eyebrow}</div>
          <h1 style={{ fontFamily: "Poppins, sans-serif", fontSize: 27, fontWeight: 700, color: C.ink, margin: 0 }}>{title}</h1>
        </div>
        {action}
      </div>
      <RulerRule color={mod.fg} />
    </div>
  );
}
