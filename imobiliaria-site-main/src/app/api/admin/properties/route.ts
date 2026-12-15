import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { computePublicCoordinates } from "@/lib/location";
import { getAdminProperties } from "@/lib/properties-service";
import { revalidatePublicCatalog } from "@/lib/revalidate";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { propertyInputSchema } from "@/lib/validation";

async function ensureUniqueSlug(
  baseSlug: string,
  excludeId?: string
): Promise<string> {
  const service = createSupabaseServiceClient();
  if (!service) return baseSlug;

  let candidate = baseSlug || "imovel";
  let suffix = 1;

  while (suffix < 50) {
    let query = service
      .from("properties")
      .select("id")
      .eq("slug", candidate);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data } = await query.maybeSingle();
    if (!data) return candidate;

    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }

  return `${baseSlug}-${Date.now().toString(36)}`;
}

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const items = await getAdminProperties();
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const service = createSupabaseServiceClient();
  if (!service) {
    return NextResponse.json(
      { error: "Chave secreta do Supabase (SUPABASE_SECRET_KEY) não configurada." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "JSON inválido." },
      { status: 400 }
    );
  }

  const parsed = propertyInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Dados inválidos.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const rawSlug = data.slug
    ? slugify(data.slug)
    : slugify(`${data.title}-${data.neighborhood}`);
  const uniqueSlug = await ensureUniqueSlug(rawSlug);

  const { publicLat, publicLng } = computePublicCoordinates(
    data.latitude,
    data.longitude,
    data.location_precision,
    uniqueSlug
  );

  const insertPayload: Record<string, unknown> = {
    slug: uniqueSlug,
    title: data.title,
    property_type: data.property_type,
    purpose: data.purpose,
    status: data.status,
    published: data.published,
    featured: data.featured,
    published_at: data.published ? new Date().toISOString() : null,
    price: data.price,
    condo_fee: data.condo_fee,
    iptu: data.iptu,
    neighborhood: data.neighborhood,
    city: data.city,
    state: data.state.toUpperCase(),
    location_precision: data.location_precision,
    public_latitude: publicLat,
    public_longitude: publicLng,
    total_area: data.total_area,
    built_area: data.built_area,
    bedrooms: data.bedrooms,
    suites: data.suites,
    bathrooms: data.bathrooms,
    parking_spaces: data.parking_spaces,
    living_rooms: data.living_rooms,
    has_pool: data.has_pool,
    has_barbecue: data.has_barbecue,
    has_gourmet_balcony: data.has_gourmet_balcony,
    has_air_conditioning: data.has_air_conditioning,
    is_furnished: data.is_furnished,
    extra_features: data.extra_features,
    description: data.description,
    seo_title: data.seo_title || null,
    seo_description: data.seo_description || null,
  };

  if (data.code && data.code.trim().length > 0) {
    insertPayload.code = data.code.trim().toUpperCase();
  }

  const { data: created, error: insertError } = await service
    .from("properties")
    .insert(insertPayload)
    .select("*")
    .single();

  if (insertError || !created) {
    const isDuplicateCode = insertError?.message?.includes("code");
    return NextResponse.json(
      {
        error: isDuplicateCode
          ? "Já existe um imóvel com este código."
          : insertError?.message || "Erro ao cadastrar imóvel.",
      },
      { status: 400 }
    );
  }

  await service.from("property_private_locations").upsert({
    property_id: created.id,
    cep: data.cep || null,
    street: data.street || null,
    street_number: data.street_number || null,
    exact_latitude: data.latitude ?? null,
    exact_longitude: data.longitude ?? null,
  });

  revalidatePublicCatalog(created.slug);

  return NextResponse.json({ property: created }, { status: 201 });
}
