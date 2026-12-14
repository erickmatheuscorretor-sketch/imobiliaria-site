import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { formatAreaSqm, formatCurrencyBRL, slugify } from "@/lib/format";
import {
  sanitizeAndOptimizeImage,
  validateImageUploadMeta,
} from "@/lib/image-processing";
import { computePublicCoordinates } from "@/lib/location";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  getSupabasePublicConfig,
  getSupabaseServiceConfig,
  isValidSupabasePublishableKey,
  isValidSupabaseSecretKey,
  isValidSupabaseUrl,
} from "@/lib/supabase/config";
import { leadInputSchema, propertyInputSchema } from "@/lib/validation";
import {
  buildPropertyWhatsAppMessage,
  buildPropertyWhatsAppUrl,
} from "@/lib/whatsapp";

describe("Formatação BRL, m² e URL amigável", () => {
  it("formata valores em reais corretamente", () => {
    expect(formatCurrencyBRL(1450000)).toContain("1.450.000");
    expect(formatCurrencyBRL(null)).toBe("Sob consulta");
  });

  it("formata áreas em m²", () => {
    expect(formatAreaSqm(320)).toBe("320 m²");
    expect(formatAreaSqm(450.5)).toBe("450,5 m²");
    expect(formatAreaSqm(null)).toBe("—");
  });

  it("gera slugs limpos sem acentos", () => {
    expect(slugify("Casa Alto Padrão — Parque do Povo!")).toBe(
      "casa-alto-padrao-parque-do-povo"
    );
  });
});

