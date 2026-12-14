import Link from "next/link";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { BRAND } from "@/lib/constants";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      <SiteHeader />

      <main className="flex-1 flex items-center justify-center px-4 pt-28 pb-20">
        <div className="max-w-xl text-center space-y-5">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B89B6A] font-medium">
            {BRAND.name}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#1E3A5F]">
            Página ou imóvel não disponível
          </h1>
          <p className="text-sm sm:text-base text-[#64635E] leading-relaxed">
            O imóvel procurado pode ter sido reservado, vendido, despublicado ou
            o endereço pode estar incorreto.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/imoveis"
              className="px-6 py-3 rounded-sm bg-[#1E3A5F] text-white text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#152842]"
            >
              Ver imóveis disponíveis
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-sm border border-[#E2DBD0] bg-white text-[#1E3A5F] text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#F3EFE6]"
            >
              Página inicial
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
