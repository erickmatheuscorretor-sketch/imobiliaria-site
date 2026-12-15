"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
export function PropertyShare({ title }: { title: string }) {
  const [status, setStatus] = useState("");
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setStatus("Link copiado!"); }
    } catch (error) { if (!(error instanceof Error && error.name === "AbortError")) setStatus("Copie o endereço do navegador."); }
  }
  return <div className="text-right shrink-0"><button type="button" onClick={share} aria-label="Compartilhar imóvel" className="inline-flex items-center gap-2 rounded-full border border-[#BCC9D6] px-3 py-2 text-sm hover:bg-[#DCE3EA]"><Share2 className="w-4 h-4" /><span className="hidden sm:inline">Compartilhar</span></button><p role="status" className="text-xs mt-1">{status}</p></div>;
}
