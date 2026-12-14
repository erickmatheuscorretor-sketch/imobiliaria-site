"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Instagram, Menu, MessageCircle, X } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { BRAND } from "@/lib/constants";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

interface SiteHeaderProps {
  transparentOverHero?: boolean;
}

const NAV_LINKS = [
  { href: "/", label: "Início" },
  { href: "/imoveis?finalidade=venda", label: "Comprar" },
  { href: "/imoveis?finalidade=locacao", label: "Alugar" },
  { href: "/#destaques", label: "Imóveis em destaque" },
  { href: "/#sobre", label: "Sobre" },
  { href: "/#contato", label: "Contato" },
];

export function SiteHeader({ transparentOverHero = false }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isTransparent = transparentOverHero && !scrolled && !mobileOpen;

  const headerClasses = isTransparent
    ? "bg-gradient-to-b from-[#152842]/75 via-[#152842]/40 to-transparent text-white border-b border-white/10"
    : "bg-[#FAF8F4]/95 backdrop-blur-md text-[#1E3A5F] border-b border-[#E2DBD0] shadow-[0_4px_20px_rgba(30,58,95,0.06)]";

  const waHref = buildGeneralWhatsAppUrl();

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${headerClasses}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between gap-4">
          {/* Logotipo / Marca */}
          <Link href="/" className="group flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-sm border flex items-center justify-center shrink-0 transition-colors duration-300 ${
                isTransparent
                  ? "border-[#D5C3A1]/70 bg-[#152842]/50 text-[#D5C3A1]"
                  : "border-[#B89B6A]/60 bg-[#1E3A5F] text-[#D5C3A1]"
              }`}
            >
              <span className="font-serif text-lg tracking-wider font-semibold">
                EH
              </span>
            </div>
            <div className="min-w-0">
              <span className="block font-serif text-lg sm:text-xl leading-tight tracking-wide truncate">
                {BRAND.name}
              </span>
              <span
                className={`block text-[10px] uppercase tracking-[0.2em] ${
                  isTransparent ? "text-[#E6DFD1]" : "text-[#64635E]"
                }`}
              >
                {BRAND.creci}
              </span>
            </div>
          </Link>

          {/* Navegação Desktop */}
          <nav
            aria-label="Navegação principal"
            className="hidden xl:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[13px] tracking-wide transition-colors whitespace-nowrap ${
                  isTransparent
                    ? "text-white/90 hover:text-[#D5C3A1]"
                    : "text-[#23262B] hover:text-[#4A6B8A]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Ações */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram oficial ${BRAND.instagramHandle}`}
              className={`p-2.5 rounded-sm border transition-colors ${
                isTransparent
                  ? "border-white/25 text-white hover:bg-white/10"
                  : "border-[#E2DBD0] text-[#1E3A5F] hover:bg-[#F3EFE6]"
              }`}
            >
              <Instagram className="w-4 h-4" />
            </a>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("whatsapp_click", { location: "header" })
              }
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-sm text-xs uppercase tracking-[0.14em] font-medium transition-all duration-300 ${
                isTransparent
                  ? "bg-white text-[#1E3A5F] hover:bg-[#FAF8F4]"
                  : "bg-[#1E3A5F] text-white hover:bg-[#152842]"
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              className="xl:hidden p-2.5 rounded-sm border border-current/20"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram oficial"
              className={`p-2 rounded-sm border ${
                isTransparent
                  ? "border-white/25 text-white"
                  : "border-[#E2DBD0] text-[#1E3A5F]"
              }`}
            >
              <Instagram className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              className={`p-2 rounded-sm border ${
                isTransparent
                  ? "border-white/25 text-white"
                  : "border-[#E2DBD0] text-[#1E3A5F]"
              }`}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Drawer Mobile / Tablet */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#FAF8F4] text-[#23262B] border-t border-[#E2DBD0] px-4 py-6 shadow-lg">
          <nav className="flex flex-col space-y-3" aria-label="Menu móvel">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base font-medium text-[#1E3A5F] border-b border-[#EFEAE0]"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 flex flex-col sm:flex-row gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", { location: "mobile_menu" })
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#1E3A5F] text-white text-xs uppercase tracking-[0.14em] font-medium"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Conversar no WhatsApp</span>
              </a>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm border border-[#E2DBD0] text-[#1E3A5F] text-xs uppercase tracking-[0.14em] font-medium"
              >
                <Instagram className="w-4 h-4" />
                <span>{BRAND.instagramHandle}</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
