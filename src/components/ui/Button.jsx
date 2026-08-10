import { C } from "@/lib/design-tokens";

export default function Button({ onClick, children, variant = "primary", type = "button", style: extra = {}, disabled }) {
  const base = { fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 14, borderRadius: 8, padding: "9px 16px", display: "inline-flex", alignItems: "center", gap: 7, cursor: disabled ? "not-allowed" : "pointer", border: "1px solid transparent", transition: "all .15s", opacity: disabled ? 0.5 : 1 };
  const variants = {
    primary: { background: C.ink, color: "#fff" },
    accent: { background: C.mint, color: "#fff" },
    ghost: { background: "transparent", color: C.inkSoft, border: `1px solid ${C.border}` },
    danger: { background: C.coral, color: "#fff" },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...extra }}>
      {children}
    </button>
  );
}
