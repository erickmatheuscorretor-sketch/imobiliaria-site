import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Painel Administrativo | Erick Hossotani Imóveis",
    template: "%s | Painel Administrativo — Erick Hossotani Imóveis",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
