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
import { LeadContactForm } from "@/components/public/LeadContactForm";
import { ParallaxHeroImage } from "@/components/public/ParallaxHeroImage";
import { PropertyCard } from "@/components/public/PropertyCard";
import { Reveal } from "@/components/public/Reveal";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { WhatsAppActionLink } from "@/components/public/WhatsAppActionLink";
import { BRAND, CATEGORIES_LIST } from "@/lib/constants";
import {
  getFeaturedPublicProperties,
} from "@/lib/properties-service";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 60;

const CATEGORY_ICONS = {
  casa: Home,
  apartamento: Building2,
  condominio_fechado: ShieldCheck,
  terreno: Trees,
  comercial: Landmark,
  luxo: Sparkles,
};

export default async function HomePage() {
  const featuredProperties = await getFeaturedPublicProperties(6);

  const generalWaUrl = buildGeneralWhatsAppUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: BRAND.name,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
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
    <div className="min-h-screen flex flex-col bg-[#F8F8F6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader transparentOverHero />

      <main className="flex-1">
        {/* 1. HERO CINEMATOGRÁFICO */}
        <section className="home-hero relative min-h-[340px] sm:min-h-[520px] flex flex-col justify-center sm:justify-end pt-20 pb-7 sm:pt-28 sm:pb-14 overflow-hidden bg-[#102238]">
          <div className="absolute inset-0">
            <ParallaxHeroImage
              src="/images/hero-villa.jpg"
              alt="Arquitetura contemporânea de alto padrão ao entardecer"
              className="w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102238]/90 via-[#102238]/45 to-[#102238]/55" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-10">
            <Reveal immediate className="max-w-3xl space-y-3 sm:space-y-5">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl border border-[#D5C3A1]/40 bg-[#102238]/60 backdrop-blur-xs text-[#D5C3A1] text-[11px] uppercase tracking-[0.22em]">
                <span>{BRAND.city}</span>
                <span>·</span>
                <span>{BRAND.creci}</span>
              </div>

              <h1 className="font-serif text-[clamp(2rem,8vw,3.5rem)] sm:text-6xl lg:text-[5rem] text-white leading-[1.06] font-medium">
                Imóveis que traduzem o seu próximo capítulo.
              </h1>

              <p className="text-sm sm:text-lg text-[#F4F1EA]/90 max-w-2xl leading-relaxed font-light">
                Imóveis selecionados. Negociações personalizadas. Uma nova
                maneira de encontrar seu lugar.
              </p>
            </Reveal>

            <Reveal immediate delay={0.15}>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                <Link href="/imoveis?finalidade=venda" className="rounded-full bg-white text-[#102238] px-5 py-3 text-sm font-semibold hover:bg-[#D5C3A1] transition-colors">Comprar</Link>
                <Link href="/imoveis?finalidade=locacao" className="rounded-full border border-white/60 text-white px-5 py-3 text-sm font-semibold hover:bg-white/15 transition-colors">Alugar</Link>
                <Link href="#destaques" className="inline-flex items-center gap-2 text-white text-sm px-2 py-3">Explorar <ArrowRight className="w-4 h-4" /></Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 4. IMÓVEIS EM DESTAQUE */}
        <section
          id="destaques"
          className="py-7 sm:py-14 bg-[#F8F8F6] border-b border-[#E5E7EB]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
                  Curadoria em Presidente Prudente
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl text-[#17344D] mt-2">
                  Imóveis disponíveis
                </h2>
              </div>

              <Link
                href="/imoveis"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#17344D] hover:text-[#4A6B8A] font-medium"
              >
                <span>Ver todos os imóveis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Reveal>

            {featuredProperties.length === 0 ? (
              <Reveal>
                <div className="bg-white border border-[#E2DBD0] rounded-2xl p-10 sm:p-14 text-center max-w-3xl mx-auto space-y-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#B89B6A] font-medium">
                    Portfólio em Atualização
                  </p>
                  <h3 className="font-serif text-3xl text-[#17344D]">
                    Novas propriedades exclusivas em preparação
                  </h3>
                  <p className="text-sm sm:text-base text-[#64635E] leading-relaxed">
                    Os anúncios públicos são publicados diretamente após
                    verificação e autorização de cada proprietário. Caso busque
                    um perfil específico em Presidente Prudente ou região,
                    converse diretamente pelo WhatsApp.
                  </p>
                  <div className="pt-2">
                    <WhatsAppActionLink
                      href={generalWaUrl}
                      location="empty_featured"
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#17344D] text-white text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#102238] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Solicitar atendimento personalizado</span>
                    </WhatsAppActionLink>
                  </div>
                </div>
              </Reveal>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {featuredProperties.map((property, index) => (
                  <Reveal key={property.id} delay={(index % 3) * 0.08}>
                    <PropertyCard property={property} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 2. FAIXA DE DIFERENCIAIS */}
        <section className="bg-[#102238] border-b border-[#B89B6A]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: Compass,
                  title: "Curadoria Criteriosa",
                  text: "Seleção de propriedades de médio e alto padrão alinhadas ao seu perfil.",
                },
                {
                  icon: ShieldCheck,
                  title: "Discrição Absoluta",
                  text: "Condução reservada e direta com o corretor responsável em todas as etapas.",
                },
                {
                  icon: MapPin,
                  title: "Domínio Local",
                  text: "Atuação especializada nos bairros e condomínios de Presidente Prudente e região.",
                },
                {
                  icon: FileCheck2,
                  title: "Segurança na Negociação",
                  text: "Acompanhamento cuidadoso da visita inicial à conferência documental.",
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
                        <h2 className="font-serif text-xl text-[#D5C3A1]">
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
        <section className="py-12 sm:py-28 bg-[#F8F8F6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 lg:gap-16 items-center">
              <Reveal className="lg:col-span-5 space-y-6">
                <p className="text-xs uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
                  Experiência Boutique
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl text-[#17344D] leading-[1.12]">
                  Mais do que um endereço. Um espaço que traduz sua história.
                </h2>
                <p className="text-base text-[#64635E] leading-relaxed">
                  Encontrar um imóvel singular exige escuta atenta, leitura
                  arquitetônica e conhecimento genuíno da cidade. Em cada
                  atendimento, priorizamos qualidade construtiva, localização
                  estratégica e transparência absoluta.
                </p>

                <ul className="space-y-3 pt-2">
                  {[
                    "Imóveis residenciais, condomínios fechados e investimentos acima de R$ 1 milhão",
                    "Atendimento sob medida para compra, venda e intermediação",
                    "Apresentação técnica clara, sem pressa e sem ruídos",
                    "Preservação rigorosa da privacidade de proprietários e compradores",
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
        <section className="py-12 sm:py-24 bg-[#F8F8F6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <Reveal className="max-w-2xl">
              <p className="text-xs uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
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
                        <div className="w-11 h-11 rounded-2xl bg-[#F8F8F6] border border-[#E2DBD0] flex items-center justify-center text-[#17344D] group-hover:bg-[#17344D] group-hover:text-white transition-colors">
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
              <p className="text-xs uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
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
                  title: "Escuta e Curadoria",
                  desc: "Mapeamento criterioso do que você procura em padrão construtivo, bairro e faixa de investimento.",
                },
                {
                  step: "02",
                  icon: KeyRound,
                  title: "Visitas Qualificadas",
                  desc: "Apresentação presencial e objetiva dos imóveis aderentes, com leitura técnica de cada oportunidade.",
                },
                {
                  step: "03",
                  icon: Award,
                  title: "Negociação Segura",
                  desc: "Intermediação equilibrada, discrição e acompanhamento completo na documentação até a conclusão.",
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.step} delay={idx * 0.1}>
                    <div className="bg-[#F8F8F6] border border-[#E2DBD0] rounded-2xl p-8 h-full space-y-4">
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
                <p className="text-xs uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
                  Assessoria Imobiliária Pessoal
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
                    className="inline-flex items-center gap-3 px-7 py-4 rounded-2xl bg-[#F8F8F6] text-[#17344D] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#EAE3D5] transition-colors"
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
