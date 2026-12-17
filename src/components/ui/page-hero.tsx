import Link from "next/link";

export function PageHero({ eyebrow, title, italic, description }: { eyebrow: string; title: string; italic?: string; description?: string }) {
  return (
    <section className="border-b border-line bg-[var(--bg-alt)]">
      <div className="shell py-16 lg:py-24">
        <div className="flex items-center gap-3"><span className="h-px w-8 bg-clay" /><p className="eyebrow">{eyebrow}</p></div>
        <h1 className="display mt-5 text-6xl leading-[0.95] sm:text-8xl">{title} {italic && <em className="block text-clay">{italic}</em>}</h1>
        {description && <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted">{description}</p>}
        <div className="mt-6 flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted"><Link href="/" className="hover:text-clay">Home</Link><span>/</span><span>{title}</span></div>
      </div>
    </section>
  );
}
