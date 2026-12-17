import Link from "next/link";
import { ArrowRight, ArrowUpRight, PackageCheck, RotateCcw, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import { getCategories, getFeaturedProducts, getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, categories, newest] = await Promise.all([
    getFeaturedProducts(8),
    getCategories(),
    getProducts({ sort: "newest", limit: 4 }),
  ]);
  const shownCategories = categories.filter((c) => !c.parentId).slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[620px] overflow-hidden bg-[#6E5B4B] lg:min-h-[720px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/editorial/hero-editorial.webp"
          alt="The MEHRAYA editorial — modern traditional wear"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2B231D]/90 via-[#2B231D]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2B231D]/40 via-transparent to-transparent" />
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" />

        <div className="relative z-10 flex min-h-[620px] items-center lg:min-h-[720px]">
          <div className="shell w-full">
            <div className="max-w-2xl py-20 text-cream">
              <div className="mb-8 flex items-center gap-3">
                <span className="h-px w-10 bg-gold" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-gold">Spring / Summer Collection</span>
              </div>
              <h1 className="display text-[clamp(3.4rem,7vw,7rem)] leading-[0.95]">
                Threads of <em className="block text-[#E9C9A6]">modern</em> tradition.
              </h1>
              <p className="mt-8 max-w-md text-sm leading-relaxed text-cream/75 sm:text-base">
                Considered silhouettes, honest fabrics and the quiet confidence of things made well. Ready to wear, made to be lived in.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link href="/shop" className="btn bg-cream px-8 text-ink transition hover:bg-clay hover:text-white">
                  Explore the collection <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/shop?sort=newest" className="btn border border-cream/40 px-8 text-cream transition hover:border-cream hover:bg-cream/10">
                  New arrivals
                </Link>
              </div>
              <div className="mt-14 flex flex-wrap gap-8 border-t border-cream/20 pt-6 text-[10px] uppercase tracking-[0.18em] text-cream/60">
                <span>01 / Ready to wear</span>
                <span>02 / Made with care</span>
                <span>03 / Worn everywhere</span>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 right-8 hidden text-[9px] uppercase tracking-[0.3em] text-cream/60 lg:block">
          Scroll to discover
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-line bg-[var(--bg-alt)]">
        <div className="shell grid grid-cols-2 gap-y-6 py-7 lg:grid-cols-4">
          {[
            { icon: Truck, title: "Complimentary shipping", text: "On orders over $50" },
            { icon: RotateCcw, title: "7-day easy returns", text: "No questions asked" },
            { icon: ShieldCheck, title: "Secure checkout", text: "Multiple payment options" },
            { icon: PackageCheck, title: "Stitched & ready", text: "No tailoring required" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3.5">
              <Icon className="h-6 w-6 shrink-0 text-clay" strokeWidth={1.2} />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em]">{title}</p>
                <p className="mt-0.5 text-[11px] text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="shell py-20 lg:py-28">
        <Reveal>
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">Find your lane</p>
              <h2 className="display mt-3 text-5xl leading-none sm:text-6xl">Shop by <em className="text-clay">category</em></h2>
            </div>
            <Link href="/shop" className="group flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
              View everything <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {shownCategories.map((cat, i) => (
            <Reveal key={cat.id} delay={i * 90}>
              <Link href={`/categories/${cat.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image ?? "/images/placeholder-model.svg"}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-cream sm:p-5">
                    <div>
                      <h3 className="display text-2xl sm:text-3xl">{cat.name}</h3>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-cream/70">
                        {cat._count.children > 0 ? `${cat._count.children} collections` : `${cat._count.products} pieces`}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/50 transition group-hover:bg-cream group-hover:text-ink">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured / The Edit */}
      <section className="border-y border-line bg-[var(--bg-alt)] py-20 lg:py-28">
        <div className="shell">
          <Reveal>
            <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow">Curated for you</p>
                <h2 className="display mt-3 text-5xl leading-none sm:text-6xl">The <em className="text-clay">Edit</em></h2>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-muted">
                A small, deliberate selection of the pieces we reach for again and again.
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
          <div className="mt-14 text-center">
            <Link href="/shop" className="btn-outline px-10">Shop the full collection</Link>
          </div>
        </div>
      </section>

      {/* Editorial story */}
      <section className="shell grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/editorial/hero-editorial-mobile.webp" alt="Crafted with care" className="h-full w-full object-cover" />
            <div className="absolute bottom-6 left-6 bg-cream/95 px-5 py-4 backdrop-blur">
              <p className="display text-2xl">Made, not mass-produced.</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div>
            <p className="eyebrow">Our point of view</p>
            <h2 className="display mt-4 text-5xl leading-[1.02] sm:text-6xl">
              Beauty in the <em className="text-clay">details</em> you can feel.
            </h2>
            <p className="mt-7 text-sm leading-[1.9] text-muted">
              A MEHRAYA piece begins with the cloth — breathable cotton, fluid crepe, raw silk — and ends with the small things: a scalloped hem, a considerate seam, a placket finished by hand.
            </p>
            <p className="mt-4 text-sm leading-[1.9] text-muted">
              We cut for real lives, not mannequins. Everything arrives stitched and ready, so the only thing left to do is wear it.
            </p>
            <div className="mt-9 grid grid-cols-3 gap-6 border-t border-line pt-8">
              {[
                { n: "18", l: "Considered pieces" },
                { n: "7", l: "Curated categories" },
                { n: "100%", l: "Stitched & ready" },
              ].map((s) => (
                <div key={s.l}>
                  <p className="display text-4xl text-clay">{s.n}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted">{s.l}</p>
                </div>
              ))}
            </div>
            <Link href="/about" className="btn-outline mt-10 px-9">Read our story</Link>
          </div>
        </Reveal>
      </section>

      {/* New arrivals */}
      <section className="border-t border-line py-20 lg:py-28">
        <div className="shell">
          <Reveal>
            <div className="mb-12 flex items-end justify-between gap-5">
              <div>
                <p className="eyebrow">Just landed</p>
                <h2 className="display mt-3 text-5xl leading-none sm:text-6xl">New <em className="text-clay">arrivals</em></h2>
              </div>
              <Link href="/shop?sort=newest" className="hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] sm:flex">
                See all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {newest.products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* Testimonial band */}
      <section className="bg-ink py-20 text-cream lg:py-24">
        <div className="shell text-center">
          <Sparkles className="mx-auto h-5 w-5 text-gold" strokeWidth={1.2} />
          <div className="mx-auto mt-7 max-w-3xl">
            <div className="mb-5 flex justify-center gap-1">
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-gold text-gold" />)}
            </div>
            <blockquote className="display text-3xl leading-tight sm:text-5xl">
              “The fabric and finishing are even better than the photos. It arrived beautifully packed and fit perfectly.”
            </blockquote>
            <p className="mt-7 text-[10px] uppercase tracking-[0.2em] text-cream/50">Ayesha R. · Verified purchase</p>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="shell py-20 text-center lg:py-28">
        <Reveal>
          <p className="eyebrow">Your next favourite piece</p>
          <h2 className="display mx-auto mt-4 max-w-3xl text-5xl leading-[1.05] sm:text-6xl">
            Good clothes change how you <em className="text-clay">feel</em> in them.
          </h2>
          <Link href="/shop" className="btn-primary mt-9 px-10">Find yours <ArrowRight className="h-4 w-4" /></Link>
        </Reveal>
      </section>
    </>
  );
}
