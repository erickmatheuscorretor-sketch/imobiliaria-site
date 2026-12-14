import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { CatalogFilterBar } from "@/components/public/CatalogFilterBar";
import { ConsentAndTracking } from "@/components/public/ConsentAndTracking";
import { FloatingWhatsAppButton } from "@/components/public/FloatingWhatsAppButton";
import { PropertyCard } from "@/components/public/PropertyCard";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { WhatsAppActionLink } from "@/components/public/WhatsAppActionLink";
import { BRAND } from "@/lib/constants";
import {
  getPublicNeighborhoods,
  searchPublicProperties,
} from "@/lib/properties-service";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import type { PropertyPurpose, PropertyType } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catálogo de Imóveis em Presidente Prudente",
  description:
    "Pesquise casas, apartamentos, condomínios fechados, terrenos e imóveis comerciais em Presidente Prudente – SP com atendimento personalizado.",
};

interface CatalogPageProps {
  searchParams: Promise<{
    finalidade?: string;
    tipo?: string;
    bairro?: string;
    min?: string;
    max?: string;
    quartos?: string;
    codigo?: string;
    luxo?: string;
    ordem?: string;
    pagina?: string;
  }>;
}

const VALID_TYPES = new Set<string>([
  "casa",
  "apartamento",
  "condominio_fechado",
  "terreno",
  "comercial",
  "luxo",
]);

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;

  const purpose: PropertyPurpose | undefined =
    params.finalidade === "venda" || params.finalidade === "locacao"
      ? params.finalidade
      : undefined;

  const propertyType: PropertyType | undefined =
    params.tipo && VALID_TYPES.has(params.tipo)
      ? (params.tipo as PropertyType)
      : undefined;

  const minPrice = params.min ? Number(params.min) : undefined;
  const maxPrice = params.max ? Number(params.max) : undefined;
  const bedrooms = params.quartos ? Number(params.quartos) : undefined;
  const page = params.pagina ? Math.max(1, Number(params.pagina)) : 1;
  const sort =
    params.ordem === "price_asc" || params.ordem === "price_desc"
      ? params.ordem
      : "recent";

  const [{ items, total, pageSize }, neighborhoods] = await Promise.all([
    searchPublicProperties({
      purpose,
      property_type: propertyType,
      neighborhood: params.bairro,
      min_price: Number.isFinite(minPrice) ? minPrice : undefined,
      max_price: Number.isFinite(maxPrice) ? maxPrice : undefined,
      bedrooms: Number.isFinite(bedrooms) ? bedrooms : undefined,
      code: params.codigo,
      luxury: params.luxo === "true",
      sort,
      page,
      pageSize: 12,
    }),
    getPublicNeighborhoods(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const waHref = buildGeneralWhatsAppUrl();

  function buildPageHref(nextPage: number) {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && k !== "pagina") next.set(k, v);
    });
    next.set("pagina", String(nextPage));
    return `/imoveis?${next.toString()}`;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      <SiteHeader />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
              {BRAND.name} · {BRAND.city}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#1E3A5F]">
              Catálogo de Imóveis
            </h1>
            <p className="text-sm sm:text-base text-[#64635E] max-w-2xl">
              Propriedades disponíveis para compra e locação em Presidente
              Prudente e região, selecionadas com critérios rigorosos de
              localização e qualidade construtiva.
            </p>
          </div>

          <CatalogFilterBar
            neighborhoods={neighborhoods}
            initialValues={params}
          />

          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#64635E]">
            <span>
              {total === 0
                ? "Nenhum imóvel encontrado"
                : total === 1
                  ? "1 imóvel disponível"
                  : `${total} imóveis disponíveis`}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="bg-white border border-[#E2DBD0] rounded-sm p-10 sm:p-14 text-center space-y-4">
              <h2 className="font-serif text-3xl text-[#1E3A5F]">
                Nenhum imóvel encontrado para os filtros informados
              </h2>
              <p className="text-sm text-[#64635E] max-w-xl mx-auto leading-relaxed">
                Experimente ampliar a faixa de valor ou limpar os filtros. Caso
                deseje uma busca sob encomenda em Presidente Prudente, fale
                diretamente com {BRAND.brokerName}.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/imoveis"
                  className="px-5 py-3 rounded-sm border border-[#E2DBD0] text-xs uppercase tracking-[0.14em] text-[#1E3A5F] hover:bg-[#FAF8F4]"
                >
                  Ver catálogo completo
                </Link>
                <WhatsAppActionLink
                  href={waHref}
                  location="catalog_empty"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#1E3A5F] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#152842]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Conversar no WhatsApp</span>
                </WhatsAppActionLink>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {items.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Paginação do catálogo"
                  className="flex items-center justify-center gap-2 pt-6"
                >
                  {page > 1 && (
                    <Link
                      href={buildPageHref(page - 1)}
                      className="px-4 py-2 rounded-sm border border-[#E2DBD0] bg-white text-xs uppercase tracking-[0.14em] text-[#1E3A5F] hover:bg-[#F3EFE6]"
                    >
                      Anterior
                    </Link>
                  )}
                  <span className="px-4 py-2 text-xs text-[#64635E]">
                    Página {page} de {totalPages}
                  </span>
                  {page < totalPages && (
                    <Link
                      href={buildPageHref(page + 1)}
                      className="px-4 py-2 rounded-sm border border-[#E2DBD0] bg-white text-xs uppercase tracking-[0.14em] text-[#1E3A5F] hover:bg-[#F3EFE6]"
                    >
                      Próxima
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </main>

      <SiteFooter />
      <FloatingWhatsAppButton />
      <ConsentAndTracking />
    </div>
  );
}
