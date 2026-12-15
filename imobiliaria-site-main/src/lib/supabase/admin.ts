import { createClient } from "@supabase/supabase-js";
import { getSupabaseServiceConfig } from "@/lib/supabase/config";

/**
 * Server-only Supabase client with Secret Key (sb_secret_...) privileges.
 * NEVER import this module in any Client Component.
 */
export function createSupabaseServiceClient() {
  if (typeof window !== "undefined") {
    throw new Error("createSupabaseServiceClient não pode ser usado no navegador.");
  }
  const { url, secretKey, configured } = getSupabaseServiceConfig();
  if (!configured) {
    return null;
  }

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
