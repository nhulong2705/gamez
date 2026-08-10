import { C } from "@/lib/design-tokens";

export default function EmptyState({ icon, title, hint }) {
  return (
    <div style={{ textAlign: "center", padding: "56px 20px", color: C.muted }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 12, opacity: 0.45 }}>{icon}</div>
      <div style={{ fontFamily: "Poppins, sans-serif", fontSize: 17, color: C.inkSoft, marginBottom: 4, fontWeight: 600 }}>{title}</div>
      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 13.5 }}>{hint}</div>
    </div>
  );
}
