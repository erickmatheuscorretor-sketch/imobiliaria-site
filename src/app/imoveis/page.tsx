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
  title: "Imóveis à Venda em Presidente Prudente | Erick Hossotani",
  description:
    "Encontre casas, apartamentos, terrenos e imóveis de alto padrão à venda ou para alugar em Presidente Prudente - SP. Confira oportunidades e fale com Erick Hossotani, corretor CRECI 329556-F.",
  alternates: {
    canonical: "https://www.hossotaniimoveis.com.br/imoveis",
  },
  openGraph: {
    title: "Imóveis à Venda em Presidente Prudente | Erick Hossotani",
    description:
      "Casas, apartamentos, terrenos e imóveis de alto padrão em Presidente Prudente. Encontre seu próximo imóvel.",
    url: "https://www.hossotaniimoveis.com.br/imoveis",
    type: "website",
  },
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
    <div className="min-h-screen flex flex-col bg-[#F8F8F6]">
      <SiteHeader />

      <main className="flex-1 pt-16 sm:pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
          <div className="catalog-intro -mx-4 sm:mx-0 px-5 sm:px-10 py-7 sm:py-12">
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.16em] text-[#D5C3A1]">{BRAND.city} · Curadoria imobiliária</p>
            <h1 className="font-serif text-4xl sm:text-6xl text-white mt-2">Encontre seu imóvel</h1>
            <p className="text-sm sm:text-base text-white/85 mt-2 max-w-xl">Propriedades selecionadas para comprar ou alugar.</p>
          </div>

          <CatalogFilterBar
            neighborhoods={neighborhoods}
            key={JSON.stringify(params)}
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
            <div className="bg-white border border-[#E2DBD0] rounded-xl p-10 sm:p-14 text-center space-y-4">
              <h2 className="font-serif text-3xl text-[#17344D]">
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
                  className="px-5 py-3 rounded-xl border border-[#E2DBD0] text-xs uppercase tracking-[0.14em] text-[#17344D] hover:bg-[#F4F1EA]"
                >
                  Ver catálogo completo
                </Link>
                <WhatsAppActionLink
                  href={waHref}
                  location="catalog_empty"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#17344D] text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#102238]"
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
                      className="px-4 py-2 rounded-xl border border-[#E2DBD0] bg-white text-xs uppercase tracking-[0.14em] text-[#17344D] hover:bg-[#EAE4D9]"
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
                      className="px-4 py-2 rounded-xl border border-[#E2DBD0] bg-white text-xs uppercase tracking-[0.14em] text-[#17344D] hover:bg-[#EAE4D9]"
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
