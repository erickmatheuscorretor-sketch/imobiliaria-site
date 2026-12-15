import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import type {
  AdminPropertyDetail,
  LeadRow,
  MediaBucket,
  PropertyImageRow,
  PropertyImageWithUrl,
  PropertyPrivateLocationRow,
  PropertyPurpose,
  PropertyRow,
  PropertyStatus,
  PropertyType,
  PropertyWithImages,
} from "@/types/database";

export interface PublicCatalogFilters {
  purpose?: PropertyPurpose;
  property_type?: PropertyType;
  neighborhood?: string;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  code?: string;
  luxury?: boolean;
  sort?: "recent" | "price_asc" | "price_desc";
  page?: number;
  pageSize?: number;
}

export interface AdminCatalogFilters {
  neighborhood?: string;
  purpose?: PropertyPurpose;
  status?: PropertyStatus;
  property_type?: PropertyType;
  search?: string;
}

function buildPublicImageUrl(bucket: MediaBucket, storagePath: string): string {
  const { url } = getSupabasePublicConfig();
  if (!url) return "";
  return `${url}/storage/v1/object/public/${bucket}/${storagePath}`;
}

async function resolveImageUrlsForAdmin(
  images: PropertyImageRow[]
): Promise<PropertyImageWithUrl[]> {
  const serviceClient = createSupabaseServiceClient();

  const sorted = [...images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  const resolved = await Promise.all(
    sorted.map(async (img) => {
      if (img.bucket === "property-media-public") {
        return {
          ...img,
          url: buildPublicImageUrl(img.bucket, img.storage_path),
        };
      }

      if (serviceClient) {
        const { data } = await serviceClient.storage
          .from("property-media-private")
          .createSignedUrl(img.storage_path, 3600);
        return {
          ...img,
          url: data?.signedUrl || "",
        };
      }

      return { ...img, url: "" };
    })
  );

  return resolved;
}

function resolvePublicImageUrls(images: PropertyImageRow[]): PropertyImageWithUrl[] {
  return [...images]
    .filter((img) => img.bucket === "property-media-public")
    .sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.sort_order - b.sort_order;
    })
    .map((img) => ({
      ...img,
      url: buildPublicImageUrl(img.bucket, img.storage_path),
    }));
}

export async function getFeaturedPublicProperties(
  limit = 6
): Promise<PropertyWithImages[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data: properties, error } = await supabase
    .from("properties")
    .select("*")
    .eq("published", true)
    .eq("status", "disponivel")
    .order("featured", { ascending: false })
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !properties || properties.length === 0) return [];

  const propertyIds = properties.map((p) => p.id);
  const { data: images } = await supabase
    .from("property_images")
    .select("*")
    .in("property_id", propertyIds);

  const imagesByProperty = new Map<string, PropertyImageRow[]>();
  for (const img of (images as PropertyImageRow[] | null) ?? []) {
    const list = imagesByProperty.get(img.property_id) ?? [];
    list.push(img);
    imagesByProperty.set(img.property_id, list);
  }

  return (properties as PropertyRow[]).map((prop) => ({
    ...prop,
    images: resolvePublicImageUrls(imagesByProperty.get(prop.id) ?? []),
  }));
}

