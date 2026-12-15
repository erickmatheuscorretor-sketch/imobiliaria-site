import Link from "next/link";
import {
  Building2,
  Eye,
  FileEdit,
  MessageSquareText,
  PlusCircle,
  CheckCircle2,
  Home,
  Tag,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminOrRedirect } from "@/lib/auth";
import {
  LEAD_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";
import { formatCurrencyBRL, formatDateBR } from "@/lib/format";
import { getAdminDashboardData } from "@/lib/properties-service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminOrRedirect();
  const { stats, topViewed, recentLeads } = await getAdminDashboardData();

  const cards = [
    {
      label: "Total de Imóveis",
      value: stats.total,
      icon: Building2,
      accent: "text-[#1E3A5F]",
    },
    {
      label: "Publicados",
      value: stats.published,
      icon: CheckCircle2,
      accent: "text-emerald-700",
    },
    {
      label: "Disponíveis",
      value: stats.available,
      icon: Home,
      accent: "text-[#4A6B8A]",
    },
    {
      label: "Rascunhos",
      value: stats.drafts,
      icon: FileEdit,
      accent: "text-amber-700",
    },
    {
      label: "Vendidos",
      value: stats.sold,
      icon: Tag,
      accent: "text-[#23262B]",
    },
    {
      label: "Alugados",
      value: stats.rented,
      icon: Tag,
      accent: "text-[#64635E]",
    },
    {
      label: "Contatos Recebidos",
      value: stats.leadsCount,
      sublabel:
        stats.newLeadsCount > 0 ? `${stats.newLeadsCount} novo(s)` : undefined,
      icon: MessageSquareText,
      accent: "text-[#1E3A5F]",
    },
  ];

  return (
    <AdminShell
      adminName={admin.adminRecord.full_name}
      adminEmail={admin.email}
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B89B6A] font-medium">
              Visão Geral
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1E3A5F] mt-1">
              Painel Executivo
            </h1>
          </div>
          <Link
            href="/admin/imoveis/novo"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#152842] transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Cadastrar novo imóvel</span>
          </Link>
        </div>

        {/* Metrics Grid */}
        <section
          aria-label="Indicadores do portfólio"
          className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white border border-[#E2DBD0] rounded p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-[#64635E]">
                  <span className="text-xs uppercase tracking-[0.12em]">
                    {card.label}
                  </span>
                  <Icon className={`w-4 h-4 ${card.accent}`} />
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-semibold text-[#23262B]">
                    {card.value}
                  </span>
                  {card.sublabel && (
                    <span className="text-xs font-medium text-[#4A6B8A]">
                      {card.sublabel}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Top Viewed */}
          <section className="bg-white border border-[#E2DBD0] rounded p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-serif text-2xl text-[#1E3A5F]">
                  Imóveis Mais Visualizados
                </h2>
                <p className="text-xs text-[#64635E] mt-0.5">
                  Ordenados por visualizações registradas nas páginas públicas
                </p>
              </div>
              <Link
                href="/admin/imoveis"
                className="text-xs uppercase tracking-[0.14em] text-[#4A6B8A] hover:text-[#1E3A5F]"
              >
                Ver todos
              </Link>
            </div>

            {topViewed.length === 0 ? (
              <p className="text-sm text-[#64635E] py-6">
                Nenhum imóvel cadastrado até o momento.
              </p>
            ) : (
              <div className="divide-y divide-[#EFEAE0]">
                {topViewed.map((prop) => (
                  <div
                    key={prop.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/imoveis/${prop.id}/editar`}
                        className="text-sm font-medium text-[#23262B] hover:text-[#1E3A5F] truncate block"
                      >
                        {prop.title}
                      </Link>
                      <p className="text-xs text-[#64635E] mt-0.5">
                        {prop.code} · {PROPERTY_TYPE_LABELS[prop.property_type]} ·{" "}
                        {STATUS_LABELS[prop.status]} ·{" "}
                        {formatCurrencyBRL(prop.price)}
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-[#4A6B8A] bg-[#F5F2EB] px-2.5 py-1 rounded">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{prop.views_count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Leads */}
          <section className="bg-white border border-[#E2DBD0] rounded p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-serif text-2xl text-[#1E3A5F]">
                  Contatos Recentes
                </h2>
                <p className="text-xs text-[#64635E] mt-0.5">
                  Últimos leads recebidos pelos formulários do portal
                </p>
              </div>
              <Link
                href="/admin/leads"
                className="text-xs uppercase tracking-[0.14em] text-[#4A6B8A] hover:text-[#1E3A5F]"
              >
                Gerenciar
              </Link>
            </div>

            {recentLeads.length === 0 ? (
              <p className="text-sm text-[#64635E] py-6">
                Nenhum contato recebido até o momento.
              </p>
            ) : (
              <div className="divide-y divide-[#EFEAE0]">
                {recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="py-3.5 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#23262B]">
                        {lead.name}
                      </p>
                      <p className="text-xs text-[#64635E] mt-0.5">
                        {lead.phone}
                        {lead.property_code
                          ? ` · Imóvel ${lead.property_code}`
                          : ""}
                      </p>
                      <p className="text-xs text-[#64635E] mt-1 line-clamp-1">
                        {lead.message}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="inline-block text-[11px] px-2.5 py-1 rounded bg-[#F5F2EB] text-[#1E3A5F] font-medium">
                        {LEAD_STATUS_LABELS[lead.status]}
                      </span>
                      <p className="text-[11px] text-[#64635E] mt-1">
                        {formatDateBR(lead.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
