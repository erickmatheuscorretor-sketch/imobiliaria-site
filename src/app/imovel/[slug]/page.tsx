import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  Check,
  MapPin,
  Maximize2,
  MessageCircle,
  Sofa,
  Sparkles,
} from "lucide-react";
import { ConsentAndTracking } from "@/components/public/ConsentAndTracking";
import { FloatingWhatsAppButton } from "@/components/public/FloatingWhatsAppButton";
import { LeadContactForm } from "@/components/public/LeadContactForm";
import { PropertyCard } from "@/components/public/PropertyCard";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { PropertyMapWrapper } from "@/components/public/PropertyMapWrapper";
import { PropertyViewTracker } from "@/components/public/PropertyViewTracker";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { WhatsAppActionLink } from "@/components/public/WhatsAppActionLink";
import {
  BRAND,
  PROPERTY_TYPE_LABELS,
  PURPOSE_NOUN_LABELS,
} from "@/lib/constants";
import { formatAreaSqm, formatCurrencyBRL } from "@/lib/format";
import {
  getPublicPropertyBySlug,
  getSimilarPublicProperties,
} from "@/lib/properties-service";
import { buildPropertyWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 60;

interface PropertyDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PropertyDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPublicPropertyBySlug(slug);

  if (!property) {
    return {
      title: "Imóvel não encontrado",
      robots: { index: false, follow: false },
    };
  }

  const cover =
    property.images.find((i) => i.is_primary)?.url || property.images[0]?.url;

  const title =
    property.seo_title?.trim() ||
    `${property.title} — ${property.neighborhood}, ${property.city}`;

  const description =
    property.seo_description?.trim() ||
    `${PROPERTY_TYPE_LABELS[property.property_type]} para ${PURPOSE_NOUN_LABELS[
      property.purpose
    ].toLowerCase()} em ${property.neighborhood}, ${property.city}. ${formatCurrencyBRL(
      property.price
    )}. Código ${property.code}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/imovel/${property.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/imovel/${property.slug}`,
      images: cover ? [{ url: cover, alt: property.title }] : undefined,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: PropertyDetailPageProps) {
  const { slug } = await params;
  const property = await getPublicPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const similarProperties = await getSimilarPublicProperties(property, 3);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  const pageUrl = `${siteUrl.replace(/\/$/, "")}/imovel/${property.slug}`;

  const whatsappPayload = {
    title: property.title,
    code: property.code,
    price: property.price,
    purpose: property.purpose,
    pageUrl,
  };

  const whatsappHref = buildPropertyWhatsAppUrl(whatsappPayload);

  const booleanDifferentials = [
    property.has_pool ? "Piscina" : null,
    property.has_barbecue ? "Churrasqueira" : null,
    property.has_gourmet_balcony ? "Varanda gourmet" : null,
    property.has_air_conditioning ? "Ar-condicionado" : null,
    property.is_furnished ? "Mobiliado" : null,
  ].filter((x): x is string => Boolean(x));

  const allFeatures = [
    ...booleanDifferentials,
    ...(property.extra_features ?? []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.description || property.title,
    url: pageUrl,
    image: property.images.map((img) => img.url).filter(Boolean),
    offers: {
      "@type": "Offer",
      price: property.price,
      priceCurrency: "BRL",
      availability: "https://schema.org/InStock",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: property.city,
      addressRegion: property.state,
      addressCountry: "BR",
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F1EA]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PropertyViewTracker
        slug={property.slug}
        code={property.code}
        title={property.title}
        price={property.price}
      />

      <SiteHeader />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/imoveis"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#4A6B8A] hover:text-[#17344D]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao catálogo</span>
            </Link>
            <span className="text-xs font-mono uppercase tracking-wider text-[#64635E]">
              Código {property.code}
            </span>
          </div>

          {/* Galeria de Fotografias */}
          <PropertyGallery
            images={property.images}
            propertyTitle={property.title}
          />

          {/* Conteúdo Editorial + Painel Lateral de Contato */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Coluna Principal */}
            <div className="lg:col-span-8 space-y-10">
              {/* Cabeçalho do Imóvel */}
              <div className="space-y-4 p-6 sm:p-8 rounded-2xl bg-[#102238] text-white shadow-lg">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-xl bg-[#17344D] text-white text-[11px] uppercase tracking-[0.16em] font-medium">
                    {PURPOSE_NOUN_LABELS[property.purpose]}
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-[#EAE4D9] border border-[#E2DBD0] text-[#17344D] text-[11px] uppercase tracking-[0.16em] font-medium">
                    {PROPERTY_TYPE_LABELS[property.property_type]}
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-white border border-[#E2DBD0] text-white/80 text-[11px] font-mono">
                    {property.code}
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-5xl text-white leading-tight">
                  {property.title}
                </h1>

                <p className="flex items-center gap-2 text-base text-white/80">
                  <MapPin className="w-4 h-4 text-[#B89B6A] shrink-0" />
                  <span>
                    {property.neighborhood}, {property.city} – {property.state}
                  </span>
                </p>
              </div>

              {/* Especificações Principais */}
              <section aria-label="Especificações do imóvel">
                <h2 className="font-serif text-2xl text-[#17344D] mb-5">
                  Ficha Técnica
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {[
                    {
                      icon: Maximize2,
                      label: "Área total",
                      value: property.total_area
                        ? formatAreaSqm(property.total_area)
                        : "—",
                    },
                    {
                      icon: Maximize2,
                      label: "Área construída",
                      value: property.built_area
                        ? formatAreaSqm(property.built_area)
                        : "—",
                    },
                    {
                      icon: BedDouble,
                      label: "Quartos",
                      value: String(property.bedrooms),
                    },
                    {
                      icon: Sparkles,
                      label: "Suítes",
                      value: String(property.suites),
                    },
                    {
                      icon: Bath,
                      label: "Banheiros",
                      value: String(property.bathrooms),
                    },
                    {
                      icon: Car,
                      label: "Vagas de garagem",
                      value: String(property.parking_spaces),
                    },
                    {
                      icon: Sofa,
                      label: "Salas",
                      value: String(property.living_rooms),
                    },
                  ].map((spec) => {
                    const Icon = spec.icon;
                    return (
                      <div
                        key={spec.label}
                        className="bg-white border border-[#E2DBD0] rounded-xl p-4 space-y-1.5"
                      >
                        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#64635E]">
                          <Icon className="w-3.5 h-3.5 text-[#4A6B8A]" />
                          <span>{spec.label}</span>
                        </div>
                        <p className="font-serif text-2xl text-[#17344D]">
                          {spec.value}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Descrição Completa */}
              {property.description && (
                <section className="space-y-4">
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#17344D]">
                    Sobre o Imóvel
                  </h2>
                  <div className="bg-white border border-[#E2DBD0] rounded-xl p-6 sm:p-8 text-base text-[#23262B] leading-relaxed whitespace-pre-line">
                    {property.description}
                  </div>
                </section>
              )}

              {/* Diferenciais e Características Adicionais */}
              {allFeatures.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#17344D]">
                    Diferenciais e Comodidades
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {allFeatures.map((feat) => (
                      <div
                        key={feat}
                        className="flex items-center gap-2.5 bg-white border border-[#E2DBD0] rounded-xl px-4 py-3 text-sm text-[#23262B]"
                      >
                        <Check className="w-4 h-4 text-[#B89B6A] shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Mapa Individual */}
              <section className="space-y-4">
                <h2 className="font-serif text-2xl sm:text-3xl text-[#17344D]">
                  Localização
                </h2>
                <PropertyMapWrapper
                  latitude={property.public_latitude}
                  longitude={property.public_longitude}
                  precision={property.location_precision}
                  neighborhood={property.neighborhood}
                  city={property.city}
                  title={property.title}
                />
              </section>
            </div>

            {/* Coluna Lateral: Preço, WhatsApp e Formulário */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="bg-white border border-[#E2DBD0] rounded-xl p-6 sm:p-7 space-y-5 shadow-lg">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#B89B6A] font-medium">
                    Investimento ({PURPOSE_NOUN_LABELS[property.purpose]})
                  </p>
                  <p className="font-serif text-5xl text-[#17344D] mt-1 font-semibold">
                    {formatCurrencyBRL(property.price)}
                  </p>
                  {property.purpose === "locacao" && (
                    <p className="text-xs text-[#64635E]">por mês</p>
                  )}
                </div>

                {(property.condo_fee != null || property.iptu != null) && (
                  <div className="pt-4 border-t border-[#EFEAE0] space-y-2 text-sm">
                    {property.condo_fee != null && (
                      <div className="flex items-center justify-between">
                        <span className="text-[#64635E]">Condomínio</span>
                        <span className="font-medium text-[#23262B]">
                          {formatCurrencyBRL(property.condo_fee)}
                        </span>
                      </div>
                    )}
                    {property.iptu != null && (
                      <div className="flex items-center justify-between">
                        <span className="text-[#64635E]">IPTU</span>
                        <span className="font-medium text-[#23262B]">
                          {formatCurrencyBRL(property.iptu)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <WhatsAppActionLink
                  href={whatsappHref}
                  location="property_detail_primary"
                  propertyCode={property.code}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#17344D] hover:bg-[#102238] text-white text-xs uppercase tracking-[0.16em] font-medium transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Tenho interesse neste imóvel</span>
                </WhatsAppActionLink>

                <div className="pt-2 border-t border-[#EFEAE0] text-xs text-[#64635E] space-y-1">
                  <p className="font-medium text-[#23262B]">
                    {BRAND.name} · {BRAND.creci}
                  </p>
                  <p>
                    Atendimento direto com {BRAND.brokerName} em {BRAND.city}.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E2DBD0] rounded-xl p-6 sm:p-7 space-y-4">
                <div>
                  <h2 className="font-serif text-2xl text-[#17344D]">
                    Agendar visita ou solicitar dossiê
                  </h2>
                  <p className="text-xs text-[#64635E] mt-1">
                    Envie seus dados para atendimento reservado sobre o imóvel{" "}
                    <strong>{property.code}</strong>.
                  </p>
                </div>

                <LeadContactForm
                  propertyId={property.id}
                  propertyTitle={property.title}
                  propertyCode={property.code}
                />
              </div>
            </aside>
          </div>

          {/* Imóveis Semelhantes */}
          {similarProperties.length > 0 && (
            <section className="pt-12 border-t border-[#E2DBD0] space-y-8">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
                  Curadoria Relacionada
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#17344D] mt-1">
                  Imóveis Semelhantes
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {similarProperties.map((item) => (
                  <PropertyCard key={item.id} property={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <SiteFooter />
      <FloatingWhatsAppButton property={whatsappPayload} />
      <ConsentAndTracking />
    </div>
  );
}
