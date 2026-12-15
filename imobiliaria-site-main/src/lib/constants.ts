import type {
  LeadStatus,
  PropertyPurpose,
  PropertyStatus,
  PropertyType,
} from "@/types/database";

export const BRAND = {
  name: "Erick Hossotani Imóveis",
  brokerName: "Erick Hossotani",
  creci: "CRECI 329556-F",
  city: "Presidente Prudente – SP",
  region: "Presidente Prudente e região",
  services: "Compra, venda e intermediação de imóveis",
  whatsappDisplay: "(18) 99190-1374",
  whatsappNumber: "5518991901374",
  whatsappUrl: "https://wa.me/5518991901374",
  instagramHandle: "@erickhossotani.imoveispp",
  instagramUrl: "https://www.instagram.com/erickhossotani.imoveispp/",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null,
} as const;

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  condominio_fechado: "Condomínio Fechado",
  terreno: "Terreno",
  comercial: "Imóvel Comercial",
  luxo: "Imóvel de Luxo",
};

export const PROPERTY_TYPE_PLURAL_LABELS: Record<PropertyType, string> = {
  casa: "Casas",
  apartamento: "Apartamentos",
  condominio_fechado: "Condomínios Fechados",
  terreno: "Terrenos",
  comercial: "Imóveis Comerciais",
  luxo: "Imóveis de Luxo",
};

export const PURPOSE_LABELS: Record<PropertyPurpose, string> = {
  venda: "Comprar",
  locacao: "Alugar",
};

export const PURPOSE_NOUN_LABELS: Record<PropertyPurpose, string> = {
  venda: "Venda",
  locacao: "Locação",
};

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
  alugado: "Alugado",
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  novo: "Novo",
  em_atendimento: "Em atendimento",
  concluido: "Concluído",
};

export const PRESIDENTE_PRUDENTE_CENTER = {
  lat: -22.1256,
  lng: -51.3889,
} as const;

export const CATEGORIES_LIST: Array<{
  type: PropertyType;
  label: string;
  subtitle: string;
}> = [
  {
    type: "casa",
    label: "Casas",
    subtitle: "Residências contemporâneas com amplitude, privacidade e projeto autoral.",
  },
  {
    type: "apartamento",
    label: "Apartamentos",
    subtitle: "Plantas generosas e vistas privilegiadas nos bairros mais valorizados.",
  },
  {
    type: "condominio_fechado",
    label: "Condomínios Fechados",
    subtitle: "Segurança discreta, áreas verdes e convivência seletiva em Presidente Prudente.",
  },
  {
    type: "terreno",
    label: "Terrenos",
    subtitle: "Lotes selecionados em localizações nobres para projetos sob medida.",
  },
  {
    type: "comercial",
    label: "Imóveis Comerciais",
    subtitle: "Endereços estratégicos para empresas, clínicas e investimentos sólidos.",
  },
  {
    type: "luxo",
    label: "Imóveis de Luxo",
    subtitle: "Curadoria exclusiva de propriedades acima de R$ 1 milhão com padrão singular.",
  },
];
