import type { MetadataRoute } from "next";
import { shop } from "@/lib/api";
import { SITE_URL } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base: MetadataRoute.Sitemap = [{ url: SITE_URL }, { url: `${SITE_URL}/products` }];
  try {
    const { data } = await shop.products({ limit: 500 });
    return [...base, ...data.map((p) => ({ url: `${SITE_URL}/products/${p.slug}` }))];
  } catch { return base; }
}
