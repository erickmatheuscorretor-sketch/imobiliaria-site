import { BRAND } from "@/lib/constants";
import { formatCurrencyBRL } from "@/lib/format";

export interface PropertyWhatsAppPayload {
  title: string;
  code: string;
  price: number;
  purpose?: "venda" | "locacao";
  pageUrl?: string;
}

export function buildGeneralWhatsAppUrl(customMessage?: string): string {
  const message =
    customMessage ??
    "Olá, Erick! Visitei seu site e gostaria de conversar sobre imóveis em Presidente Prudente.";
  return `${BRAND.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export function buildPropertyWhatsAppMessage(
  property: PropertyWhatsAppPayload
): string {
  const priceLabel = formatCurrencyBRL(property.price);
  const formattedPrice =
    property.purpose === "locacao" ? `${priceLabel}/mês` : priceLabel;
  const base = `Olá, Erick! Encontrei seu site e gostaria de obter mais informações sobre o imóvel ${property.title}, código ${property.code}, anunciado por ${formattedPrice}. Poderia me passar mais informações?`;
  if (property.pageUrl) {
    return `${base} (${property.pageUrl})`;
  }
  return base;
}

export function buildPropertyWhatsAppUrl(
  property: PropertyWhatsAppPayload
): string {
  return `${BRAND.whatsappUrl}?text=${encodeURIComponent(
    buildPropertyWhatsAppMessage(property)
  )}`;
}
