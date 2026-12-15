"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  PROPERTY_TYPE_LABELS,
  PURPOSE_NOUN_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";
import { formatCurrencyBRL, formatDateBR } from "@/lib/format";
import type { PropertyWithImages } from "@/types/database";

interface AdminPropertiesTableProps {
  initialProperties: PropertyWithImages[];
}

export function AdminPropertiesTable({
  initialProperties,
}: AdminPropertiesTableProps) {
  const router = useRouter();
  const [items, setItems] = useState<PropertyWithImages[]>(initialProperties);
  const [search, setSearch] = useState("");
  const [neighborhoodFilter, setNeighborhoodFilter] = useState("");
  const [purposeFilter, setPurposeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const neighborhoods = useMemo(() => {
    const set = new Set(items.map((p) => p.neighborhood).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((prop) => {
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matches =
          prop.title.toLowerCase().includes(q) ||
          prop.code.toLowerCase().includes(q) ||
          prop.neighborhood.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (neighborhoodFilter && prop.neighborhood !== neighborhoodFilter) {
        return false;
      }
      if (purposeFilter && prop.purpose !== purposeFilter) {
        return false;
      }
      if (statusFilter && prop.status !== statusFilter) {
        return false;
      }
      if (typeFilter && prop.property_type !== typeFilter) {
        return false;
      }
      return true;
    });
  }, [
    items,
    search,
    neighborhoodFilter,
    purposeFilter,
    statusFilter,
    typeFilter,
  ]);

  async function handleTogglePublish(prop: PropertyWithImages) {
    setBusyId(prop.id);
    setFeedback(null);
    try {
      const nextPublished = !prop.published;
      const res = await fetch(`/api/admin/properties/${prop.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: nextPublished }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Erro ao alterar publicação.");
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === prop.id
            ? {
                ...item,
                published: nextPublished,
                published_at: json.property.published_at,
              }
            : item
        )
      );
      setFeedback({
        type: "success",
        text: nextPublished
          ? `Imóvel ${prop.code} publicado no catálogo.`
          : `Imóvel ${prop.code} movido para rascunho privado.`,
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro ao atualizar imóvel.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFeatured(prop: PropertyWithImages) {
    setBusyId(prop.id);
    setFeedback(null);
    try {
      const nextFeatured = !prop.featured;
      const res = await fetch(`/api/admin/properties/${prop.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: nextFeatured }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Erro ao atualizar destaque.");
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === prop.id ? { ...item, featured: nextFeatured } : item
        )
      );
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro ao atualizar destaque.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/properties/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Erro ao excluir imóvel.");
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        text: "Imóvel e suas fotografias foram excluídos permanentemente.",
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro ao excluir imóvel.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 p-4 rounded border text-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white border border-[#E2DBD0] rounded p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64635E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar título ou código..."
            className="w-full pl-9 pr-3 py-2.5 text-sm rounded border border-[#E2DBD0] bg-[#FAF8F4] focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>

        <select
          value={neighborhoodFilter}
          onChange={(e) => setNeighborhoodFilter(e.target.value)}
          aria-label="Filtrar por bairro"
          className="px-3 py-2.5 text-sm rounded border border-[#E2DBD0] bg-[#FAF8F4] focus:outline-none focus:border-[#1E3A5F]"
        >
          <option value="">Todos os bairros</option>
          {neighborhoods.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          value={purposeFilter}
          onChange={(e) => setPurposeFilter(e.target.value)}
          aria-label="Filtrar por finalidade"
          className="px-3 py-2.5 text-sm rounded border border-[#E2DBD0] bg-[#FAF8F4] focus:outline-none focus:border-[#1E3A5F]"
        >
          <option value="">Todas as finalidades</option>
          <option value="venda">Venda</option>
          <option value="locacao">Locação</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filtrar por status"
          className="px-3 py-2.5 text-sm rounded border border-[#E2DBD0] bg-[#FAF8F4] focus:outline-none focus:border-[#1E3A5F]"
        >
          <option value="">Todos os status</option>
          <option value="disponivel">Disponível</option>
          <option value="reservado">Reservado</option>
          <option value="vendido">Vendido</option>
          <option value="alugado">Alugado</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filtrar por tipo"
          className="px-3 py-2.5 text-sm rounded border border-[#E2DBD0] bg-[#FAF8F4] focus:outline-none focus:border-[#1E3A5F]"
        >
          <option value="">Todos os tipos</option>
          {Object.entries(PROPERTY_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Tabela */}
      <div className="bg-white border border-[#E2DBD0] rounded overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64635E]">
            Nenhum imóvel encontrado com os filtros selecionados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2DBD0] bg-[#FAF8F4] text-[11px] uppercase tracking-[0.14em] text-[#64635E]">
                  <th className="py-3.5 px-4">Imóvel</th>
                  <th className="py-3.5 px-4">Código</th>
                  <th className="py-3.5 px-4">Preço</th>
                  <th className="py-3.5 px-4">Status / Publicação</th>
                  <th className="py-3.5 px-4">Publicado em</th>
                  <th className="py-3.5 px-4 text-center">Views</th>
                  <th className="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0] text-sm">
                {filtered.map((prop) => {
                  const cover =
                    prop.images.find((i) => i.is_primary) || prop.images[0];
                  const isBusy = busyId === prop.id;

                  return (
                    <tr key={prop.id} className="hover:bg-[#FAF8F4]/70">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[240px]">
                          <div className="w-16 h-12 rounded bg-[#EAE3D5] overflow-hidden shrink-0 border border-[#E2DBD0]">
                            {cover?.url ? (
                              <img
                                src={cover.url}
                                alt={prop.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] text-[#64635E]">
                                Sem foto
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/imoveis/${prop.id}/editar`}
                              className="font-medium text-[#23262B] hover:text-[#1E3A5F] line-clamp-1"
                            >
                              {prop.title}
                            </Link>
                            <p className="text-xs text-[#64635E] mt-0.5">
                              {PROPERTY_TYPE_LABELS[prop.property_type]} ·{" "}
                              {PURPOSE_NOUN_LABELS[prop.purpose]} ·{" "}
                              {prop.neighborhood}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-xs text-[#4A6B8A] whitespace-nowrap">
                        {prop.code}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-[#23262B] whitespace-nowrap">
                        {formatCurrencyBRL(prop.price)}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex items-center w-fit px-2 py-0.5 rounded text-xs font-medium ${
                              prop.published && prop.status === "disponivel"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-amber-50 text-amber-800 border border-amber-200"
                            }`}
                          >
                            {prop.published ? "Publicado" : "Rascunho"} ·{" "}
                            {STATUS_LABELS[prop.status]}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-[#64635E] whitespace-nowrap">
                        {formatDateBR(prop.published_at)}
                      </td>

                      <td className="py-3.5 px-4 text-center text-xs text-[#64635E]">
                        {prop.views_count}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleFeatured(prop)}
                            title={
                              prop.featured
                                ? "Remover dos destaques"
                                : "Marcar como destaque"
                            }
                            aria-label="Alternar destaque"
                            className={`p-2 rounded border transition-colors ${
                              prop.featured
                                ? "border-[#B89B6A] bg-[#B89B6A]/10 text-[#B89B6A]"
                                : "border-[#E2DBD0] text-[#64635E] hover:text-[#1E3A5F]"
                            }`}
                          >
                            <Star
                              className={`w-4 h-4 ${
                                prop.featured ? "fill-[#B89B6A]" : ""
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTogglePublish(prop)}
                            title={
                              prop.published
                                ? "Despublicar imóvel"
                                : "Publicar imóvel"
                            }
                            aria-label={
                              prop.published ? "Despublicar" : "Publicar"
                            }
                            className="p-2 rounded border border-[#E2DBD0] text-[#64635E] hover:text-[#1E3A5F] transition-colors"
                          >
                            {isBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : prop.published ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>

                          {prop.published && prop.status === "disponivel" && (
                            <Link
                              href={`/imovel/${prop.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Visualizar página pública"
                              aria-label="Visualizar página pública"
                              className="p-2 rounded border border-[#E2DBD0] text-[#4A6B8A] hover:text-[#1E3A5F] transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                          )}

                          <Link
                            href={`/admin/imoveis/${prop.id}/editar`}
                            title="Editar imóvel"
                            aria-label="Editar imóvel"
                            className="p-2 rounded border border-[#E2DBD0] text-[#1E3A5F] hover:bg-[#F5F2EB] transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(prop.id)}
                            title="Excluir imóvel"
                            aria-label="Excluir imóvel"
                            className="p-2 rounded border border-[#E2DBD0] text-red-700 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de Confirmação de Exclusão */}
      {confirmDeleteId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#E2DBD0] rounded max-w-md w-full p-6 shadow-xl">
            <h3 className="font-serif text-2xl text-[#1E3A5F]">
              Confirmar exclusão
            </h3>
            <p className="text-sm text-[#64635E] mt-2 leading-relaxed">
              Esta ação removerá permanentemente o imóvel, sua localização
              privada e todas as fotografias armazenadas. Deseja continuar?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded border border-[#E2DBD0] text-sm text-[#23262B] hover:bg-[#FAF8F4]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={busyId === confirmDeleteId}
                onClick={() => handleDelete(confirmDeleteId)}
                className="px-4 py-2 rounded bg-red-700 text-white text-sm font-medium hover:bg-red-800 disabled:opacity-60"
              >
                {busyId === confirmDeleteId
                  ? "Excluindo..."
                  : "Excluir permanentemente"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
