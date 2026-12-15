import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { BRAND } from "@/lib/constants";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{ error?: string; redirectTo?: string }>;
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect("/admin");
  }

  const params = await searchParams;
  const { configured } = getSupabasePublicConfig();

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#4A6B8A] hover:text-[#1E3A5F] mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao portal público</span>
        </Link>

        <div className="bg-white border border-[#E2DBD0] rounded p-8 sm:p-10 shadow-sm">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
              Acesso Restrito · {BRAND.creci}
            </p>
            <h1 className="font-serif text-3xl text-[#1E3A5F] mt-2">
              {BRAND.name}
            </h1>
            <p className="text-sm text-[#64635E] mt-2">
              Autenticação administrativa para gestão de imóveis, fotografias e
              leads recebidos.
            </p>
          </div>

          <AdminLoginForm
            supabaseConfigured={configured}
            initialError={params.error}
            redirectTo={params.redirectTo}
          />
        </div>
      </div>
    </div>
  );
}
