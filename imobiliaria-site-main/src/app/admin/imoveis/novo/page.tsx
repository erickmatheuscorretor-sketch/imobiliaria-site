import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { requireAdminOrRedirect } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewPropertyPage() {
  const admin = await requireAdminOrRedirect();

  return (
    <AdminShell
      adminName={admin.adminRecord.full_name}
      adminEmail={admin.email}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#B89B6A] font-medium">
            Cadastro Imobiliário
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1E3A5F] mt-1">
            Novo Imóvel
          </h1>
        </div>

        <PropertyForm />
      </div>
    </AdminShell>
  );
}
