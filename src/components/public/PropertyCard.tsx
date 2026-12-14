import Link from "next/link";
import { BedDouble, Car, Maximize2, MapPin, Sparkles } from "lucide-react";
import { PROPERTY_TYPE_LABELS, PURPOSE_NOUN_LABELS } from "@/lib/constants";
import { formatAreaSqm, formatCurrencyBRL } from "@/lib/format";
import type { PropertyWithImages } from "@/types/database";

interface PropertyCardProps {
  property: PropertyWithImages;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const cover =
    property.images.find((img) => img.is_primary) || property.images[0];
  const areaValue = property.built_area ?? property.total_area;

  return (
    <article className="group bg-white border border-[#E2DBD0] rounded-sm overflow-hidden flex flex-col transition-all duration-500 hover:border-[#B89B6A]/70 hover:shadow-[0_18px_40px_rgba(30,58,95,0.08)]">
      <Link
        href={`/imovel/${property.slug}`}
        className="relative aspect-[16/10] bg-[#EAE3D5] overflow-hidden block"
      >
        {cover?.url ? (
          <img
            src={cover.url}
            alt={cover.alt_text || property.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.16em] text-[#64635E]">
            Fotografia em atualização
          </div>
        )}

        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-sm bg-[#152842]/85 backdrop-blur-xs text-white text-[11px] uppercase tracking-[0.14em] font-medium">
            {PURPOSE_NOUN_LABELS[property.purpose]}
          </span>
          {property.featured && (
            <span className="px-2.5 py-1 rounded-sm bg-[#B89B6A] text-white text-[11px] uppercase tracking-[0.14em] font-medium">
              Destaque
            </span>
          )}
        </div>

        <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-sm bg-black/55 text-white/90 text-[10px] font-mono tracking-wider">
          {property.code}
        </span>
      </Link>

      <div className="p-6 flex flex-col flex-1 justify-between space-y-5">
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#4A6B8A] font-medium">
            {PROPERTY_TYPE_LABELS[property.property_type]}
          </p>

          <Link href={`/imovel/${property.slug}`} className="block">
            <h3 className="font-serif text-2xl text-[#1E3A5F] leading-snug group-hover:text-[#4A6B8A] transition-colors line-clamp-2">
              {property.title}
            </h3>
          </Link>

          <p className="flex items-center gap-1.5 text-sm text-[#64635E]">
            <MapPin className="w-3.5 h-3.5 text-[#B89B6A] shrink-0" />
            <span className="truncate">
              {property.neighborhood} · {property.city}
            </span>
          </p>
        </div>

        <div className="space-y-4">
          {/* Ficha técnica enxuta */}
          <div className="grid grid-cols-4 gap-2 pt-4 border-t border-[#EFEAE0] text-xs text-[#64635E]">
            <div className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-1 text-[#23262B] font-medium">
                <Maximize2 className="w-3.5 h-3.5 text-[#4A6B8A]" />
                {areaValue ? formatAreaSqm(areaValue) : "—"}
              </span>
              <span className="text-[10px] uppercase tracking-wider">Área</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-1 text-[#23262B] font-medium">
                <BedDouble className="w-3.5 h-3.5 text-[#4A6B8A]" />
                {property.bedrooms}
              </span>
              <span className="text-[10px] uppercase tracking-wider">
                Quartos
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-1 text-[#23262B] font-medium">
                <Sparkles className="w-3.5 h-3.5 text-[#4A6B8A]" />
                {property.suites}
              </span>
              <span className="text-[10px] uppercase tracking-wider">
                Suítes
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="inline-flex items-center gap-1 text-[#23262B] font-medium">
                <Car className="w-3.5 h-3.5 text-[#4A6B8A]" />
                {property.parking_spaces}
              </span>
              <span className="text-[10px] uppercase tracking-wider">Vagas</span>
            </div>
          </div>

          {/* Preço e CTA */}
          <div className="pt-3 border-t border-[#EFEAE0] flex items-center justify-between gap-3">
            <div>
              <p className="font-serif text-2xl font-semibold text-[#1E3A5F]">
                {formatCurrencyBRL(property.price)}
              </p>
              {property.purpose === "locacao" && (
                <p className="text-[11px] text-[#64635E]">mensais</p>
              )}
            </div>

            <Link
              href={`/imovel/${property.slug}`}
              className="px-4 py-2.5 rounded-sm bg-[#1E3A5F] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#152842] transition-colors whitespace-nowrap"
            >
              Ver detalhes
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
