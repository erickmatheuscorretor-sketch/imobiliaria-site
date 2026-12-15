import { revalidatePath } from "next/cache";

export function revalidatePublicCatalog(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/imoveis");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/imovel/${slug}`);
  }
}
