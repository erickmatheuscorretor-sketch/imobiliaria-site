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
  Tag,
} from "lucide-react";
import { ConsentAndTracking } from "@/components/public/ConsentAndTracking";
import { FloatingWhatsAppButton } from "@/components/public/FloatingWhatsAppButton";
import { LeadContactForm } from "@/components/public/LeadContactForm";
import { PropertyCard } from "@/components/public/PropertyCard";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { PropertyMapWrapper } from "@/components/public/PropertyMapWrapper";
import { PropertyViewTracker } from "@/components/public/PropertyViewTracker";
import { PropertyShare } from "@/components/public/PropertyShare";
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
    <div className="min-h-screen flex flex-col bg-[#F5F3EF]">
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

      <main className="flex-1 pt-24 sm:pt-28 pb-32 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start font-sans text-[#172B40]">
            <div className="lg:col-span-8 space-y-5 min-w-0">
              <section className="rounded-[24px] bg-white border border-[#E6E0D7] p-5 sm:p-8 space-y-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex rounded-full bg-[#F4EBDD] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#805B27]">{PURPOSE_NOUN_LABELS[property.purpose]} · {PROPERTY_TYPE_LABELS[property.property_type]}</p>
                    <p className="text-4xl sm:text-5xl font-bold tracking-tight mt-3 text-[#102238]">{formatCurrencyBRL(property.price)}{property.purpose === "locacao" && <span className="text-base font-normal"> / mês</span>}</p>
                  </div>
                  <PropertyShare title={property.title} />
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#536579]">
                  {property.condo_fee != null && <span>Condomínio: {formatCurrencyBRL(property.condo_fee)}</span>}
                  {property.iptu != null && <span>IPTU: {formatCurrencyBRL(property.iptu)}</span>}
                </div>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">{property.title}</h1>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <MapPin className="w-5 h-5 text-[#536579]" />
                  <span>{property.neighborhood}, {property.city} – {property.state}</span>
                  <a href="#localizacao" className="underline font-medium">Ver localização</a>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-[#E6E0D7] pt-5">
                  {[
                    { icon: BedDouble, label: `${property.bedrooms} quartos${property.suites ? ` (${property.suites} suíte(s))` : ""}`, show: property.bedrooms != null },
                    { icon: Bath, label: `${property.bathrooms} banheiro(s)`, show: property.bathrooms != null },
                    { icon: Car, label: `${property.parking_spaces} vaga(s)`, show: property.parking_spaces != null },
                    { icon: Maximize2, label: `${formatAreaSqm(property.total_area)} total`, show: Boolean(property.total_area) },
                    { icon: Maximize2, label: `${formatAreaSqm(property.built_area)} construída`, show: Boolean(property.built_area) },
                    { icon: Sofa, label: `${property.living_rooms} sala(s)`, show: Boolean(property.living_rooms) },
                    { icon: Tag, label: `${formatCurrencyBRL(Number(property.price) / Number(property.total_area))}/m² total`, show: property.purpose === "venda" && Number(property.total_area) > 0 && Number(property.price) > 0 },
                  ].filter(spec => spec.show).map(({icon: Icon, label}) => (
                    <span key={label} className="flex flex-col items-start gap-2 rounded-2xl border border-[#E6E0D7] bg-[#FAF9F6] px-3 py-4 text-sm font-medium"><Icon className="w-5 h-5 shrink-0 text-[#9B753D]" />{label}</span>
                  ))}
                </div>
              </section>
              {allFeatures.length > 0 && <section className="rounded-[24px] bg-white border border-[#E6E0D7] p-5 sm:p-8 space-y-4">
                <h2 className="text-lg font-bold">Características e comodidades</h2>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {Array.from(new Set(allFeatures)).map(feat => <div key={feat} className="flex items-center gap-2 rounded-xl bg-[#FAF9F6] p-3"><Check className="w-4 h-4 text-[#9B753D] shrink-0" />{feat}</div>)}
                </div>
              </section>}
              {property.description && <section className="rounded-[24px] bg-white border border-[#E6E0D7] p-5 sm:p-8 space-y-3">
                <h2 className="text-xl font-bold">Descrição</h2>
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#34475B]">{property.description}</p>
              </section>}
              <section id="localizacao" className="scroll-mt-28 rounded-[24px] bg-white border border-[#E6E0D7] p-5 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold">Localização</h2>
                <PropertyMapWrapper latitude={property.public_latitude} longitude={property.public_longitude} precision={property.location_precision} neighborhood={property.neighborhood} city={property.city} title={property.title} />
              </section>
            </div>
            <aside className="lg:col-span-4 lg:sticky lg:top-28 min-w-0">
              <div className="bg-[#F3F5F7] border border-[#CCD5DF] rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-[#102238] text-white p-5 flex items-center gap-3">
                  <div className="rounded-xl border border-[#B89B6A] text-[#D6BB89] w-12 h-12 flex items-center justify-center font-semibold shrink-0">EH</div>
                  <div><p className="font-semibold">{BRAND.brokerName}</p><p className="text-xs text-white/80">{BRAND.creci} · Atendimento direto</p></div>
                </div>
                <div className="p-5 space-y-4">
                  <h2 className="text-lg font-bold">Fale com o corretor</h2>
                  <LeadContactForm propertyId={property.id} propertyTitle={property.title} propertyCode={property.code} defaultMessage="Olá, gostaria de mais informações sobre este imóvel." />
                  <div className="flex items-center gap-3 text-xs text-[#536579]"><span className="h-px bg-[#CCD5DF] flex-1" />ou<span className="h-px bg-[#CCD5DF] flex-1" /></div>
                  <WhatsAppActionLink href={whatsappHref} location="property_detail_primary" propertyCode={property.code} className="w-full flex items-center justify-center gap-2 rounded-full bg-[#16834B] hover:bg-[#12683D] text-white font-semibold py-3"><MessageCircle className="w-5 h-5" /> WhatsApp</WhatsAppActionLink>
                </div>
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
      <div className="hidden lg:block"><FloatingWhatsAppButton property={whatsappPayload} /></div>
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#102238] text-white border-t border-white/10 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] shadow-xl flex items-center gap-3">
        <div className="min-w-0 flex-1"><p className="text-[11px] text-white/70">{property.purpose === "locacao" ? "Valor mensal" : "Valor do imóvel"}</p><p className="text-lg font-semibold tracking-tight">{formatCurrencyBRL(property.price)}</p></div>
        <WhatsAppActionLink href={whatsappHref} location="property_detail_mobile" propertyCode={property.code} className="flex items-center justify-center gap-2 rounded-xl bg-[#D6B477] text-[#102238] px-4 py-3 text-sm font-bold"><MessageCircle className="w-5 h-5" /> Agendar visita</WhatsAppActionLink>
      </div>
      <ConsentAndTracking />
    </div>
  );
}
