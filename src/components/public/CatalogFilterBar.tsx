"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { PROPERTY_TYPE_LABELS } from "@/lib/constants";

interface CatalogFilterBarProps {
  neighborhoods: string[];
  initialValues: {
    finalidade?: string;
    tipo?: string;
    bairro?: string;
    min?: string;
    max?: string;
    quartos?: string;
    codigo?: string;
    luxo?: string;
    ordem?: string;
  };
}

export function CatalogFilterBar({
  neighborhoods,
  initialValues,
}: CatalogFilterBarProps) {
  const router = useRouter();
  const [purpose, setPurpose] = useState(initialValues.finalidade ?? "");
  const [propertyType, setPropertyType] = useState(initialValues.tipo ?? "");
  const [neighborhood, setNeighborhood] = useState(initialValues.bairro ?? "");
  const [minPrice, setMinPrice] = useState(initialValues.min ?? "");
  const [maxPrice, setMaxPrice] = useState(initialValues.max ?? "");
  const [bedrooms, setBedrooms] = useState(initialValues.quartos ?? "");
  const [code, setCode] = useState(initialValues.codigo ?? "");
  const [luxury, setLuxury] = useState(initialValues.luxo === "true");
  const [sort, setSort] = useState(initialValues.ordem ?? "recent");

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (purpose) params.set("finalidade", purpose);
    if (propertyType) params.set("tipo", propertyType);
    if (neighborhood.trim()) params.set("bairro", neighborhood.trim());
    if (minPrice.trim()) params.set("min", minPrice.trim());
    if (maxPrice.trim()) params.set("max", maxPrice.trim());
    if (bedrooms) params.set("quartos", bedrooms);
    if (code.trim()) params.set("codigo", code.trim());
    if (luxury) params.set("luxo", "true");
    if (sort && sort !== "recent") params.set("ordem", sort);

    router.push(`/imoveis?${params.toString()}`);
  }

  function handleReset() {
    setPurpose("");
    setPropertyType("");
    setNeighborhood("");
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
    setCode("");
    setLuxury(false);
    setSort("recent");
    router.push("/imoveis");
  }

  return (
    <form
      onSubmit={applyFilters}
      aria-label="Filtros avançados de imóveis"
      className="bg-white border border-[#E2DBD0] rounded-sm p-5 sm:p-6 space-y-4 shadow-xs"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5">
            Finalidade
          </label>
          <select
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full px-3 py-2.5 rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
          >
            <option value="">Comprar ou Alugar</option>
            <option value="venda">Comprar</option>
            <option value="locacao">Alugar</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5">
            Tipo de imóvel
          </label>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="w-full px-3 py-2.5 rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
          >
            <option value="">Todos os tipos</option>
            {Object.entries(PROPERTY_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5">
            Bairro
          </label>
          <input
            type="text"
            list="catalog-neighborhoods"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            placeholder="Todos os bairros"
            className="w-full px-3 py-2.5 rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
          />
          {neighborhoods.length > 0 && (
            <datalist id="catalog-neighborhoods">
              {neighborhoods.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          )}
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5">
            Dormitórios
          </label>
          <select
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            className="w-full px-3 py-2.5 rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
          >
            <option value="">Qualquer quantidade</option>
            <option value="1">1+ dormitório</option>
            <option value="2">2+ dormitórios</option>
            <option value="3">3+ dormitórios</option>
            <option value="4">4+ dormitórios</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5">
            Valor mínimo (R$)
          </label>
          <input
            type="number"
            min="0"
            step="50000"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Ex.: 500000"
            className="w-full px-3 py-2.5 rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5">
            Valor máximo (R$)
          </label>
          <input
            type="number"
            min="0"
            step="50000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Ex.: 3000000"
            className="w-full px-3 py-2.5 rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5">
            Código do imóvel
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Ex.: EH-1001"
            className="w-full px-3 py-2.5 rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] text-sm font-mono"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5">
            Ordenação
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full px-3 py-2.5 rounded-sm border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
          >
            <option value="recent">Mais recentes</option>
            <option value="price_asc">Menor valor</option>
            <option value="price_desc">Maior valor</option>
          </select>
        </div>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#EFEAE0]">
        <label className="inline-flex items-center gap-2 text-sm text-[#23262B] cursor-pointer">
          <input
            type="checkbox"
            checked={luxury}
            onChange={(e) => setLuxury(e.target.checked)}
            className="w-4 h-4 accent-[#1E3A5F]"
          />
          <span>Apenas imóveis de luxo / acima de R$ 1 milhão</span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#E2DBD0] text-xs uppercase tracking-[0.14em] text-[#64635E] hover:text-[#1E3A5F]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpar</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-sm bg-[#1E3A5F] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#152842] transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Aplicar filtros</span>
          </button>
        </div>
      </div>
    </form>
  );
}