export async function getPublicNeighborhoods(): Promise<string[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("properties")
    .select("neighborhood")
    .eq("published", true)
    .eq("status", "disponivel");

  if (!data) return [];
  const unique = new Set(
    data
      .map((row) => row.neighborhood?.trim())
      .filter((val): val is string => Boolean(val))
  );
  return Array.from(unique).sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export async function searchPublicProperties(filters: PublicCatalogFilters): Promise<{
  items: PropertyWithImages[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, filters.pageSize ?? 12));

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { items: [], total: 0, page, pageSize };
  }

  let query = supabase
    .from("properties")
    .select("*", { count: "exact" })
    .eq("published", true)
    .eq("status", "disponivel");

  if (filters.purpose) {
    query = query.eq("purpose", filters.purpose);
  }
  if (filters.property_type) {
    query = query.eq("property_type", filters.property_type);
  }
  if (filters.neighborhood) {
    query = query.ilike("neighborhood", `%${filters.neighborhood.trim()}%`);
  }
  if (typeof filters.min_price === "number" && Number.isFinite(filters.min_price)) {
    query = query.gte("price", filters.min_price);
  }
  if (typeof filters.max_price === "number" && Number.isFinite(filters.max_price)) {
    query = query.lte("price", filters.max_price);
  }
  if (typeof filters.bedrooms === "number" && filters.bedrooms > 0) {
    query = query.gte("bedrooms", filters.bedrooms);
  }
  if (filters.code) {
    query = query.ilike("code", `%${filters.code.trim()}%`);
  }
  if (filters.luxury) {
    query = query.or("property_type.eq.luxo,price.gte.1000000");
  }

  if (filters.sort === "price_asc") {
    query = query.order("price", { ascending: true });
  } else if (filters.sort === "price_desc") {
    query = query.order("price", { ascending: false });
  } else {
    query = query
      .order("featured", { ascending: false })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data: properties, count, error } = await query;

  if (error || !properties || properties.length === 0) {
    return { items: [], total: count ?? 0, page, pageSize };
  }

  const ids = properties.map((p) => p.id);
  const { data: images } = await supabase
    .from("property_images")
    .select("*")
    .in("property_id", ids);

  const imagesByProperty = new Map<string, PropertyImageRow[]>();
  for (const img of (images as PropertyImageRow[] | null) ?? []) {
    const list = imagesByProperty.get(img.property_id) ?? [];
    list.push(img);
    imagesByProperty.set(img.property_id, list);
  }

  const items = (properties as PropertyRow[]).map((prop) => ({
    ...prop,
    images: resolvePublicImageUrls(imagesByProperty.get(prop.id) ?? []),
  }));

  return {
    items,
    total: count ?? items.length,
    page,
    pageSize,
  };
}

export async function getPublicPropertyBySlug(
  slug: string
): Promise<PropertyWithImages | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: property, error } = await supabase
    .from("properties")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .eq("status", "disponivel")
    .maybeSingle<PropertyRow>();

  if (error || !property) return null;

  const { data: images } = await supabase
    .from("property_images")
    .select("*")
    .eq("property_id", property.id);

  return {
    ...property,
    images: resolvePublicImageUrls((images as PropertyImageRow[] | null) ?? []),
  };
}

export async function getSimilarPublicProperties(
  property: PropertyRow,
  limit = 3
): Promise<PropertyWithImages[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data: candidates } = await supabase
    .from("properties")
    .select("*")
    .eq("published", true)
    .eq("status", "disponivel")
    .eq("purpose", property.purpose)
    .neq("id", property.id)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit * 2);

  if (!candidates || candidates.length === 0) return [];

  // Prioriza mesmo tipo ou mesmo bairro
  const ranked = [...(candidates as PropertyRow[])].sort((a, b) => {
    const scoreA =
      (a.property_type === property.property_type ? 2 : 0) +
      (a.neighborhood === property.neighborhood ? 1 : 0);
    const scoreB =
      (b.property_type === property.property_type ? 2 : 0) +
      (b.neighborhood === property.neighborhood ? 1 : 0);
    return scoreB - scoreA;
  });

  const selected = ranked.slice(0, limit);
  const ids = selected.map((p) => p.id);

  const { data: images } = await supabase
    .from("property_images")
    .select("*")
    .in("property_id", ids);

  const imagesByProperty = new Map<string, PropertyImageRow[]>();
  for (const img of (images as PropertyImageRow[] | null) ?? []) {
    const list = imagesByProperty.get(img.property_id) ?? [];
    list.push(img);
    imagesByProperty.set(img.property_id, list);
  }

  return selected.map((prop) => ({
    ...prop,
    images: resolvePublicImageUrls(imagesByProperty.get(prop.id) ?? []),
  }));
}

export async function getPublicSitemapProperties(): Promise<
  Array<{ slug: string; updated_at: string }>
> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("properties")
    .select("slug, updated_at")
    .eq("published", true)
    .eq("status", "disponivel")
    .order("updated_at", { ascending: false });

  return (data as Array<{ slug: string; updated_at: string }> | null) ?? [];
}

// ============================================================================
// Admin Queries & Storage Sync
// ============================================================================

