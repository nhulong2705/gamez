"use client";

import { createBrowserClient } from "@supabase/ssr";

// Browser-side Supabase client (anon key only — RLS policies in
// supabase/schema.sql are what actually gate access, not this key).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
