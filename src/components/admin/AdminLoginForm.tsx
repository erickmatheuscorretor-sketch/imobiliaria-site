"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, AlertCircle, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
  initialError?: string;
  redirectTo?: string;
}

export function AdminLoginForm({
  supabaseConfigured,
  initialError,
  redirectTo = "/admin",
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    initialError === "unauthorized"
      ? "Esta conta não possui permissão de administrador cadastrada."
      : null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!supabaseConfigured) {
      setErrorMsg(
        "O Supabase ainda não foi configurado nas variáveis de ambiente (.env.local)."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg("E-mail ou senha inválidos. Verifique suas credenciais.");
        return;
      }

      const safeRedirect = redirectTo.startsWith("/admin")
        ? redirectTo
        : "/admin";
      router.push(safeRedirect);
      router.refresh();
    } catch {
      setErrorMsg("Erro inesperado ao autenticar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!supabaseConfigured && (
        <div className="rounded border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 leading-relaxed">
          <strong>Configuração pendente:</strong> defina{" "}
          <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> e{" "}
          <code>SUPABASE_SECRET_KEY</code> em <code>.env.local</code> e
          execute a migration inicial no Supabase antes de acessar o painel.
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="block text-xs uppercase tracking-[0.14em] text-[#64635E] mb-2"
        >
          E-mail do Administrador
        </label>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#64635E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className="w-full pl-10 pr-4 py-3 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm text-[#23262B] focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="block text-xs uppercase tracking-[0.14em] text-[#64635E] mb-2"
        >
          Senha
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#64635E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full pl-10 pr-4 py-3 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm text-[#23262B] focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 px-6 rounded bg-[#1E3A5F] text-white text-sm font-medium tracking-wide hover:bg-[#152842] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{loading ? "Validando acesso..." : "Entrar no painel"}</span>
      </button>
    </form>
  );
}
