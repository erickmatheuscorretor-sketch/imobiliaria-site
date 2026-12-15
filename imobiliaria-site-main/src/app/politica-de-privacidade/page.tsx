import type { Metadata } from "next";
import Link from "next/link";
import { ConsentAndTracking } from "@/components/public/ConsentAndTracking";
import { FloatingWhatsAppButton } from "@/components/public/FloatingWhatsAppButton";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: `Política de Privacidade e proteção de dados (LGPD) do portal ${BRAND.name} (${BRAND.creci}).`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      <SiteHeader />

      <main className="flex-1 pt-28 pb-20">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 border-b border-[#E2DBD0] pb-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B89B6A] font-medium">
              LGPD · Transparência
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#1E3A5F]">
              Política de Privacidade
            </h1>
            <p className="text-sm text-[#64635E]">
              {BRAND.name} · {BRAND.creci} · {BRAND.city}
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-base text-[#23262B] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                1. Controlador e Finalidade do Tratamento
              </h2>
              <p>
                Este portal é operado por <strong>{BRAND.name}</strong> (corretor
                responsável {BRAND.brokerName}, {BRAND.creci}), com atuação em{" "}
                {BRAND.region}. Os dados pessoais informados voluntariamente nos
                formulários de contato são tratados em conformidade com a Lei
                Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD),
                exclusivamente para responder às solicitações sobre imóveis,
                agendar visitas e prestar assessoria imobiliária.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                2. Dados Coletados
              </h2>
              <p>
                Coletamos apenas os dados necessários para o atendimento: nome,
                telefone/WhatsApp, e-mail (quando informado), mensagem enviada e
                identificação do imóvel de interesse. Não comercializamos nem
                compartilhamos suas informações com terceiros alheios à
                negociação solicitada.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                3. Privacidade de Localização e Imagens
              </h2>
              <p>
                Para preservar a segurança e a discrição dos proprietários,
                endereços exatos e coordenadas residenciais são mantidos em
                ambiente administrativo restrito quando configurados como
                localização aproximada. Fotografias enviadas ao portal passam por
                remoção técnica de metadados EXIF/GPS antes da publicação.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                4. Cookies e Ferramentas de Mensuração
              </h2>
              <p>
                Scripts opcionais de análise e mensuração de campanhas (como
                Google Analytics, Google Tag Manager, Google Ads ou Meta Pixel),
                quando habilitados pelo proprietário, só são ativados mediante
                consentimento explícito do visitante no aviso de cookies.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl text-[#1E3A5F]">
                5. Direitos do Titular e Contato
              </h2>
              <p>
                Você pode solicitar confirmação de tratamento, acesso, correção
                ou eliminação dos seus dados pessoais a qualquer momento através
                do nosso WhatsApp oficial:{" "}
                <a
                  href={BRAND.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1E3A5F] underline font-medium"
                >
                  {BRAND.whatsappDisplay}
                </a>
                {BRAND.contactEmail ? (
                  <>
                    {" "}
                    ou pelo e-mail{" "}
                    <a
                      href={`mailto:${BRAND.contactEmail}`}
                      className="text-[#1E3A5F] underline font-medium"
                    >
                      {BRAND.contactEmail}
                    </a>
                  </>
                ) : null}
                .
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
