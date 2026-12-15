import { z } from "zod";

const optionalPositiveNumber = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined || val === "") return null;
    const num = typeof val === "number" ? val : Number(String(val).replace(",", "."));
    return Number.isFinite(num) ? num : NaN;
  })
  .refine((val) => val === null || (!Number.isNaN(val) && val >= 0), {
    message: "Informe um valor numérico válido e não negativo.",
  });

const optionalCoordinate = (min: number, max: number) =>
  z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === null || val === undefined || val === "") return null;
      const num = typeof val === "number" ? val : Number(String(val).replace(",", "."));
      return Number.isFinite(num) ? num : NaN;
    })
    .refine((val) => val === null || (!Number.isNaN(val) && val >= min && val <= max), {
      message: `Coordenada deve estar entre ${min} e ${max}.`,
    });

const nonNegativeInt = z
  .union([z.number(), z.string()])
  .transform((val) => {
    if (val === "") return 0;
    const num = typeof val === "number" ? val : Number(val);
    return Number.isInteger(num) ? num : Math.trunc(num);
  })
  .refine((val) => Number.isFinite(val) && val >= 0 && val <= 99, {
    message: "Informe um número inteiro válido (0 a 99).",
  });

export const propertyInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "O título deve ter pelo menos 5 caracteres.")
    .max(160, "O título deve ter no máximo 160 caracteres."),
  code: z
    .string()
    .trim()
    .max(30, "Código deve ter no máximo 30 caracteres.")
    .optional()
    .or(z.literal("")),
  slug: z
    .string()
    .trim()
    .max(120)
    .optional()
    .or(z.literal("")),
  property_type: z.enum([
    "casa",
    "apartamento",
    "condominio_fechado",
    "terreno",
    "comercial",
    "luxo",
  ]),
  purpose: z.enum(["venda", "locacao"]),
  status: z.enum(["disponivel", "reservado", "vendido", "alugado"]),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),

  price: z
    .union([z.number(), z.string()])
    .transform((val) => (typeof val === "number" ? val : Number(String(val).replace(",", "."))))
    .refine((val) => Number.isFinite(val) && val > 0, {
      message: "Informe um preço válido maior que zero.",
    }),
  condo_fee: optionalPositiveNumber,
  iptu: optionalPositiveNumber,

  // Localização
  cep: z.string().trim().max(15).optional().nullable(),
  street: z.string().trim().max(160).optional().nullable(),
  street_number: z.string().trim().max(30).optional().nullable(),
  neighborhood: z
    .string()
    .trim()
    .min(2, "Informe o bairro do imóvel.")
    .max(100),
  city: z.string().trim().min(2).max(100).default("Presidente Prudente"),
  state: z.string().trim().min(2).max(4).default("SP"),
  location_precision: z.enum(["exact", "approximate"]).default("approximate"),
  latitude: optionalCoordinate(-90, 90),
  longitude: optionalCoordinate(-180, 180),

  // Características
  total_area: optionalPositiveNumber,
  built_area: optionalPositiveNumber,
  bedrooms: nonNegativeInt.default(0),
  suites: nonNegativeInt.default(0),
  bathrooms: nonNegativeInt.default(0),
  parking_spaces: nonNegativeInt.default(0),
  living_rooms: nonNegativeInt.default(0),

  has_pool: z.boolean().default(false),
  has_barbecue: z.boolean().default(false),
  has_gourmet_balcony: z.boolean().default(false),
  has_air_conditioning: z.boolean().default(false),
  is_furnished: z.boolean().default(false),
  extra_features: z.array(z.string().trim().min(1).max(80)).default([]),

  description: z.string().trim().max(8000).default(""),
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
});

export type PropertyInput = z.infer<typeof propertyInputSchema>;

export const leadInputSchema = z.object({
  property_id: z.string().uuid().optional().nullable(),
  property_title: z.string().trim().max(180).optional().nullable(),
  property_code: z.string().trim().max(40).optional().nullable(),
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo.")
    .max(120, "Nome muito longo."),
  phone: z
    .string()
    .trim()
    .min(8, "Informe um telefone ou WhatsApp válido.")
    .max(30, "Telefone inválido.")
    .refine((val) => val.replace(/\D/g, "").length >= 10, {
      message: "Informe DDD e número válidos.",
    }),
  email: z
    .string()
    .trim()
    .email("Informe um e-mail válido.")
    .max(160)
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Escreva uma breve mensagem sobre seu interesse.")
    .max(2000, "Mensagem excede o limite de 2.000 caracteres."),
  source_url: z.string().trim().max(500).optional().nullable(),
  lgpd_consent: z.literal(true, {
    errorMap: () => ({
      message: "É necessário concordar com a Política de Privacidade para enviar.",
    }),
  }),
  // Campo honeypot antispam (deve permanecer vazio)
  website: z.string().max(0).optional().or(z.literal("")),
});

export type LeadInput = z.infer<typeof leadInputSchema>;

export const leadStatusSchema = z.object({
  status: z.enum(["novo", "em_atendimento", "concluido"]),
});
