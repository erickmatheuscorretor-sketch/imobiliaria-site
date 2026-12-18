import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  Check,
  Compass,
  FileCheck2,
  Home,
  Instagram,
  KeyRound,
  Landmark,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Trees,
} from "lucide-react";
import { ConsentAndTracking } from "@/components/public/ConsentAndTracking";
import { FloatingWhatsAppButton } from "@/components/public/FloatingWhatsAppButton";
import { HeroSearchBar } from "@/components/public/HeroSearchBar";
import { LeadContactForm } from "@/components/public/LeadContactForm";
import { PropertyCard } from "@/components/public/PropertyCard";
import { Reveal } from "@/components/public/Reveal";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { WhatsAppActionLink } from "@/components/public/WhatsAppActionLink";
import { BRAND, CATEGORIES_LIST } from "@/lib/constants";
import {
  getFeaturedPublicProperties, getPublicNeighborhoods,
} from "@/lib/properties-service";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Imóveis em Presidente Prudente | Hossotani Imóveis",
  description:
    "Encontre casas, apartamentos, terrenos e imóveis de médio e alto padrão em Presidente Prudente - SP. Atendimento personalizado com Erick Hossotani, corretor CRECI 329556-F.",
  alternates: {
    canonical: "https://www.hossotaniimoveis.com.br",
  },
  openGraph: {
    title: "Hossotani Imóveis | Imóveis em Presidente Prudente",
    description:
      "Casas, apartamentos, terrenos e imóveis de alto padrão em Presidente Prudente. Conheça as oportunidades e fale com nosso corretor.",
    url: "https://www.hossotaniimoveis.com.br",
    siteName: "Hossotani Imóveis",
    locale: "pt_BR",
    type: "website",
  },
};


const CATEGORY_ICONS = {
  casa: Home,
  apartamento: Building2,
  condominio_fechado: ShieldCheck,
  terreno: Trees,
  comercial: Landmark,
  luxo: Sparkles,
};

