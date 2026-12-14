import Link from "next/link";
import { Instagram, MapPin, MessageCircle } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter() {
  const waHref = buildGeneralWhatsAppUrl();

  return (
    <footer className="bg-[#152842] text-white border-t border-[#1E3A5F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Marca */}
          <div className="lg:col-span-1 space-y-4">
            <div>
              <p className="font-serif text-2xl text-white tracking-wide">
                {BRAND.name}
              </p>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D5C3A1] mt-1">
                {BRAND.creci}
              </p>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">
              Consultoria e intermediação de imóveis de médio e alto padrão com
              atendimento reservado, criterioso e personalizado.
            </p>
            <div className="flex items-start gap-2 text-xs text-white/75">
              <MapPin className="w-4 h-4 text-[#D5C3A1] shrink-0 mt-0.5" />
              <span>{BRAND.region}</span>
            </div>
          </div>

          {/* Navegação */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D5C3A1] mb-4 font-sans font-medium">
              Navegação
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link
                  href="/imoveis?finalidade=venda"
                  className="hover:text-white transition-colors"
                >
                  Comprar
                </Link>
              </li>
              <li>
                <Link
                  href="/imoveis?finalidade=locacao"
                  className="hover:text-white transition-colors"
                >
                  Alugar
                </Link>
              </li>
              <li>
                <Link
                  href="/#destaques"
                  className="hover:text-white transition-colors"
                >
                  Imóveis em destaque
                </Link>
              </li>
              <li>
                <Link
                  href="/#sobre"
                  className="hover:text-white transition-colors"
                >
                  Sobre o corretor
                </Link>
              </li>
              <li>
                <Link
                  href="/#contato"
                  className="hover:text-white transition-colors"
                >
                  Contato
                </Link>
              </li>
            </ul>
          </div>

          {/* Atendimento */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D5C3A1] mb-4 font-sans font-medium">
              Atendimento Direto
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#D5C3A1]" />
                  <span>WhatsApp: {BRAND.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#D5C3A1]" />
                  <span>{BRAND.instagramHandle}</span>
                </a>
              </li>
              {BRAND.contactEmail && (
                <li>
                  <a
                    href={`mailto:${BRAND.contactEmail}`}
                    className="hover:text-white transition-colors"
                  >
                    {BRAND.contactEmail}
                  </a>
                </li>
              )}
              <li className="text-xs text-white/60 pt-1">
                {BRAND.city} · {BRAND.services}
              </li>
            </ul>
          </div>

          {/* Institucional e Legal */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D5C3A1] mb-4 font-sans font-medium">
              Transparência e LGPD
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link
                  href="/politica-de-privacidade"
                  className="hover:text-white transition-colors"
                >
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link
                  href="/termos-de-uso"
                  className="hover:text-white transition-colors"
                >
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/login"
                  className="text-white/55 hover:text-white/85 text-xs transition-colors"
                >
                  Área do corretor
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {BRAND.name} · {BRAND.creci} ·{" "}
            {BRAND.city}.
          </p>
          <p>
            Valores, disponibilidade e condições sujeitos à confirmação na
            negociação.
          </p>
        </div>
      </div>
    </footer>
  );
}
