"use client";

import { X } from "lucide-react";
import { C } from "@/lib/design-tokens";

export default function Modal({ title, onClose, children, width = 480, accent = C.ink }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(35,42,61,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 16 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: C.paper, borderRadius: 12, width, maxWidth: "100%", maxHeight: "88vh", overflowY: "auto", boxShadow: "0 24px 64px rgba(35,42,61,0.28)", borderTop: `4px solid ${accent}` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "17px 22px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: C.paper }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", fontSize: 19, fontWeight: 700, color: C.ink, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, padding: 4 }}>
            <X size={19} />
          </button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </div>
  );
}
