"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { C } from "@/lib/design-tokens";

const ToastContext = createContext(null);

// Transient UI feedback — every mutation across the app calls
// showToast(msg, tone) instead of alert()/confirm(), same convention the
// original artifact used (tone: "mint" success / "coral" error / "gold"
// warning — the toast itself only distinguishes coral from everything
// else, matching the original).
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, tone = "mint") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 2600);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div
          style={{
            position: "fixed", bottom: 22, right: 22, zIndex: 200,
            background: toast.tone === "coral" ? C.coral : C.ink, color: "#fff",
            padding: "12px 18px", borderRadius: 9, fontSize: 14, fontWeight: 600,
            boxShadow: "0 12px 32px rgba(0,0,0,0.22)",
          }}
        >
          {toast.msg}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