describe("WhatsApp dinâmico por imóvel", () => {
  it("gera mensagem seguindo o modelo exato com URL encoding", () => {
    const msg = buildPropertyWhatsAppMessage({
      title: "Casa Contemporânea Parque do Povo",
      code: "EH-1001",
      price: 2100000,
      purpose: "venda",
    });

    expect(msg).toContain("Olá, Erick!");
    expect(msg).toContain("Casa Contemporânea Parque do Povo");
    expect(msg).toContain("código EH-1001");
    expect(msg).toContain("2.100.000");

    const url = buildPropertyWhatsAppUrl({
      title: "Casa Contemporânea Parque do Povo",
      code: "EH-1001",
      price: 2100000,
    });
    expect(url.startsWith("https://wa.me/5518991901374?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1])).toContain("EH-1001");
  });
});

describe("Privacidade de localização pública", () => {
  it("ofusca coordenadas quando location_precision é approximate", () => {
    const exactLat = -22.125612;
    const exactLng = -51.388945;
    const { publicLat, publicLng } = computePublicCoordinates(
      exactLat,
      exactLng,
      "approximate",
      "casa-teste-pp"
    );

    expect(publicLat).not.toBeNull();
    expect(publicLng).not.toBeNull();
    expect(publicLat).not.toBe(exactLat);
    expect(publicLng).not.toBe(exactLng);
    // Deve permanecer no entorno do bairro (~0.002-0.004 graus)
    expect(Math.abs((publicLat ?? 0) - exactLat)).toBeLessThan(0.01);
  });

  it("preserva coordenadas quando location_precision é exact", () => {
    const { publicLat, publicLng } = computePublicCoordinates(
      -22.1256,
      -51.3889,
      "exact",
      "casa-exata"
    );
    expect(publicLat).toBe(-22.1256);
    expect(publicLng).toBe(-51.3889);
  });
});

describe("Validação de formulários e segurança antispam", () => {
  it("rejeita lead sem consentimento LGPD ou com honeypot preenchido", () => {
    const missingConsent = leadInputSchema.safeParse({
      name: "Carlos Silva",
      phone: "(18) 99999-8888",
      message: "Gostaria de visitar o imóvel.",
      lgpd_consent: false,
    });
    expect(missingConsent.success).toBe(false);

    const botAttempt = leadInputSchema.safeParse({
      name: "Bot",
      phone: "18999998888",
      message: "Spam message",
      lgpd_consent: true,
      website: "https://spam.example",
    });
    expect(botAttempt.success).toBe(false);
  });

  it("valida cadastro válido de imóvel", () => {
    const parsed = propertyInputSchema.safeParse({
      title: "Residência Alto Padrão no Jardim Bongiovani",
      property_type: "casa",
      purpose: "venda",
      status: "disponivel",
      published: false,
      featured: true,
      price: "1850000",
      neighborhood: "Jardim Bongiovani",
      bedrooms: 4,
      suites: 4,
      bathrooms: 5,
      parking_spaces: 4,
    });
    expect(parsed.success).toBe(true);
  });

  it("aplica rate limit por chave", () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });

  it("valida URL e novas chaves do Supabase (sb_publishable_ e sb_secret_) corretamente", () => {
    expect(isValidSupabaseUrl("https://abcxyz.supabase.co")).toBe(true);
    expect(isValidSupabaseUrl("https://SEU-PROJETO.supabase.co")).toBe(false);
    expect(isValidSupabaseUrl("")).toBe(false);

    expect(
      isValidSupabasePublishableKey("sb_publishable_1234567890abcdefghij")
    ).toBe(true);
    expect(
      isValidSupabasePublishableKey(
        "sb_publishable_COLE_AQUI_SUA_CHAVE_PUBLICAVEL"
      )
    ).toBe(false);
    expect(
      isValidSupabasePublishableKey("sb_secret_1234567890abcdefghij")
    ).toBe(false);
    expect(isValidSupabasePublishableKey("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9")).toBe(
      false
    );

    expect(isValidSupabaseSecretKey("sb_secret_1234567890abcdefghij")).toBe(
      true
    );
    expect(
      isValidSupabaseSecretKey("sb_secret_COLE_AQUI_SUA_CHAVE_SECRETA")
    ).toBe(false);
    expect(
      isValidSupabaseSecretKey("sb_publishable_1234567890abcdefghij")
    ).toBe(false);

    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevPub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const prevSec = process.env.SUPABASE_SECRET_KEY;

    try {
      process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abcxyz.supabase.co";
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
        "sb_publishable_1234567890abcdefghij";
      process.env.SUPABASE_SECRET_KEY = "sb_secret_1234567890abcdefghij";

      const pub = getSupabasePublicConfig();
      expect(pub.configured).toBe(true);
      expect(pub.publishableKey).toBe("sb_publishable_1234567890abcdefghij");

      const svc = getSupabaseServiceConfig();
      expect(svc.configured).toBe(true);
      expect(svc.secretKey).toBe("sb_secret_1234567890abcdefghij");
    } finally {
      process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevPub;
      process.env.SUPABASE_SECRET_KEY = prevSec;
    }
  });
});

describe("Processamento de imagem e remoção de EXIF", () => {
  it("rejeita mime types inválidos ou arquivos vazios", () => {
    expect(() => validateImageUploadMeta("image/svg+xml", 1024)).toThrow();
    expect(() => validateImageUploadMeta("image/jpeg", 0)).toThrow();
    expect(() =>
      validateImageUploadMeta("image/webp", 1024 * 100)
    ).not.toThrow();
  });

  it("remove metadados EXIF e converte para WebP", async () => {
    const jpegWithExif = await sharp({
      create: {
        width: 120,
        height: 80,
        channels: 3,
        background: { r: 30, g: 58, b: 95 },
      },
    })
      .withMetadata({
        exif: {
          IFD0: {
            Artist: "Camera Owner",
            Software: "Test Camera",
          },
        },
      })
      .jpeg()
      .toBuffer();

    const beforeMeta = await sharp(jpegWithExif).metadata();
    expect(beforeMeta.exif).toBeDefined();

    const sanitized = await sanitizeAndOptimizeImage(jpegWithExif);
    expect(sanitized.contentType).toBe("image/webp");

    const afterMeta = await sharp(sanitized.buffer).metadata();
    expect(afterMeta.format).toBe("webp");
    expect(afterMeta.exif).toBeUndefined();
  });
});
