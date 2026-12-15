import type { Metadata } from "next";
import Link from "next/link";
import { ConsentAndTracking } from "@/components/public/ConsentAndTracking";
import { FloatingWhatsAppButton } from "@/components/public/FloatingWhatsAppButton";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: `Termos de Uso do portal imobiliário ${BRAND.name} (${BRAND.creci}).`,
};

export default function TermsOfUsePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      <SiteHeader />

      <main className="flex-1 pt-28 pb-20">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 border-b border-[#E2DBD0] pb-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B89B6A] font-medium">
              Condições Gerais
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#1E3A5F]">
              Termos de Uso
            </h1>
            <p className="text-sm text-[#64635E]">
              {BRAND.name} · {BRAND.creci} · {BRAND.city}
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-base text-[#23262B] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                1. Objeto do Portal
              </h2>
              <p>
                O portal <strong>{BRAND.name}</strong> tem por finalidade a
                apresentação de imóveis disponíveis para compra, venda e locação
                em {BRAND.region}, sob intermediação de {BRAND.brokerName} (
                {BRAND.creci}).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                2. Disponibilidade, Valores e Informações
              </h2>
              <p>
                Os valores de venda, locação, condomínio, IPTU, metragens e
                demais características dos imóveis são informados com base nos
                dados fornecidos pelos proprietários e podem sofrer alterações ou
                indisponibilidade sem aviso prévio. Todas as informações serão
                formalmente confirmadas durante o atendimento e análise
                documental.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                3. Propriedade Intelectual e Uso Adequado
              </h2>
              <p>
                É vedada a reprodução não autorizada de fotografias, textos
                descritivos, marca e identidade visual deste portal, bem como
                qualquer tentativa de acesso indevido à área administrativa ou
                extração automatizada de dados.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                4. Mapas e Serviços Terceiros
              </h2>
              <p>
                Os mapas exibidos utilizam dados de OpenStreetMap (© OpenStreetMap
                contributors). Quando configurada localização aproximada, o
                marcador representa apenas a região geral do imóvel.
              </p>
            </section>
          </div>

          <div className="pt-6 border-t border-[#E2DBD0]">
            <Link
              href="/"
              className="text-xs uppercase tracking-[0.16em] text-[#4A6B8A] hover:text-[#1E3A5F]"
            >
              ← Voltar à página inicial
            </Link>
          </div>
        </article>
      </main>

      <SiteFooter />
      <FloatingWhatsAppButton />
      <ConsentAndTracking />
    </div>
  );
}
