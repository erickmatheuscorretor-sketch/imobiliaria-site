import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { requireAdminOrRedirect } from "@/lib/auth";
import { getAdminPropertyById } from "@/lib/properties-service";

export const dynamic = "force-dynamic";

interface EditPropertyPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPropertyPage({
  params,
}: EditPropertyPageProps) {
  const admin = await requireAdminOrRedirect();
  const { id } = await params;
  const property = await getAdminPropertyById(id);

  if (!property) {
    notFound();
  }

  return (
    <AdminShell
      adminName={admin.adminRecord.full_name}
      adminEmail={admin.email}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#B89B6A] font-medium">
            Edição de Anúncio · {property.code}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1E3A5F] mt-1">
            {property.title}
          </h1>
        </div>

        <PropertyForm initialProperty={property} />
      </div>
    </AdminShell>
  );
}
