import { randomUUID } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  sanitizeAndOptimizeImage,
  validateImageUploadMeta,
} from "@/lib/image-processing";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { revalidatePublicCatalog } from "@/lib/revalidate";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import type { MediaBucket, PropertyImageRow } from "@/types/database";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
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
  const { data: property } = await service
    .from("properties")
    .select("id, slug, title, published, status")
    .eq("id", id)
    .maybeSingle();

  if (!property) {
    return NextResponse.json(
      { error: "Imóvel não encontrado." },
      { status: 404 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const altText = String(formData.get("alt_text") || property.title || "").slice(
    0,
    180
  );

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Nenhum arquivo de imagem enviado." },
      { status: 400 }
    );
  }

  try {
    validateImageUploadMeta(file.type, file.size);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Arquivo inválido." },
      { status: 400 }
    );
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());

  let processed;
  try {
    processed = await sanitizeAndOptimizeImage(rawBuffer);
  } catch {
    return NextResponse.json(
      { error: "Não foi possível processar a imagem enviada." },
      { status: 400 }
    );
  }

  const isPublic = Boolean(
    property.published && property.status === "disponivel"
  );
  const bucket: MediaBucket = isPublic
    ? "property-media-public"
    : "property-media-private";

  const storagePath = `${property.id}/${randomUUID()}.${processed.extension}`;

  const { error: uploadError } = await service.storage
    .from(bucket)
    .upload(storagePath, processed.buffer, {
      contentType: processed.contentType,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Falha no envio da imagem: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const { data: existingImages } = await service
    .from("property_images")
    .select("id, sort_order, is_primary")
    .eq("property_id", property.id);

  const count = existingImages?.length ?? 0;
  const hasPrimary = existingImages?.some((img) => img.is_primary) ?? false;
  const maxOrder =
    existingImages?.reduce(
      (max, img) => Math.max(max, img.sort_order ?? 0),
      -1
    ) ?? -1;

  const { data: inserted, error: dbError } = await service
    .from("property_images")
    .insert({
      property_id: property.id,
      storage_path: storagePath,
      bucket,
      is_primary: count === 0 || !hasPrimary,
      sort_order: maxOrder + 1,
      alt_text: altText,
    })
    .select("*")
    .single<PropertyImageRow>();

  if (dbError || !inserted) {
    await service.storage.from(bucket).remove([storagePath]);
    return NextResponse.json(
      { error: "Erro ao registrar imagem no banco de dados." },
      { status: 500 }
    );
  }

  let resolvedUrl = "";
  if (bucket === "property-media-public") {
    const { url } = getSupabasePublicConfig();
    resolvedUrl = `${url}/storage/v1/object/public/${bucket}/${storagePath}`;
  } else {
    const { data: signed } = await service.storage
      .from(bucket)
      .createSignedUrl(storagePath, 3600);
    resolvedUrl = signed?.signedUrl || "";
  }

  revalidatePublicCatalog(property.slug);

  return NextResponse.json(
    {
      image: {
        ...inserted,
        url: resolvedUrl,
      },
    },
    { status: 201 }
  );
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
  const { data: property } = await service
    .from("properties")
    .select("id, slug")
    .eq("id", id)
    .maybeSingle();

  if (!property) {
    return NextResponse.json(
      { error: "Imóvel não encontrado." },
      { status: 404 }
    );
  }

  let body: { orderedIds?: string[]; primaryId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (Array.isArray(body.orderedIds) && body.orderedIds.length > 0) {
    await Promise.all(
      body.orderedIds.map((imageId, index) =>
        service
          .from("property_images")
          .update({ sort_order: index })
          .eq("id", imageId)
          .eq("property_id", id)
      )
    );
  }

  if (body.primaryId) {
    await service
      .from("property_images")
      .update({ is_primary: false })
      .eq("property_id", id);

    await service
      .from("property_images")
      .update({ is_primary: true })
      .eq("id", body.primaryId)
      .eq("property_id", id);
  }

  revalidatePublicCatalog(property.slug);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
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
  const imageId = request.nextUrl.searchParams.get("imageId");

  if (!imageId) {
    return NextResponse.json(
      { error: "imageId é obrigatório." },
      { status: 400 }
    );
  }

  const { data: img } = await service
    .from("property_images")
    .select("*")
    .eq("id", imageId)
    .eq("property_id", id)
    .maybeSingle<PropertyImageRow>();

  if (!img) {
    return NextResponse.json(
      { error: "Fotografia não encontrada." },
      { status: 404 }
    );
  }

  await service.storage.from(img.bucket).remove([img.storage_path]);
  await service.from("property_images").delete().eq("id", img.id);

  if (img.is_primary) {
    const { data: remaining } = await service
      .from("property_images")
      .select("id")
      .eq("property_id", id)
      .order("sort_order", { ascending: true })
      .limit(1);

    if (remaining && remaining[0]) {
      await service
        .from("property_images")
        .update({ is_primary: true })
        .eq("id", remaining[0].id);
    }
  }

  const { data: property } = await service
    .from("properties")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  revalidatePublicCatalog(property?.slug);
  return NextResponse.json({ ok: true });
}
