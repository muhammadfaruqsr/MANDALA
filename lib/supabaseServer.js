import { createBrowserClient } from "@supabase/ssr";

// Variabel ini WAJIB diisi di file .env.local (lihat .env.local.example)
// Jangan pernah menaruh service_role key di sini - hanya anon/public key.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