export async function getAdminDashboardData() {
  const service = createSupabaseServiceClient();
  if (!service) {
    return {
      stats: {
        total: 0,
        published: 0,
        available: 0,
        sold: 0,
        rented: 0,
        drafts: 0,
        leadsCount: 0,
        newLeadsCount: 0,
      },
      topViewed: [] as PropertyRow[],
      recentLeads: [] as LeadRow[],
    };
  }

  const [{ data: properties }, { data: leads }] = await Promise.all([
    service
      .from("properties")
      .select("*")
      .order("views_count", { ascending: false }),
    service
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const props = (properties as PropertyRow[] | null) ?? [];
  const leadRows = (leads as LeadRow[] | null) ?? [];

  const stats = {
    total: props.length,
    published: props.filter((p) => p.published).length,
    available: props.filter((p) => p.status === "disponivel").length,
    sold: props.filter((p) => p.status === "vendido").length,
    rented: props.filter((p) => p.status === "alugado").length,
    drafts: props.filter((p) => !p.published).length,
    leadsCount: leadRows.length,
    newLeadsCount: leadRows.filter((l) => l.status === "novo").length,
  };

  return {
    stats,
    topViewed: props.slice(0, 5),
    recentLeads: leadRows.slice(0, 5),
  };
}

export async function getAdminProperties(
  filters: AdminCatalogFilters = {}
): Promise<PropertyWithImages[]> {
  const service = createSupabaseServiceClient();
  if (!service) return [];

  let query = service
    .from("properties")
    .select("*")
    .order("updated_at", { ascending: false });

  if (filters.neighborhood) {
    query = query.ilike("neighborhood", `%${filters.neighborhood.trim()}%`);
  }
  if (filters.purpose) {
    query = query.eq("purpose", filters.purpose);
  }
  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.property_type) {
    query = query.eq("property_type", filters.property_type);
  }
  if (filters.search) {
    const term = filters.search.trim();
    query = query.or(`title.ilike.%${term}%,code.ilike.%${term}%`);
  }

  const { data: properties } = await query;
  if (!properties || properties.length === 0) return [];

  const ids = properties.map((p) => p.id);
  const { data: images } = await service
    .from("property_images")
    .select("*")
    .in("property_id", ids);

  const imagesByProperty = new Map<string, PropertyImageRow[]>();
  for (const img of (images as PropertyImageRow[] | null) ?? []) {
    const list = imagesByProperty.get(img.property_id) ?? [];
    list.push(img);
    imagesByProperty.set(img.property_id, list);
  }

  return Promise.all(
    (properties as PropertyRow[]).map(async (prop) => ({
      ...prop,
      images: await resolveImageUrlsForAdmin(imagesByProperty.get(prop.id) ?? []),
    }))
  );
}

export async function getAdminPropertyById(
  id: string
): Promise<AdminPropertyDetail | null> {
  const service = createSupabaseServiceClient();
  if (!service) return null;

  const { data: property } = await service
    .from("properties")
    .select("*")
    .eq("id", id)
    .maybeSingle<PropertyRow>();

  if (!property) return null;

  const [{ data: images }, { data: privateLoc }] = await Promise.all([
    service
      .from("property_images")
      .select("*")
      .eq("property_id", property.id),
    service
      .from("property_private_locations")
      .select("*")
      .eq("property_id", property.id)
      .maybeSingle<PropertyPrivateLocationRow>(),
  ]);

  return {
    ...property,
    images: await resolveImageUrlsForAdmin((images as PropertyImageRow[] | null) ?? []),
    private_location: privateLoc ?? null,
  };
}

/**
 * Ensures storage bucket alignment: only `published === true && status === "disponivel"`
 * properties expose images in `property-media-public`. All others remain in
 * `property-media-private`.
 */
export async function syncPropertyImagesBucket(
  propertyId: string,
  shouldBePublic: boolean
): Promise<void> {
  const service = createSupabaseServiceClient();
  if (!service) return;

  const targetBucket: MediaBucket = shouldBePublic
    ? "property-media-public"
    : "property-media-private";

  const { data: images } = await service
    .from("property_images")
    .select("*")
    .eq("property_id", propertyId);

  if (!images || images.length === 0) return;

  for (const img of images as PropertyImageRow[]) {
    if (img.bucket === targetBucket) continue;

    const { data: downloaded, error: downloadError } = await service.storage
      .from(img.bucket)
      .download(img.storage_path);

    if (downloadError || !downloaded) {
      continue;
    }

    const arrayBuffer = await downloaded.arrayBuffer();
    const { error: uploadError } = await service.storage
      .from(targetBucket)
      .upload(img.storage_path, arrayBuffer, {
        contentType: downloaded.type || "image/webp",
        upsert: true,
      });

    if (!uploadError) {
      await service
        .from("property_images")
        .update({ bucket: targetBucket })
        .eq("id", img.id);

      await service.storage.from(img.bucket).remove([img.storage_path]);
    }
  }
}

export async function getAdminLeads(): Promise<LeadRow[]> {
  const service = createSupabaseServiceClient();
  if (!service) return [];

  const { data } = await service
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  return (data as LeadRow[] | null) ?? [];
}
