import type { MetadataRoute } from "next";
import { getPublicSitemapProperties } from "@/lib/properties-service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
  ).replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/imoveis`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/politica-de-privacidade`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/termos-de-uso`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const publicProperties = await getPublicSitemapProperties();

  const propertyRoutes: MetadataRoute.Sitemap = publicProperties.map((prop) => ({
    url: `${baseUrl}/imovel/${prop.slug}`,
    lastModified: prop.updated_at ? new Date(prop.updated_at) : new Date(),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...propertyRoutes];
}
