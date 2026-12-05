import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { shop, ApiError, type ProductDetail } from "@/lib/api";
import ProductView from "@/components/product-view";
import ProductCard from "@/components/product-card";
import { SITE_URL } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string): Promise<ProductDetail | null> {
  try { return await shop.product(slug); } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug).catch(() => null);
  if (!p) return { title: "Product not found" };
  const description = p.summary || p.description?.slice(0, 160) || `${p.name} at Sportinuity Shop`;
  return { title: p.name, description, alternates: { canonical: `/products/${p.slug}` }, openGraph: { title: p.name, description, images: p.coverUrl ? [p.coverUrl] : undefined } };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();
  const prices = p.variants.map((v) => v.priceCents);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.summary || p.description || undefined,
    image: p.images.map((i) => i.url), brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined, url: `${SITE_URL}/products/${p.slug}`,
    offers: prices.length ? {
      "@type": "AggregateOffer", priceCurrency: p.currency, lowPrice: Math.min(...prices) / 100, highPrice: Math.max(...prices) / 100, offerCount: prices.length,
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    } : undefined,
  };
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductView product={p} />
      {p.related?.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-black">You may also like</h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">{p.related.slice(0, 4).map((r) => <li key={r.slug}><ProductCard p={r} /></li>)}</ul>
        </section>
      )}
    </main>
  );
}
