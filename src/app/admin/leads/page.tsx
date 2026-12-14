import { AdminLeadsManager } from "@/components/admin/AdminLeadsManager";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminOrRedirect } from "@/lib/auth";
import { getAdminLeads } from "@/lib/properties-service";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const admin = await requireAdminOrRedirect();
  const leads = await getAdminLeads();

  return (
    <AdminShell
      adminName={admin.adminRecord.full_name}
      adminEmail={admin.email}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#B89B6A] font-medium">
            Atendimento ao Cliente
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1E3A5F] mt-1">
            Gerenciamento de Leads
          </h1>
          <p className="text-sm text-[#64635E] mt-1">
            Acesso exclusivo administrativo. Contatos protegidos conforme LGPD.
          </p>
        </div>

        <AdminLeadsManager initialLeads={leads} />
      </div>
    </AdminShell>
  );
}
