"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Home, KeyRound, Search, SlidersHorizontal } from "lucide-react";
import { PROPERTY_TYPE_LABELS } from "@/lib/constants";
export function HeroSearchBar({neighborhoods}: {neighborhoods:string[]}) {
 const router=useRouter(); const [purpose,setPurpose]=useState("venda"); const [expanded,setExpanded]=useState(false);
 return <form className="eh-search" onSubmit={e=>{e.preventDefault(); const data=new FormData(e.currentTarget); const params=new URLSearchParams({finalidade:purpose}); for(const [k,v] of data) if(String(v).trim()) params.set(k,String(v)); router.push(`/imoveis?${params}`);}}>
 <div className="eh-tabs">{[{v:"venda",label:"Comprar",Icon:Home},{v:"locacao",label:"Alugar",Icon:KeyRound}].map(({v,label,Icon})=><button key={v} type="button" aria-pressed={purpose===v} onClick={()=>setPurpose(v)}><Icon size={18}/>{label}</button>)}</div>
 <div className="eh-search-fields" data-expanded={expanded}>
 <select name="tipo" aria-label="Tipo de imóvel"><option value="">Tipo de imóvel</option>{Object.entries(PROPERTY_TYPE_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
 <select name="bairro" aria-label="Bairro"><option value="">Todos os bairros</option>{neighborhoods.map(n=><option key={n}>{n}</option>)}</select>
 <select key={purpose} name="max" aria-label="Valor máximo"><option value="">Faixa de preço</option>{(purpose==="venda"?[250000,500000,750000,1000000,2000000,5000000]:[1000,2000,3000,5000,10000]).map(v=><option key={v} value={v}>Até {v.toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0})}</option>)}</select>
 </div><div className="eh-search-actions"><button className="eh-gold" type="submit"><Search size={19}/> Buscar imóveis</button><button type="button" className="eh-more" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}><SlidersHorizontal size={19}/><span>{expanded?"Menos":"Filtros"}</span></button></div></form>;
}
