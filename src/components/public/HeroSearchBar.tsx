"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { PROPERTY_TYPE_LABELS } from "@/lib/constants";

interface HeroSearchBarProps {
  neighborhoods: string[];
}

export function HeroSearchBar({ neighborhoods }: HeroSearchBarProps) {
  const router = useRouter();
  const [purpose, setPurpose] = useState("venda");
  const [propertyType, setPropertyType] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [code, setCode] = useState("");
  const [showMore, setShowMore] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (purpose) params.set("finalidade", purpose);
    if (propertyType) params.set("tipo", propertyType);
    if (neighborhood.trim()) params.set("bairro", neighborhood.trim());
    if (minPrice.trim()) params.set("min", minPrice.trim());
    if (maxPrice.trim()) params.set("max", maxPrice.trim());
    if (bedrooms) params.set("quartos", bedrooms);
    if (code.trim()) params.set("codigo", code.trim());

    router.push(`/imoveis?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSearch}
      aria-label="Busca de imóveis"
      className="w-full max-w-5xl mx-auto bg-white/95 backdrop-blur-md border border-[#E2DBD0] rounded-2xl shadow-[0_24px_60px_rgba(21,40,66,0.22)] p-3 sm:p-4"
    >
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-3 items-end">
        {/* Finalidade */}
        <div className="lg:col-span-2">
          <label
            htmlFor="hero-purpose"
            className="block text-[10px] uppercase tracking-[0.16em] text-[#64635E] mb-1"
          >
            Finalidade
          </label>
          <select
            id="hero-purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full min-w-0 px-3 py-2.5 rounded-2xl border border-[#E2DBD0] bg-[#F4F1EA] text-base sm:text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
          >
            <option value="venda">Comprar</option>
            <option value="locacao">Alugar</option>
          </select>
        </div>

        {/* Tipo de imóvel */}
        <div className="lg:col-span-3">
          <label
            htmlFor="hero-type"
            className="block text-[10px] uppercase tracking-[0.16em] text-[#64635E] mb-1"
          >
            Tipo de imóvel
          </label>
          <select
            id="hero-type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="w-full min-w-0 px-3 py-2.5 rounded-2xl border border-[#E2DBD0] bg-[#F4F1EA] text-base sm:text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
          >
            <option value="">Todos os tipos</option>
            {Object.entries(PROPERTY_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Bairro */}
        <div className="lg:col-span-3">
          <label
            htmlFor="hero-neighborhood"
            className="block text-[10px] uppercase tracking-[0.16em] text-[#64635E] mb-1"
          >
            Bairro
          </label>
          <input
            id="hero-neighborhood"
            type="text"
            list="pp-neighborhoods"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            placeholder="Ex.: Parque do Povo"
            className="w-full min-w-0 px-3 py-2.5 rounded-2xl border border-[#E2DBD0] bg-[#F4F1EA] text-base sm:text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
          />
          {neighborhoods.length > 0 && (
            <datalist id="pp-neighborhoods">
              {neighborhoods.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          )}
        </div>

        {/* Valor máximo rápido */}
        <div className="lg:col-span-2">
          <label
            htmlFor="hero-max"
            className="block text-[10px] uppercase tracking-[0.16em] text-[#64635E] mb-1"
          >
            Valor máximo
          </label>
          <select
            id="hero-max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full min-w-0 px-3 py-2.5 rounded-2xl border border-[#E2DBD0] bg-[#F4F1EA] text-base sm:text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
          >
            <option value="">Sem limite</option>
            <option value="600000">Até R$ 600 mil</option>
            <option value="1000000">Até R$ 1 milhão</option>
            <option value="2000000">Até R$ 2 milhões</option>
            <option value="3500000">Até R$ 3,5 milhões</option>
            <option value="5000000">Até R$ 5 milhões</option>
          </select>
        </div>

        {/* Botão Buscar */}
        <div className="col-span-2 lg:col-span-2 flex gap-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#17344D] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#102238] transition-colors h-[46px]"
          >
            <Search className="w-4 h-4" />
            <span>Buscar</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMore((prev) => !prev)}
            aria-expanded={showMore}
            aria-label="Mais critérios de busca"
            title="Mais filtros (valor mínimo, dormitórios, código)"
            className={`px-3 rounded-2xl border transition-colors h-[46px] ${
              showMore
                ? "border-[#17344D] bg-[#17344D]/10 text-[#17344D]"
                : "border-[#E2DBD0] bg-[#F4F1EA] text-[#64635E] hover:text-[#17344D]"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Linha expansível com valor mínimo, dormitórios e código */}
      {showMore && (
        <div className="mt-3 pt-3 border-t border-[#EFEAE0] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="hero-min"
              className="block text-[10px] uppercase tracking-[0.16em] text-[#64635E] mb-1"
            >
              Valor mínimo (R$)
            </label>
            <input
              id="hero-min"
              type="number"
              min="0"
              step="50000"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Ex.: 800000"
              className="w-full min-w-0 px-3 py-2 rounded-2xl border border-[#E2DBD0] bg-[#F4F1EA] text-base sm:text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
            />
          </div>

          <div>
            <label
              htmlFor="hero-bedrooms"
              className="block text-[10px] uppercase tracking-[0.16em] text-[#64635E] mb-1"
            >
              Dormitórios (mínimo)
            </label>
            <select
              id="hero-bedrooms"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="w-full min-w-0 px-3 py-2 rounded-2xl border border-[#E2DBD0] bg-[#F4F1EA] text-base sm:text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
            >
              <option value="">Qualquer quantidade</option>
              <option value="1">1+ dormitório</option>
              <option value="2">2+ dormitórios</option>
              <option value="3">3+ dormitórios</option>
              <option value="4">4+ dormitórios</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="hero-code"
              className="block text-[10px] uppercase tracking-[0.16em] text-[#64635E] mb-1"
            >
              Código do imóvel
            </label>
            <input
              id="hero-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex.: EH-1001"
              className="w-full min-w-0 px-3 py-2 rounded-2xl border border-[#E2DBD0] bg-[#F4F1EA] text-sm font-mono text-[#23262B] focus:outline-none focus:border-[#17344D]"
            />
          </div>
        </div>
      )}
    </form>
  );
}
