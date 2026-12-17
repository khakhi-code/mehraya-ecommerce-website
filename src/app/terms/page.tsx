import { PageHero } from "@/components/ui/page-hero";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of" italic="service." description="Last updated December 2026" />
      <div className="shell max-w-3xl space-y-8 py-16 text-sm leading-[1.9] text-muted lg:py-24">
        <p>By using the MEHRAYA store you agree to the terms below. Please read them carefully.</p>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">Orders & pricing</h2><p>All prices are shown in USD and convert to PKR using the rate displayed in the store. We reserve the right to correct pricing errors and to cancel orders where an item is unavailable. An order is confirmed only when you receive our confirmation email.</p></section>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">Payment</h2><p>Cash on Delivery, bank transfer and mobile wallet payments are accepted as shown at checkout. Orders remain pending until payment is received and verified. Card payments are processed securely once the live gateway is enabled.</p></section>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">Cancellation & returns</h2><p>Orders may be cancelled before dispatch. Returns and exchanges follow the policy on our Shipping & Returns page. Refunds are issued to the original payment method after the returned item is inspected.</p></section>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">Content & intellectual property</h2><p>Product photography, copy and the MEHRAYA name belong to us. Please don't reproduce them without permission.</p></section>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">Limitation of liability</h2><p>We take care to describe products accurately, but colours may vary slightly between screens. Our liability for any order is limited to the amount paid for it.</p></section>
        <p className="border-t border-line pt-6 text-xs">For questions, write to <span className="text-clay">hello@mehraya.pk</span>.</p>
      </div>
    </>
  );
}
