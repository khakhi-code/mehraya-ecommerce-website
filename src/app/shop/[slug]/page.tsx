import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductDetail, type DetailProduct } from "@/components/product/product-detail";
import { ProductCard } from "@/components/product/product-card";
import { getProductBySlug, getRecommendations } from "@/lib/queries";
import { getStoreSettings } from "@/lib/money";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.shortDescription || p.description.slice(0, 160),
    openGraph: { title: p.name, description: p.shortDescription, images: p.image ? [p.image] : [] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const [recommendations, settings] = await Promise.all([getRecommendations(p.id, 4), getStoreSettings()]);
  const product: DetailProduct = {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    shortDescription: p.shortDescription,
    fabric: p.fabric,
    material: p.material,
    fit: p.fit,
    careInstructions: p.careInstructions,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    image: p.image,
    stock: p.stock,
    ratingAverage: p.ratingAverage,
    ratingCount: p.ratingCount,
    category: p.category,
    variants: p.variants,
    sizeChart: p.sizeChart,
    reviews: p.reviews,
  };
  const delivery = `Delivery in ${settings.deliveryMinDays}–${settings.deliveryMaxDays} working days.`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDescription,
    image: p.image,
    brand: { "@type": "Brand", name: "MEHRAYA" },
    offers: { "@type": "Offer", price: p.price, priceCurrency: settings.currencyCode, availability: p.stock > 0 ? "InStock" : "OutOfStock" },
    ...(p.ratingCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.ratingAverage, reviewCount: p.ratingCount } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail product={product} delivery={delivery} returnsPolicy={settings.returnsPolicy} />
      {recommendations.length > 0 && (
        <section className="shell py-16 lg:py-24">
          <div className="mb-10 flex items-end justify-between gap-5">
            <div>
              <p className="eyebrow">Complete the look</p>
              <h2 className="display mt-3 text-5xl">You may also <em className="text-clay">like</em></h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {recommendations.map((rp, i) => <ProductCard key={rp.id} product={rp} index={i} />)}
          </div>
        </section>
      )}
    </>
  );
}
