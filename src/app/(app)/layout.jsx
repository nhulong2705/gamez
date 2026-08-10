import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { C } from "@/lib/design-tokens";
import { ToastProvider } from "@/components/layout/ToastProvider";
import Sidebar from "@/components/layout/Sidebar";

// Gate for every authenticated route. middleware.js already redirects
// signed-out visitors to /login, but that only checks for a valid Supabase
// session — it doesn't know the user's role. This layout does the second
// check: load their `staff` profile (name + role) and refuse to render the
// app at all if it's missing, rather than defaulting to some role. See
// CLAUDE.md's security note on why UI-only role checks weren't enough —
// the real enforcement is in supabase/schema.sql's RLS policies; this is
// just what decides which nav items and pages render.
export default async function AppLayout({ children }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("staff").select("id, name, role").eq("id", user.id).maybeSingle();

  if (!profile) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.paper, fontFamily: "Inter, sans-serif", padding: 20, textAlign: "center" }}>
        <div>
          <p style={{ color: C.text, fontWeight: 600 }}>Tài khoản này chưa được gán hồ sơ nhân viên.</p>
          <p style={{ color: C.muted, fontSize: 13.5 }}>Liên hệ Chủ shop để được cấp quyền truy cập.</p>
        </div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <Sidebar profile={profile} />
        <main
          className="grid-paper"
          style={{ flex: 1, minWidth: 0, padding: "28px 34px 60px", backgroundColor: C.paper, backgroundImage: `linear-gradient(${C.paperAlt}55 1px, transparent 1px), linear-gradient(90deg, ${C.paperAlt}55 1px, transparent 1px)`, backgroundSize: "28px 28px" }}
        >
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
