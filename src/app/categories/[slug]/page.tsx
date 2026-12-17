import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getCategoryBySlug, getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category || !category.isActive) notFound();
  const { products } = await getProducts({ category: slug, limit: 24 });

  return (
    <>
      <section className="relative overflow-hidden bg-cocoa">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {category.image && <img src={category.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 to-ink/20" />
        <div className="shell relative py-24 text-cream lg:py-32">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">Collection</p>
          <h1 className="display mt-4 text-6xl leading-none sm:text-8xl">{category.name}</h1>
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/75">{category.description}</p>
          {category.children.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {category.children.map((c) => (
                <Link key={c.id} href={`/categories/${c.slug}`} className="chip border-cream/30 text-cream hover:border-cream hover:bg-cream hover:text-ink">
                  {c.name} <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="shell py-16 lg:py-24">
        <div className="mb-10 flex items-end justify-between gap-5">
          <div>
            <p className="eyebrow">{products.length} pieces</p>
            <h2 className="display mt-2 text-4xl">The {category.name} edit</h2>
          </div>
          <Link href="/shop" className="text-[11px] font-semibold uppercase tracking-[0.16em] hover:text-clay">Shop all</Link>
        </div>
        {products.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        ) : (
          <Reveal>
            <div className="border border-line py-20 text-center">
              <p className="display text-3xl">Nothing here just yet.</p>
              <Link href="/shop" className="btn-outline mt-6">Browse everything</Link>
            </div>
          </Reveal>
        )}
      </section>
    </>
  );
}
