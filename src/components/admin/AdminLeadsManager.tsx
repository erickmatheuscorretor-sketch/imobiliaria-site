"use client";

import { useState } from "react";
import { MessageCircle, Trash2 } from "lucide-react";
import { LEAD_STATUS_LABELS } from "@/lib/constants";
import { formatDateBR } from "@/lib/format";
import type { LeadRow, LeadStatus } from "@/types/database";

interface AdminLeadsManagerProps {
  initialLeads: LeadRow[];
}

export function AdminLeadsManager({ initialLeads }: AdminLeadsManagerProps) {
  const [leads, setLeads] = useState<LeadRow[]>(initialLeads);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleLeads = statusFilter
    ? leads.filter((l) => l.status === statusFilter)
    : leads;

  async function handleStatusChange(id: string, nextStatus: LeadStatus) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Erro ao atualizar status.");
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l))
      );
      setFeedback("Status do atendimento atualizado.");
    } catch {
      setFeedback("Não foi possível atualizar o status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Deseja remover este contato permanentemente?")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E2DBD0] rounded p-4">
        <div className="flex items-center gap-2 flex-wrap">
          {["", "novo", "em_atendimento", "concluido"].map((statusKey) => (
            <button
              key={statusKey || "all"}
              type="button"
              onClick={() => setStatusFilter(statusKey)}
              className={`px-3.5 py-1.5 rounded text-xs font-medium transition-colors ${
                statusFilter === statusKey
                  ? "bg-[#1E3A5F] text-white"
                  : "bg-[#F5F2EB] text-[#64635E] hover:text-[#1E3A5F]"
              }`}
            >
              {statusKey
                ? LEAD_STATUS_LABELS[statusKey as LeadStatus]
                : `Todos (${leads.length})`}
            </button>
          ))}
        </div>
        {feedback && (
          <p className="text-xs text-[#4A6B8A] font-medium">{feedback}</p>
        )}
      </div>

      {visibleLeads.length === 0 ? (
        <div className="bg-white border border-[#E2DBD0] rounded p-10 text-center text-sm text-[#64635E]">
          Nenhum contato registrado nesta visualização.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleLeads.map((lead) => {
            const cleanPhone = lead.phone.replace(/\D/g, "");
            const waHref = cleanPhone
              ? `https://wa.me/${cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`}`
              : null;

            return (
              <article
                key={lead.id}
                className="bg-white border border-[#E2DBD0] rounded p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-serif text-xl text-[#1E3A5F]">
                      {lead.name}
                    </h2>
                    <span className="text-xs text-[#64635E]">
                      · Recebido em {formatDateBR(lead.created_at)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#23262B]">
                    <span>{lead.phone}</span>
                    {lead.email && (
                      <span className="text-[#64635E]">{lead.email}</span>
                    )}
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Responder no WhatsApp</span>
                      </a>
                    )}
                  </div>

                  {(lead.property_title || lead.property_code) && (
                    <p className="text-xs uppercase tracking-[0.12em] text-[#4A6B8A] font-medium pt-1">
                      Imóvel de interesse:{" "}
                      {lead.property_code ? `[${lead.property_code}] ` : ""}
                      {lead.property_title || ""}
                    </p>
                  )}

                  <p className="text-sm text-[#23262B] bg-[#FAF8F4] border border-[#EFEAE0] rounded p-3.5 leading-relaxed">
                    {lead.message}
                  </p>
                </div>

                <div className="flex sm:flex-row lg:flex-col items-center lg:items-end gap-3 shrink-0">
                  <select
                    aria-label={`Status do atendimento para ${lead.name}`}
                    value={lead.status}
                    disabled={busyId === lead.id}
                    onChange={(e) =>
                      handleStatusChange(lead.id, e.target.value as LeadStatus)
                    }
                    className="px-3 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm text-[#23262B] focus:outline-none focus:border-[#1E3A5F]"
                  >
                    <option value="novo">Novo</option>
                    <option value="em_atendimento">Em atendimento</option>
                    <option value="concluido">Concluído</option>
                  </select>

                  <button
                    type="button"
                    disabled={busyId === lead.id}
                    onClick={() => handleDelete(lead.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-red-700 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
