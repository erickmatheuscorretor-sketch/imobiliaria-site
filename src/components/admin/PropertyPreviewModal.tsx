"use client";

import { X } from "lucide-react";
import {
  PROPERTY_TYPE_LABELS,
  PURPOSE_NOUN_LABELS,
} from "@/lib/constants";
import { formatAreaSqm, formatCurrencyBRL } from "@/lib/format";
import type { PropertyPurpose, PropertyType } from "@/types/database";

interface PreviewData {
  title: string;
  code: string;
  property_type: PropertyType;
  purpose: PropertyPurpose;
  price: string;
  condo_fee: string;
  iptu: string;
  neighborhood: string;
  city: string;
  state: string;
  total_area: string;
  built_area: string;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  description: string;
  coverUrl?: string;
}

interface PropertyPreviewModalProps {
  open: boolean;
  onClose: () => void;
  data: PreviewData;
}

export function PropertyPreviewModal({
  open,
  onClose,
  data,
}: PropertyPreviewModalProps) {
  if (!open) return null;

  const numericPrice = Number(data.price || 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pré-visualização do imóvel"
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FAF8F4] border border-[#E2DBD0] rounded max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-[#E2DBD0]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#B89B6A]">
              Pré-visualização antes de publicar
            </p>
            <h3 className="font-serif text-xl text-[#1E3A5F]">
              Aparência no catálogo público
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pré-visualização"
            className="p-2 rounded border border-[#E2DBD0] hover:bg-[#FAF8F4]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="aspect-[16/9] rounded bg-[#EAE3D5] overflow-hidden border border-[#E2DBD0]">
            {data.coverUrl ? (
              <img
                src={data.coverUrl}
                alt={data.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm text-[#64635E]">
                Nenhuma fotografia de capa selecionada
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#4A6B8A] font-medium">
                {PROPERTY_TYPE_LABELS[data.property_type]} ·{" "}
                {PURPOSE_NOUN_LABELS[data.purpose]} ·{" "}
                {data.code || "Código automático"}
              </p>
              <h4 className="font-serif text-3xl text-[#1E3A5F] mt-1">
                {data.title || "Título do imóvel"}
              </h4>
              <p className="text-sm text-[#64635E] mt-1">
                {data.neighborhood || "Bairro"}, {data.city} – {data.state}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="font-serif text-3xl text-[#23262B]">
                {numericPrice > 0 ? formatCurrencyBRL(numericPrice) : "Sob consulta"}
              </p>
              {data.purpose === "locacao" && numericPrice > 0 && (
                <p className="text-xs text-[#64635E]">por mês</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-white border border-[#E2DBD0] rounded p-4 text-center">
            <div>
              <p className="text-[11px] uppercase text-[#64635E]">Área Total</p>
              <p className="text-sm font-medium mt-0.5">
                {data.total_area ? formatAreaSqm(Number(data.total_area)) : "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-[#64635E]">Construída</p>
              <p className="text-sm font-medium mt-0.5">
                {data.built_area ? formatAreaSqm(Number(data.built_area)) : "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-[#64635E]">Quartos</p>
              <p className="text-sm font-medium mt-0.5">{data.bedrooms}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-[#64635E]">Suítes</p>
              <p className="text-sm font-medium mt-0.5">{data.suites}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-[#64635E]">Vagas</p>
              <p className="text-sm font-medium mt-0.5">{data.parking_spaces}</p>
            </div>
          </div>

          <div>
            <h5 className="font-serif text-xl text-[#1E3A5F] mb-2">
              Descrição
            </h5>
            <p className="text-sm text-[#23262B] whitespace-pre-line leading-relaxed">
              {data.description || "Nenhuma descrição informada."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
