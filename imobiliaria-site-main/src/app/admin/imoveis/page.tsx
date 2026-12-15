import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { AdminPropertiesTable } from "@/components/admin/AdminPropertiesTable";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminOrRedirect } from "@/lib/auth";
import { getAdminProperties } from "@/lib/properties-service";

export const dynamic = "force-dynamic";

export default async function AdminPropertiesPage() {
  const admin = await requireAdminOrRedirect();
  const properties = await getAdminProperties();

  return (
    <AdminShell
      adminName={admin.adminRecord.full_name}
      adminEmail={admin.email}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B89B6A] font-medium">
              Acervo Imobiliário
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1E3A5F] mt-1">
              Gerenciamento de Imóveis
            </h1>
          </div>

          <Link
            href="/admin/imoveis/novo"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#152842] transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Novo imóvel</span>
          </Link>
        </div>

        <AdminPropertiesTable initialProperties={properties} />
      </div>
    </AdminShell>
  );
}