export default async function HomePage() {
  const [featuredProperties, neighborhoods] = await Promise.all([getFeaturedPublicProperties(8), getPublicNeighborhoods()]);

  const generalWaUrl = buildGeneralWhatsAppUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: BRAND.name,
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.hossotaniimoveis.com.br",
    telephone: `+${BRAND.whatsappNumber}`,
    areaServed: {
      "@type": "City",
      name: "Presidente Prudente",
      addressRegion: "SP",
      addressCountry: "BR",
    },
    sameAs: [BRAND.instagramUrl],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader transparentOverHero />

      <main className="flex-1">
        <section className="eh-hero">
          <div className="eh-hero-inner">
            <div className="eh-hero-copy">
              <p className="eh-eyebrow">Presidente Prudente e região</p>
              <h1>Encontre o imóvel ideal para a sua <span>próxima conquista.</span></h1>
              <p className="eh-intro">Casas, apartamentos e imóveis de alto padrão com atendimento personalizado e segurança do início ao fim.</p>
              <div className="eh-hero-actions">
                <Link href="#destaques" className="eh-gold"><Search size={19}/> Buscar imóveis</Link>
                <WhatsAppActionLink href={generalWaUrl} location="hero" className="eh-outline"><MessageCircle size={19}/> Agendar uma visita</WhatsAppActionLink>
              </div>
            </div>
            <HeroSearchBar neighborhoods={neighborhoods}/>
          </div>
        </section>
        <section id="destaques" className="eh-listings">
          <div className="eh-section-head">
            <div><p className="eh-kicker">Imóveis em destaque</p><h2>Oportunidades selecionadas<br className="hidden sm:block"/> para você</h2></div>
            <Link href="/imoveis" className="eh-all">Ver todos os imóveis <ArrowRight size={20}/></Link>
          </div>
          {featuredProperties.length ? <div className="eh-property-grid">{featuredProperties.map(property => <PropertyCard key={property.id} property={property}/>)}</div> : <div className="py-8 text-slate-600">Novos imóveis em breve. <Link href="/imoveis" className="underline">Consultar catálogo</Link></div>}
        </section>
        {/* 2. FAIXA DE DIFERENCIAIS */}
        <section className="bg-[#102238] border-b border-[#B89B6A]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: Compass,
                  title: "Imóveis para seu perfil",
                  text: "Ajudo você a encontrar opções que façam sentido para sua rotina e seu orçamento.",
                },
                {
                  icon: ShieldCheck,
                  title: "Fale direto comigo",
                  text: "Você conversa com o corretor responsável, sem intermediários.",
                },
                {
                  icon: MapPin,
                  title: "Conheça a região",
                  text: "Conheça bairros e condomínios de Presidente Prudente e região.",
                },
                {
                  icon: FileCheck2,
                  title: "Apoio na negociação",
                  text: "Acompanho você da primeira visita à conferência dos documentos.",
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 0.08}>
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-2xl border border-[#B89B6A]/40 bg-white/5 flex items-center justify-center shrink-0 text-[#D5C3A1]">
                        <Icon className="w-5 h-5 stroke-[1.5]" />
                      </div>
                      <div>
                        <h2 className="font-serif text-lg text-white">
                          {item.title}
                        </h2>
                        <p className="text-sm text-white/80 mt-1 leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. SEÇÃO EDITORIAL (2 COLUNAS) */}
        <section className="py-12 sm:py-28 bg-[#F4F5F7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 lg:gap-16 items-center">
              <Reveal className="lg:col-span-5 space-y-6">
                <p className="text-sm text-[#4A6B8A] font-semibold">
                  Como posso ajudar
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl text-[#17344D] leading-[1.12]">
                  Comprar um imóvel pode ser mais simples.
                </h2>
                <p className="text-base text-[#64635E] leading-relaxed">
                  Quero entender o que você procura, apresentar boas opções e ajudar você a tomar uma decisão com tranquilidade.
                </p>

                <ul className="space-y-3 pt-2">
                  {[
                    "Casas, apartamentos, condomínios e oportunidades de investimento",
                    "Atendimento sob medida para compra, venda e intermediação",
                    "Visitas e informações claras, no seu ritmo",
                    "Respeito à privacidade de compradores e proprietários",
                  ].map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm text-[#23262B]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#17344D]/10 text-[#17344D] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4">
                  <Link
                    href="/imoveis"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#17344D] text-white text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#102238] transition-colors"
                  >
                    <span>Explorar portfólio</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.12} className="lg:col-span-7">
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#E2DBD0] shadow-[0_24px_60px_rgba(30,58,95,0.1)] bg-[#EAE3D5]">
                  <img
                    src="/images/editorial-living.jpg"
                    alt="Ambiente residencial contemporâneo com iluminação natural e materiais nobres"
                    className="w-full h-full object-cover"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 5. CATEGORIAS */}
        <section className="py-12 sm:py-24 bg-[#F4F5F7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <Reveal className="max-w-2xl">
              <p className="text-sm text-[#4A6B8A] font-semibold">
                Segmentos
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#17344D] mt-2">
                Explore por categoria
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {CATEGORIES_LIST.map((cat, idx) => {
                const Icon = CATEGORY_ICONS[cat.type];
                const href =
                  cat.type === "luxo"
                    ? "/imoveis?luxo=true"
                    : `/imoveis?tipo=${cat.type}`;

                return (
                  <Reveal key={cat.type} delay={(idx % 3) * 0.07}>
                    <Link
                      href={href}
                      className="group block h-full bg-white border border-[#E2DBD0] hover:border-[#B89B6A] rounded-2xl p-7 transition-all duration-300 hover:shadow-[0_14px_34px_rgba(30,58,95,0.06)]"
                    >
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-11 h-11 rounded-2xl bg-[#F4F5F7] border border-[#E2DBD0] flex items-center justify-center text-[#17344D] group-hover:bg-[#17344D] group-hover:text-white transition-colors">
                          <Icon className="w-5 h-5 stroke-[1.5]" />
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#B89B6A] transition-transform duration-300 group-hover:translate-x-1" />
                      </div>
                      <h3 className="font-serif text-2xl text-[#17344D]">
                        {cat.label}
                      </h3>
                      <p className="text-sm text-[#64635E] mt-2 leading-relaxed">
                        {cat.subtitle}
                      </p>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. ETAPAS DE ATENDIMENTO */}
        <section className="py-20 bg-white border-y border-[#E2DBD0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <Reveal className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-sm text-[#4A6B8A] font-semibold">
                Como Trabalhamos
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#17344D]">
                Atendimento em três etapas claras
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: "01",
                  icon: Search,
                  title: "Me conte o que procura",
                  desc: "Conversamos sobre localização, orçamento e o que é importante para você.",
                },
                {
                  step: "02",
                  icon: KeyRound,
                  title: "Vamos conhecer os imóveis",
                  desc: "Organizo visitas às opções que combinam com seu perfil.",
                },
                {
                  step: "03",
                  icon: Award,
                  title: "Vamos fechar negócio",
                  desc: "Ajudo na negociação e acompanho a documentação até a conclusão.",
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.step} delay={idx * 0.1}>
                    <div className="bg-[#F4F5F7] border border-[#E2DBD0] rounded-2xl p-8 h-full space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-3xl text-[#B89B6A]">
                          {item.step}
                        </span>
                        <div className="w-10 h-10 rounded-full bg-[#17344D] text-white flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <h3 className="font-serif text-2xl text-[#17344D]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#64635E] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. SOBRE O CORRETOR */}
        <section id="sobre" className="py-12 sm:py-28 bg-[#102238]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
              {/* Espaço reservado para fotografia profissional posteriormente */}
              <Reveal className="lg:col-span-5">
                <div className="aspect-[4/5] max-w-md mx-auto rounded-2xl border border-[#D5C3A1] bg-[#17344D] p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
                  <div className="absolute inset-4 border border-[#D5C3A1]/50 pointer-events-none" />
                  <div className="w-20 h-20 rounded-full border border-[#B89B6A] bg-[#17344D] text-[#D5C3A1] flex items-center justify-center font-serif text-3xl tracking-wider mb-6">
                    EH
                  </div>
                  <p className="font-serif text-2xl text-white">
                    {BRAND.brokerName}
                  </p>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D5C3A1] mt-1">
                    {BRAND.creci}
                  </p>
                  <p className="text-xs text-white/75 mt-6 max-w-xs leading-relaxed">
                    Atendimento imobiliário personalizado em Presidente Prudente.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.12} className="lg:col-span-7 space-y-6">
                <p className="text-sm text-white/80 font-semibold">
                  Conheça seu corretor
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl text-white leading-tight">
                  {BRAND.brokerName}
                </h2>
                <p className="text-sm uppercase tracking-[0.18em] text-[#D5C3A1] font-medium">
                  Corretor de Imóveis · {BRAND.creci} · {BRAND.city}
                </p>

                <div className="space-y-4 text-base text-white/90 leading-relaxed">
                  <p>
                    À frente da <strong>{BRAND.name}</strong>, atuo de forma
                    independente na compra, venda e intermediação de imóveis de
                    médio e alto padrão em {BRAND.region}, incluindo propriedades
                    acima de R$ 1 milhão.
                  </p>
                  <p className="text-white/75">
                    Meu compromisso é oferecer um atendimento verdadeiramente
                    personalizado, pautado pela discrição, pelo conhecimento
                    profundo dos bairros e condomínios locais e pelo
                    acompanhamento próximo em cada etapa da negociação.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <WhatsAppActionLink
                    href={generalWaUrl}
                    location="about_section"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#17344D] text-white text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#102238] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Falar diretamente com Erick</span>
                  </WhatsAppActionLink>

                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl border border-[#E2DBD0] bg-white text-[#102238] text-xs uppercase tracking-[0.16em] font-medium hover:border-[#17344D] transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                    <span>{BRAND.instagramHandle}</span>
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 8. CTA FINAL + CONTATO */}
        <section
          id="contato"
          className="py-12 sm:py-24 bg-[#17344D] text-white relative overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
              <Reveal className="lg:col-span-6 space-y-6">
                <p className="text-xs uppercase tracking-[0.22em] text-[#D5C3A1] font-medium">
                  Atendimento Exclusivo
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl text-white leading-tight">
                  Vamos encontrar o imóvel ideal para você?
                </h2>
                <p className="text-base text-white/80 leading-relaxed max-w-xl">
                  Compartilhe o que procura ou tire dúvidas sobre venda,
                  compra e avaliação em {BRAND.region}. Você pode iniciar uma
                  conversa imediata pelo WhatsApp ou enviar uma mensagem pelo
                  formulário.
                </p>

                <div className="pt-2 space-y-4">
                  <WhatsAppActionLink
                    href={generalWaUrl}
                    location="final_cta"
                    className="inline-flex items-center gap-3 px-7 py-4 rounded-2xl bg-[#F4F5F7] text-[#17344D] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#EAE3D5] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Conversar pelo WhatsApp · {BRAND.whatsappDisplay}</span>
                  </WhatsAppActionLink>

                  <p className="text-xs text-white/65">
                    {BRAND.name} · {BRAND.creci} · {BRAND.city}
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.1} className="lg:col-span-6">
                <div className="bg-white text-[#23262B] rounded-2xl p-6 sm:p-8 border border-[#E2DBD0] shadow-2xl">
                  <h3 className="font-serif text-2xl text-[#17344D] mb-1">
                    Envie sua solicitação
                  </h3>
                  <p className="text-xs text-[#64635E] mb-6">
                    Retorno reservado diretamente com {BRAND.brokerName}.
                  </p>
                  <LeadContactForm />
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <FloatingWhatsAppButton />
      <ConsentAndTracking />
    </div>
  );
}
