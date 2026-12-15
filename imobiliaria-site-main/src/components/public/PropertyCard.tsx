"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BedDouble, Car, Maximize2, MapPin, Sparkles, Heart, ChevronLeft, ChevronRight, Share2, ArrowUpRight } from "lucide-react";
import { PROPERTY_TYPE_LABELS, PURPOSE_NOUN_LABELS } from "@/lib/constants";
import { formatAreaSqm, formatCurrencyBRL } from "@/lib/format";
import type { PropertyWithImages } from "@/types/database";

export function PropertyCard({ property }: { property: PropertyWithImages }) {
  const images = [...property.images].sort((a,b) => Number(b.is_primary) - Number(a.is_primary));
  const [index, setIndex] = useState(0);
  const [favorite, setFavorite] = useState(false);
  const key = `eh-favorite-${property.id}`;
  useEffect(() => { try { setFavorite(localStorage.getItem(key) === "1"); } catch {} }, [key]);
  const image = images[index] || images[0];
  const href = `/imovel/${property.slug}`;
  const move = (delta: number) => setIndex(i => (i + delta + images.length) % images.length);
  const toggle = () => { const next = !favorite; setFavorite(next); try { localStorage.setItem(key, next ? "1" : "0"); } catch {} };
  const share = () => { const url = new URL(href, window.location.origin).href; window.open(`https://wa.me/?text=${encodeURIComponent(property.title + "\n" + url)}`, "_blank", "noopener,noreferrer"); };
  return (
    <article className="property-card group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col h-full transition-shadow duration-300">
      <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-slate-100 overflow-hidden">
        <Link href={href} className="block h-full w-full">
          {image?.url ? <img src={image.url} alt={image.alt_text || property.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" /> : <div className="h-full flex items-center justify-center text-sm text-slate-500">Fotos em breve</div>}
        </Link>
        <div className="absolute top-3 left-3 flex gap-2 pointer-events-none"><span className="bg-[#14283D] text-white rounded-lg px-3 py-1.5 text-xs font-semibold">{PURPOSE_NOUN_LABELS[property.purpose]}</span>{property.featured && <span className="bg-white text-[#14283D] rounded-lg px-3 py-1.5 text-xs font-semibold">Destaque</span>}</div>
        <button type="button" aria-label={favorite ? "Remover dos favoritos" : "Favoritar imóvel"} aria-pressed={favorite} onClick={toggle} className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white text-[#14283D] shadow flex items-center justify-center"><Heart className={`w-5 h-5 ${favorite ? "fill-red-500 text-red-500" : ""}`} /></button>
        {images.length > 1 && <><button type="button" aria-label="Foto anterior" onClick={() => move(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/95 w-11 h-11 flex items-center justify-center text-[#14283D]"><ChevronLeft /></button><button type="button" aria-label="Próxima foto" onClick={() => move(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/95 w-11 h-11 flex items-center justify-center text-[#14283D]"><ChevronRight /></button><span className="absolute top-16 left-3 bg-black/65 text-white rounded-full px-3 py-1 text-xs" aria-live="polite">{index+1} / {images.length}</span></>}
        <Link href={href} className="eh-price"><span>{formatCurrencyBRL(property.price)}</span>{property.purpose === "locacao" && <small> / mês</small>}</Link>
      </div>
      <div className="p-4 flex flex-col flex-1 gap-2">
        <Link href={href}><h3 className="text-lg font-bold leading-snug text-[#14283D] hover:underline">{property.title}</h3></Link>
        <p className="flex items-start gap-1.5 text-sm text-slate-600"><MapPin className="w-4 h-4 shrink-0 mt-0.5" />{property.neighborhood} · {property.city}</p>
        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-700 mt-auto">
          <span className="flex gap-2 items-center"><Maximize2 className="w-4 h-4 shrink-0" />{formatAreaSqm(property.built_area ?? property.total_area)}</span>
          <span className="flex gap-2 items-center"><BedDouble className="w-4 h-4 shrink-0" />{property.bedrooms} quartos</span>
          <span className="flex gap-2 items-center"><Sparkles className="w-4 h-4 shrink-0" />{property.suites} suítes</span>
          <span className="flex gap-2 items-center"><Car className="w-4 h-4 shrink-0" />{property.parking_spaces} vagas</span>
        </div>
        <div className="flex gap-2 pt-2"><Link href={href} className="flex-1 min-h-12 flex items-center justify-center gap-2 rounded-xl bg-[#14283D] text-white font-semibold text-sm hover:bg-[#254662]">Conhecer imóvel <ArrowUpRight className="w-4 h-4" /></Link><button type="button" onClick={share} aria-label="Compartilhar pelo WhatsApp" className="w-12 rounded-xl border border-slate-200 flex items-center justify-center text-[#14283D] hover:bg-slate-100"><Share2 className="w-5 h-5" /></button></div>
      </div>
    </article>
  );
}
