import Link from "next/link";
import { ArrowRight, HeartHandshake, Leaf, Scissors, Sparkles } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";

export const metadata = { title: "Our Story", description: "The story behind MEHRAYA — considered, ready-to-wear clothing rooted in craft." };

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="Our story" title="Made with" italic="intention." description="MEHRAYA began with a simple idea: getting dressed should feel like coming home to yourself." />

      <section className="shell grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/categories/women-pret.webp" alt="Our craft" className="h-full w-full object-cover" />
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div>
            <p className="eyebrow">Where it started</p>
            <h2 className="display mt-4 text-5xl leading-tight sm:text-6xl">Clothes that carry <em className="text-clay">a story</em>.</h2>
            <p className="mt-7 text-sm leading-[1.9] text-muted">
              We grew up around fabric — the sound of a sewing machine, the weight of a good dupatta, the way a well-cut kurta changes how you stand. MEHRAYA is our way of bringing that feeling into everyday life.
            </p>
            <p className="mt-4 text-sm leading-[1.9] text-muted">
              Every piece starts with cloth we would choose for ourselves. We work in small runs, cut considered silhouettes and finish each garment so it arrives ready to wear — no alterations, no waiting.
            </p>
            <Link href="/shop" className="btn-outline mt-9">See the collection <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-line bg-[var(--bg-alt)] py-20 lg:py-24">
        <div className="shell grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Scissors, title: "Considered cutting", text: "Silhouettes drawn for real bodies and real days." },
            { icon: Leaf, title: "Honest fabrics", text: "Breathable cotton, fluid crepe and raw silk." },
            { icon: HeartHandshake, title: "Made with care", text: "Small runs, finished by hand where it matters." },
            { icon: Sparkles, title: "Ready to wear", text: "Stitched and sized, so you can wear it today." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="h-7 w-7 text-clay" strokeWidth={1.2} />
              <h3 className="display mt-5 text-2xl">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell py-20 text-center lg:py-28">
        <p className="eyebrow">Come say hello</p>
        <h2 className="display mx-auto mt-4 max-w-3xl text-5xl leading-tight sm:text-6xl">We'd love to know what you <em className="text-clay">think</em>.</h2>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="btn-primary">Get in touch</Link>
          <Link href="/shop" className="btn-outline">Shop the edit</Link>
        </div>
      </section>
    </>
  );
}
