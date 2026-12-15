"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PlusCircle,
  X,
} from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/lib/constants";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/imoveis", label: "Imóveis", icon: Building2 },
  { href: "/admin/imoveis/novo", label: "Novo Imóvel", icon: PlusCircle },
  { href: "/admin/leads", label: "Leads e Contatos", icon: MessageSquareText },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // ignora erro caso não configurado
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#23262B] flex flex-col lg:flex-row">
      {/* Topbar Mobile */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-[#1E3A5F] text-white px-4 py-3 border-b border-white/10">
        <div>
          <p className="font-serif text-lg tracking-wide">{BRAND.name}</p>
          <p className="text-[11px] text-[#D5C3A1] uppercase tracking-[0.18em]">
            Painel Privado · {BRAND.creci}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          className="p-2 rounded border border-white/20 hover:bg-white/10"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? "block" : "hidden"
        } lg:block lg:w-72 shrink-0 bg-[#152842] text-white border-r border-white/10`}
      >
        <div className="flex flex-col h-full justify-between p-6">
          <div>
            <div className="hidden lg:block pb-6 mb-6 border-b border-white/10">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#D5C3A1]">
                Área Administrativa
              </p>
              <h2 className="font-serif text-2xl mt-1 text-white">
                {BRAND.name}
              </h2>
              <p className="text-xs text-white/70 mt-1">{BRAND.creci}</p>
            </div>

            <nav aria-label="Navegação administrativa" className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded text-sm transition-colors ${
                      active
                        ? "bg-[#4A6B8A] text-white font-medium"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-8 pt-6 border-t border-white/10">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-3.5 py-2.5 rounded text-sm text-[#D5C3A1] hover:bg-white/10 transition-colors"
              >
                <span>Ver portal público</span>
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <div className="mb-4">
              <p className="text-sm font-medium text-white truncate">
                {adminName}
              </p>
              <p className="text-xs text-white/60 truncate">{adminEmail}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded border border-white/20 text-sm text-white/90 hover:bg-white/10 transition-colors disabled:opacity-60"
            >
              <LogOut className="w-4 h-4" />
              <span>{loggingOut ? "Saindo..." : "Encerrar sessão"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}
