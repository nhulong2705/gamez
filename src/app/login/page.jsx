"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { C, inputStyle } from "@/lib/design-tokens";
import Button from "@/components/ui/Button";

// Real Supabase Auth sign-in — replaces the old plaintext-PIN LoginScreen.
// See CLAUDE.md's security note: the old screen was a role-switcher for a
// shared device, not authentication. Staff accounts (email + password) are
// created by an admin from the Staff page, which posts to /api/staff.
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError("Email hoặc mật khẩu không đúng.");
      return;
    }
    router.replace("/");
    router.refresh();
  };

  return (
    <div style={{ minHeight: "100vh", background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "Inter, sans-serif" }}>
      <div style={{ width: 360, maxWidth: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 26 }}>
          <img src="/logo.jpg" alt="VPP Minh Kim" style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 12px" }} />
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 19, color: "#fff" }}>VPP MINH KIM</div>
          <div style={{ fontSize: 11.5, color: C.gold, fontWeight: 600, letterSpacing: 0.5 }}>ĐỒNG HÀNH CÙNG TRI THỨC</div>
        </div>

        <form onSubmit={handleSubmit} style={{ background: "#fff", borderRadius: 14, padding: 22 }}>
          <div style={{ textAlign: "center", marginBottom: 18 }}>
            <div style={{ width: 46, height: 46, borderRadius: "50%", background: C.inkFaint, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px" }}>
              <Lock size={20} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>Đăng nhập</div>
            <div style={{ fontSize: 12, color: C.muted }}>Dùng tài khoản do Chủ shop cấp</div>
          </div>
          <input
            type="email"
            autoFocus
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ ...inputStyle, marginBottom: 10 }}
            placeholder="Email"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ ...inputStyle, marginBottom: 10 }}
            placeholder="Mật khẩu"
          />
          {error && <div style={{ color: C.coral, fontSize: 12.5, textAlign: "center", marginBottom: 10 }}>{error}</div>}
          <Button type="submit" variant="accent" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
            <KeyRound size={14} /> {loading ? "Đang đăng nhập…" : "Đăng nhập"}
          </Button>
        </form>
      </div>
    </div>
  );
}
