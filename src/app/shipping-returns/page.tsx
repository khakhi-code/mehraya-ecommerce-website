import Link from "next/link";
import { PackageCheck, RotateCcw, Truck, Wallet } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shipping & Returns" };

export default async function ShippingReturnsPage() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "store" } });
  return (
    <>
      <PageHero eyebrow="The practical bits" title="Shipping &" italic="returns." description="Clear, simple policies so you can shop with confidence." />
      <div className="shell grid gap-10 py-16 lg:grid-cols-2 lg:py-24">
        <Reveal>
          <div className="card h-full p-8">
            <Truck className="h-7 w-7 text-clay" strokeWidth={1.2} />
            <h2 className="display mt-6 text-4xl">Delivery</h2>
            <ul className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
              <li>• Orders arrive in <strong className="text-ink dark:text-cream">{settings?.deliveryMinDays ?? 3}–{settings?.deliveryMaxDays ?? 5} working days</strong> across Pakistan.</li>
              <li>• Complimentary shipping on orders over <strong className="text-ink dark:text-cream">${settings?.freeShippingThreshold ?? 50}</strong>; a flat ${settings?.standardShippingFee ?? 5.99} below that.</li>
              <li>• Tracking details are emailed as soon as your parcel ships.</li>
              <li>• Delivery areas: major cities and most towns nationwide.</li>
            </ul>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div className="card h-full p-8">
            <RotateCcw className="h-7 w-7 text-clay" strokeWidth={1.2} />
            <h2 className="display mt-6 text-4xl">Returns</h2>
            <p className="mt-6 text-sm leading-[1.9] text-muted">{settings?.returnsPolicy || "Returns accepted within 7 days of delivery for unworn, unwashed items with original tags attached."}</p>
            <ul className="mt-5 space-y-3 text-sm text-muted">
              <li>• Request a return or exchange from your order page.</li>
              <li>• Once received and checked, refunds are issued to your original payment method.</li>
              <li>• Sale items and altered pieces are not eligible.</li>
            </ul>
          </div>
        </Reveal>
        <Reveal>
          <div className="card h-full p-8">
            <Wallet className="h-7 w-7 text-clay" strokeWidth={1.2} />
            <h2 className="display mt-6 text-4xl">Payment</h2>
            <ul className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
              <li>• <strong className="text-ink dark:text-cream">Cash on Delivery</strong> — pay when your parcel arrives.</li>
              <li>• <strong className="text-ink dark:text-cream">Bank Transfer</strong> — share your reference at checkout.</li>
              <li>• <strong className="text-ink dark:text-cream">JazzCash / Easypaisa</strong> — details sent with confirmation.</li>
              <li>• Card checkout is available once the live gateway is configured.</li>
            </ul>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div className="card h-full p-8">
            <PackageCheck className="h-7 w-7 text-clay" strokeWidth={1.2} />
            <h2 className="display mt-6 text-4xl">Need help?</h2>
            <p className="mt-6 text-sm leading-[1.9] text-muted">Our team is happy to help with sizing, delivery questions or a return. Reach us on WhatsApp or email and we'll get back to you within one working day.</p>
            <Link href="/contact" className="btn-outline mt-7">Contact us</Link>
          </div>
        </Reveal>
      </div>
    </>
  );
}
