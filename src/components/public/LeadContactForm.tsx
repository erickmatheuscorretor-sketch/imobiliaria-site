"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

interface LeadContactFormProps {
  propertyId?: string;
  propertyTitle?: string;
  propertyCode?: string;
  defaultMessage?: string;
}

export function LeadContactForm({
  propertyId,
  propertyTitle,
  propertyCode,
  defaultMessage,
}: LeadContactFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    defaultMessage ||
      (propertyTitle
        ? `Olá, Erick! Gostaria de receber mais informações e agendar uma visita para o imóvel ${propertyTitle}${propertyCode ? ` (${propertyCode})` : ""}.`
        : "Olá, Erick! Gostaria de conversar sobre imóveis em Presidente Prudente.")
  );
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: propertyId || null,
          property_title: propertyTitle || null,
          property_code: propertyCode || null,
          name,
          phone,
          email,
          message,
          source_url:
            typeof window !== "undefined" ? window.location.href : null,
          lgpd_consent: lgpdConsent,
          website,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Não foi possível enviar sua mensagem.");
      }

      trackEvent("lead_submit", {
        property_code: propertyCode,
      });

      setStatus({
        type: "success",
        text: "Recebemos sua solicitação. Erick Hossotani retornará em breve com discrição e atenção personalizada.",
      });
      setName("");
      setPhone("");
      setEmail("");
      setLgpdConsent(false);
    } catch (err) {
      setStatus({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Erro ao enviar solicitação. Tente novamente.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot invisível para proteção antispam */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="lead-website">Website</label>
        <input
          id="lead-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {status && (
        <div
          role="status"
          className={`flex items-start gap-2.5 p-4 rounded-xl border text-sm ${
            status.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          {status.type === "success" && (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {propertyId && (
        <div className="flex flex-wrap gap-2">
          {["Quando posso visitar?", "Ainda está disponível?", "Aceita financiamento?", "Aceita troca?", "Qual o andar?"].map(question => (
            <button key={question} type="button" onClick={() => setMessage(current => current.includes(question) ? current : `${current.trim()} ${question}`.trim())} className="rounded-full bg-[#DCE3EA] hover:bg-[#CCD5DF] px-3 py-2 text-xs text-[#172B40] font-medium">{question} +</button>
          ))}
        </div>
      )}
      <div>
        <label
          htmlFor="lead-name"
          className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5"
        >
          Nome completo *
        </label>
        <input
          id="lead-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DBD0] bg-[#F4F1EA] text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="lead-phone"
            className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5"
          >
            WhatsApp / Telefone *
          </label>
          <input
            id="lead-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(18) 99999-9999"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DBD0] bg-[#F4F1EA] text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
          />
        </div>

        <div>
          <label
            htmlFor="lead-email"
            className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5"
          >
            E-mail (opcional)
          </label>
          <input
            id="lead-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DBD0] bg-[#F4F1EA] text-sm text-[#23262B] focus:outline-none focus:border-[#17344D]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="lead-message"
          className="block text-[11px] uppercase tracking-[0.14em] text-[#64635E] mb-1.5"
        >
          Mensagem *
        </label>
        <textarea
          id="lead-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DBD0] bg-[#F4F1EA] text-sm text-[#23262B] leading-relaxed focus:outline-none focus:border-[#17344D]"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#64635E] cursor-pointer leading-relaxed">
        <input
          type="checkbox"
          required
          checked={lgpdConsent}
          onChange={(e) => setLgpdConsent(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-[#17344D] shrink-0"
        />
        <span>
          Concordo com o tratamento dos meus dados exclusivamente para retorno
          sobre este atendimento, conforme a{" "}
          <Link
            href="/politica-de-privacidade"
            className="underline text-[#17344D]"
          >
            Política de Privacidade
          </Link>
          .
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#17344D] hover:bg-[#102238] text-white text-xs uppercase tracking-[0.16em] font-medium transition-colors disabled:opacity-60"
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
        <span>
          {submitting ? "Enviando..." : "Solicitar atendimento personalizado"}
        </span>
      </button>
    </form>
  );
}
