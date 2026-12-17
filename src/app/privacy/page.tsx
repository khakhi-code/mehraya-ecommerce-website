import { PageHero } from "@/components/ui/page-hero";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy" italic="policy." description="Last updated December 2026" />
      <div className="shell max-w-3xl space-y-8 py-16 text-sm leading-[1.9] text-muted lg:py-24">
        <p>MEHRAYA respects your privacy. This policy explains what we collect, why we collect it, and how we keep it safe.</p>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">What we collect</h2><p>Your name, email, phone, delivery address, order history and, if you choose to save them, payment references. We also collect anonymous usage data to improve the store.</p></section>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">How we use it</h2><p>To process and deliver your orders, answer your questions, and — only if you opt in — send you collection news. We never sell your personal information.</p></section>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">Cookies & accounts</h2><p>We use a secure, HTTP-only session cookie to keep you signed in and another to remember your shopping bag. You can disable cookies in your browser, though some features may stop working.</p></section>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">Your choices</h2><p>You can update your details in your account at any time, unsubscribe from our newsletter with one click, or ask us to delete your account by writing to hello@mehraya.pk.</p></section>
        <section><h2 className="display mb-2 text-2xl text-ink dark:text-cream">Security</h2><p>Passwords are stored as salted hashes, never in plain text. Our checkout uses encrypted connections and we limit access to customer data to the people who need it.</p></section>
        <p className="border-t border-line pt-6 text-xs">Questions about this policy? Email <span className="text-clay">hello@mehraya.pk</span>.</p>
      </div>
    </>
  );
}
