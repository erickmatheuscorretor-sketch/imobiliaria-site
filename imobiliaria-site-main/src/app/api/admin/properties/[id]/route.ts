import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { computePublicCoordinates } from "@/lib/location";
import {
  getAdminPropertyById,
  syncPropertyImagesBucket,
} from "@/lib/properties-service";
import { revalidatePublicCatalog } from "@/lib/revalidate";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { propertyInputSchema } from "@/lib/validation";
import type { PropertyImageRow } from "@/types/database";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function ensureUniqueSlug(
  baseSlug: string,
  excludeId: string
): Promise<string> {
  const service = createSupabaseServiceClient();
  if (!service) return baseSlug;

  let candidate = baseSlug || "imovel";
  let suffix = 1;

  while (suffix < 50) {
    const { data } = await service
      .from("properties")
      .select("id")
      .eq("slug", candidate)
      .neq("id", excludeId)
      .maybeSingle();

    if (!data) return candidate;
    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }

  return `${baseSlug}-${Date.now().toString(36)}`;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const property = await getAdminPropertyById(id);
  if (!property) {
    return NextResponse.json(
      { error: "Imóvel não encontrado." },
      { status: 404 }
    );
  }

  return NextResponse.json({ property });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

  const { id } = await context.params;
  const existing = await getAdminPropertyById(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Imóvel não encontrado." },
      { status: 404 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  // Suporta alternância rápida de publicação ou destaque
  if (
    typeof body === "object" &&
    body !== null &&
    Object.keys(body).every((k) =>
      ["published", "featured", "status"].includes(k)
    )
  ) {
    const quick = body as {
      published?: boolean;
      featured?: boolean;
      status?: "disponivel" | "reservado" | "vendido" | "alugado";
    };

    const nextPublished =
      typeof quick.published === "boolean"
        ? quick.published
        : existing.published;
    const nextStatus = quick.status ?? existing.status;

    const { data: updated, error } = await service
      .from("properties")
      .update({
        published: nextPublished,
        featured:
          typeof quick.featured === "boolean"
            ? quick.featured
            : existing.featured,
        status: nextStatus,
        published_at:
          nextPublished && !existing.published_at
            ? new Date().toISOString()
            : existing.published_at,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: error?.message || "Erro ao atualizar imóvel." },
        { status: 400 }
      );
    }

    await syncPropertyImagesBucket(
      id,
      Boolean(updated.published && updated.status === "disponivel")
    );
    revalidatePublicCatalog(updated.slug);
    return NextResponse.json({ property: updated });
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
    : existing.slug || slugify(`${data.title}-${data.neighborhood}`);
  const uniqueSlug = await ensureUniqueSlug(rawSlug, id);

  const { publicLat, publicLng } = computePublicCoordinates(
    data.latitude,
    data.longitude,
    data.location_precision,
    uniqueSlug
  );

  const updatePayload: Record<string, unknown> = {
    slug: uniqueSlug,
    title: data.title,
    property_type: data.property_type,
    purpose: data.purpose,
    status: data.status,
    published: data.published,
    featured: data.featured,
    published_at:
      data.published && !existing.published_at
        ? new Date().toISOString()
        : existing.published_at,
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
    updatePayload.code = data.code.trim().toUpperCase();
  }

  const { data: updated, error: updateError } = await service
    .from("properties")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: updateError?.message || "Erro ao salvar alterações." },
      { status: 400 }
    );
  }

  await service.from("property_private_locations").upsert({
    property_id: id,
    cep: data.cep || null,
    street: data.street || null,
    street_number: data.street_number || null,
    exact_latitude: data.latitude ?? null,
    exact_longitude: data.longitude ?? null,
  });

  await syncPropertyImagesBucket(
    id,
    Boolean(updated.published && updated.status === "disponivel")
  );

  revalidatePublicCatalog(existing.slug);
  revalidatePublicCatalog(updated.slug);

  return NextResponse.json({ property: updated });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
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

  const { id } = await context.params;
  const { data: existing } = await service
    .from("properties")
    .select("id, slug")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json(
      { error: "Imóvel não encontrado." },
      { status: 404 }
    );
  }

  const { data: images } = await service
    .from("property_images")
    .select("*")
    .eq("property_id", id);

  if (images && images.length > 0) {
    const publicPaths = (images as PropertyImageRow[])
      .filter((i) => i.bucket === "property-media-public")
      .map((i) => i.storage_path);
    const privatePaths = (images as PropertyImageRow[])
      .filter((i) => i.bucket === "property-media-private")
      .map((i) => i.storage_path);

    if (publicPaths.length > 0) {
      await service.storage.from("property-media-public").remove(publicPaths);
    }
    if (privatePaths.length > 0) {
      await service.storage.from("property-media-private").remove(privatePaths);
    }
  }

  const { error: deleteError } = await service
    .from("properties")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return NextResponse.json(
      { error: "Erro ao excluir imóvel." },
      { status: 500 }
    );
  }

  revalidatePublicCatalog(existing.slug);
  return NextResponse.json({ ok: true });
}
