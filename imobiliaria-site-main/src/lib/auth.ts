import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminUserRow } from "@/types/database";

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  adminRecord: AdminUserRow;
}

/**
 * Verifies the user's Supabase Auth session AND confirms membership in `public.admin_users`.
 * Uses `supabase.auth.getUser()` (validated against Supabase Auth server, never trusting cookie payload alone).
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || !user.email) {
    return null;
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle<AdminUserRow>();

  if (adminError || !adminRecord) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    adminRecord,
  };
}

export async function requireAdminOrRedirect(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}
