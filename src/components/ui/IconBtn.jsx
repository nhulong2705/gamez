"use client";

import { C } from "@/lib/design-tokens";

export default function IconBtn({ onClick, title, children, tone = "ink" }) {
  const fg = tone === "coral" ? C.coral : C.inkSoft;
  return (
    <button
      onClick={onClick}
      title={title}
      style={{ border: `1px solid ${C.border}`, background: C.paper, color: fg, borderRadius: 7, width: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = tone === "coral" ? C.coralSoft : C.inkFaint; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = C.paper; }}
    >
      {children}
    </button>
  );
}
