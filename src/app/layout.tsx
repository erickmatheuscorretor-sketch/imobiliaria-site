import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { BRAND } from "@/lib/constants";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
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
      className={`${cormorant.variable} ${jakarta.variable}`}
    >
      <head>
        <noscript>
          <style>{`.reveal-safe{opacity:1!important;transform:none!important;}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen bg-[#FAF8F4] text-[#23262B] antialiased selection:bg-[#1E3A5F] selection:text-white">
        {children}
      </body>
    </html>
  );
}
