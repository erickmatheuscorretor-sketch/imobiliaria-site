"use client";

import Link from "next/link";
import Image from "next/image";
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
    ? "bg-gradient-to-b from-[#102238]/75 via-[#102238]/40 to-transparent text-white border-b border-white/10"
    : "bg-[#102238]/95 backdrop-blur-md text-white border-b border-[#B89B6A]/30 shadow-[0_4px_20px_rgba(30,58,95,0.06)]";

  const waHref = buildGeneralWhatsAppUrl();

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${headerClasses}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 sm:h-20 flex items-center justify-between gap-4">
          
        {/* Logotipo / Marca */}
<Link
  href="/"
  aria-label={BRAND.name}
  className="relative flex items-center shrink-0"
>
  <Image
    src="/images/logo.png"
    alt="Erick Hossotani Imóveis - CRECI 329556-F"
    width={1536}
    height={1024}
    priority
    className="h-[64px] sm:h-[80px] w-auto max-w-[190px] object-contain transition-transform duration-300 hover:scale-105"
  />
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
                    : "text-white/90 hover:text-[#D5C3A1]"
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
              className={`p-2.5 rounded-xl border transition-colors ${
                isTransparent
                  ? "border-white/25 text-white hover:bg-white/10"
                  : "border-white/25 text-white hover:bg-white/10"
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
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs uppercase tracking-[0.14em] font-medium transition-all duration-300 ${
                isTransparent
                  ? "bg-white text-[#17344D] hover:bg-[#F4F1EA]"
                  : "bg-[#D5C3A1] text-[#102238] hover:bg-[#EAE4D9]"
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              className="xl:hidden p-2.5 rounded-xl border border-current/20"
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
              className={`w-11 h-11 flex items-center justify-center rounded-2xl border ${
                isTransparent
                  ? "border-white/25 text-white"
                  : "border-white/25 text-white"
              }`}
            >
              <Instagram className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              className={`w-11 h-11 flex items-center justify-center rounded-2xl border ${
                isTransparent
                  ? "border-white/25 text-white"
                  : "border-white/25 text-white"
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
        <div className="xl:hidden max-h-[calc(100dvh-64px)] overflow-y-auto bg-[#F4F1EA] text-[#23262B] border-t border-[#E2DBD0] px-4 py-6 shadow-lg">
          <nav className="flex flex-col space-y-3" aria-label="Menu móvel">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base font-medium text-[#17344D] border-b border-[#EFEAE0]"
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
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#17344D] text-white text-xs uppercase tracking-[0.14em] font-medium"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Conversar no WhatsApp</span>
              </a>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#E2DBD0] text-[#17344D] text-xs uppercase tracking-[0.14em] font-medium"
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
