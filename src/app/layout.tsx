import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { BRAND } from "@/lib/constants";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND.name} | Imóveis de Médio e Alto Padrão em Presidente Prudente – SP`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Curadoria imobiliária de médio e alto padrão em Presidente Prudente – SP. Compra, venda e intermediação personalizada com Erick Hossotani (CRECI 329556-F).",
  keywords: [
    "imóveis de alto padrão Presidente Prudente",
    "casas em condomínio Presidente Prudente",
    "Erick Hossotani Imóveis",
    "corretor de imóveis Presidente Prudente",
    "CRECI 329556-F",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: BRAND.name,
    title: `${BRAND.name} | Imóveis Selecionados em Presidente Prudente – SP`,
    description:
      "Imóveis selecionados e negociações personalizadas em Presidente Prudente e região. Atendimento reservado com Erick Hossotani (CRECI 329556-F).",
    images: [
      {
        url: "/images/hero-villa.jpg",
        width: 1200,
        height: 675,
        alt: `${BRAND.name} — Presidente Prudente – SP`,
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${manrope.variable}`}
    >
      <head>
        <noscript>
          <style>{`.reveal-safe{opacity:1!important;transform:none!important;}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen bg-[#F4F5F7] text-[#23262B] antialiased selection:bg-[#1E3A5F] selection:text-white">
        {children}
      </body>
    </html>
  );
}
