export type PropertyType =
  | "casa"
  | "apartamento"
  | "condominio_fechado"
  | "terreno"
  | "comercial"
  | "luxo";

export type PropertyPurpose = "venda" | "locacao";

export type PropertyStatus =
  | "disponivel"
  | "reservado"
  | "vendido"
  | "alugado";

export type LocationPrecision = "exact" | "approximate";

export type LeadStatus = "novo" | "em_atendimento" | "concluido";

export type MediaBucket = "property-media-public" | "property-media-private";

export interface PropertyImageRow {
  id: string;
  property_id: string;
  storage_path: string;
  bucket: MediaBucket;
  is_primary: boolean;
  sort_order: number;
  alt_text: string;
  created_at: string;
}

export interface PropertyImageWithUrl extends PropertyImageRow {
  url: string;
}

export interface PropertyRow {
  id: string;
  code: string;
  slug: string;
  title: string;
  property_type: PropertyType;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  published: boolean;
  featured: boolean;
  published_at: string | null;
  price: number;
  condo_fee: number | null;
  iptu: number | null;
  neighborhood: string;
  city: string;
  state: string;
  location_precision: LocationPrecision;
  public_latitude: number | null;
  public_longitude: number | null;
  total_area: number | null;
  built_area: number | null;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  living_rooms: number;
  has_pool: boolean;
  has_barbecue: boolean;
  has_gourmet_balcony: boolean;
  has_air_conditioning: boolean;
  is_furnished: boolean;
  extra_features: string[];
  description: string;
  seo_title: string | null;
  seo_description: string | null;
  views_count: number;
  created_at: string;
  updated_at: string;
}

export interface PropertyPrivateLocationRow {
  property_id: string;
  cep: string | null;
  street: string | null;
  street_number: string | null;
  exact_latitude: number | null;
  exact_longitude: number | null;
  updated_at: string;
}

export interface PropertyWithImages extends PropertyRow {
  images: PropertyImageWithUrl[];
}

export interface AdminPropertyDetail extends PropertyWithImages {
  private_location: PropertyPrivateLocationRow | null;
}

export interface LeadRow {
  id: string;
  property_id: string | null;
  property_title: string | null;
  property_code: string | null;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  source_url: string | null;
  lgpd_consent: boolean;
  status: LeadStatus;
  created_at: string;
  updated_at: string;
}

export interface AdminUserRow {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  created_at: string;
}
