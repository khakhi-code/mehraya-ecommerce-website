"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, CreditCard, Landmark, LockKeyhole, Tag, Truck, Wallet, Banknote } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

type Settings = {
  codEnabled: boolean; cardEnabled: boolean; bankTransferEnabled: boolean; walletEnabled: boolean;
  bankTransferInstructions: string; standardShippingFee: number; freeShippingThreshold: number | null;
  returnsPolicy: string; deliveryMinDays: number; deliveryMaxDays: number;
};

type Address = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string; city: string; state: string; postalCode: string; country: string; isDefault: boolean };

export default function CheckoutPage() {
  const { lines, subtotal, shipping, money, refreshCart } = useStore();
  const { user, loading: authLoading } = useAuth();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [payment, setPayment] = useState("cod");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [applied, setApplied] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<{ orderNumber: string; total: number; trackUrl: string } | null>(null);
  const [form, setForm] = useState({
    email: "", phone: "", shippingName: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "Pakistan", paymentReference: "", notes: "",
  });

  useEffect(() => {
    fetch("/api/store").then((r) => r.json()).then(setSettings).catch(() => {});
    const saved = localStorage.getItem("mehraya_coupon");
    if (saved) { setCoupon(saved); setApplied(saved); fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: saved }) }).then((r) => r.json()).then((d) => d.valid && setDiscount(d.discount)).catch(() => {}); }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch("/api/addresses", { cache: "no-store" }).then((r) => r.json()).then((d) => {
      const list: Address[] = d.addresses ?? [];
      setAddresses(list);
      const def = list.find((a) => a.isDefault);
      if (def) fillAddress(def);
      if (user.email) setForm((f) => ({ ...f, email: f.email || user.email, shippingName: f.shippingName || `${user.firstName} ${user.lastName}`.trim(), phone: f.phone || user.phone }));
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  function fillAddress(a: Address) {
    setForm((f) => ({ ...f, shippingName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2, city: a.city, state: a.state, postalCode: a.postalCode, country: a.country }));
  }

  function update(key: keyof typeof form, value: string) { setForm((f) => ({ ...f, [key]: value })); }

  async function applyCoupon(e: React.SyntheticEvent) {
    e.preventDefault();
    const res = await fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: coupon }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setDiscount(0); setApplied(""); setError(data.error || "Invalid code"); }
    else { setDiscount(data.discount); setApplied(data.code); localStorage.setItem("mehraya_coupon", data.code); setError(""); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (lines.length === 0) { setError("Your bag is empty."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/orders/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, paymentMethod: payment, couponCode: applied }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Something went wrong. Please try again."); return; }
      localStorage.removeItem("mehraya_coupon");
      await refreshCart();
      setPlaced(data.order);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally { setBusy(false); }
  }

  const total = Math.max(0, subtotal - discount + shipping);

  if (authLoading) {
    return <div className="shell py-24 text-center text-sm text-muted">Loading checkout…</div>;
  }

  if (!user) {
    return (
      <div className="shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line"><LockKeyhole className="h-6 w-6 text-clay" strokeWidth={1.3} /></span>
        <p className="eyebrow mt-7">One quick step</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">Sign in to checkout.</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          To keep your orders and delivery details safe, you need an account before placing an order.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/login?next=/checkout" className="btn-primary">Sign in</Link>
          <Link href="/register" className="btn-outline">Create an account</Link>
        </div>
        <Link href="/cart" className="mt-8 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted hover:text-clay">Back to bag</Link>
      </div>
    );
  }

  if (placed) {
    return (
      <div className="shell flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <CheckCircle2 className="h-14 w-14 text-sage" strokeWidth={1.2} />
        <p className="eyebrow mt-7">Order received</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">Thank you.</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          Your order <strong className="text-ink dark:text-cream">{placed.orderNumber}</strong> is confirmed. We've sent the details to your email. Total: <strong className="text-ink dark:text-cream">{money(placed.total)}</strong>.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href={placed.trackUrl} className="btn-primary">Track your order</Link>
          <Link href="/shop" className="btn-outline">Continue shopping</Link>
        </div>
        <p className="mt-10 text-xs text-muted">Questions? Write to <span className="text-clay">hello@mehraya.pk</span></p>
      </div>
    );
  }

  const methods = [
    { value: "cod", label: "Cash on Delivery", icon: Banknote, enabled: settings?.codEnabled !== false, detail: "Pay in cash when your order arrives" },
    { value: "bank_transfer", label: "Bank Transfer", icon: Landmark, enabled: settings?.bankTransferEnabled !== false, detail: "Transfer to our account and share a reference" },
    { value: "card", label: "Credit / Debit Card", icon: CreditCard, enabled: settings?.cardEnabled === true, detail: settings?.cardEnabled ? "Pay securely online" : "Card gateway not enabled yet" },
    { value: "wallet", label: "JazzCash / Easypaisa", icon: Wallet, enabled: settings?.walletEnabled !== false, detail: "Pay from your mobile wallet" },
  ];

  return (
    <div className="shell py-12 lg:py-20">
      <Link href="/cart" className="mb-8 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted hover:text-clay"><ArrowLeft className="h-4 w-4" /> Back to bag</Link>
      <p className="eyebrow">Almost there</p>
      <h1 className="display mt-3 text-5xl sm:text-6xl">Checkout</h1>

      <form onSubmit={submit} className="mt-12 grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
        <div className="space-y-12">
          {/* Contact */}
          <section>
            <div className="mb-6 flex items-center gap-4"><span className="flex h-7 w-7 items-center justify-center bg-ink text-[10px] text-cream">1</span><h2 className="display text-2xl">Contact</h2></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Email address</label><input type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} className="field" placeholder="you@example.com" /></div>
              <div><label className="label">Phone number</label><input required value={form.phone} onChange={(e) => update("phone", e.target.value)} className="field" placeholder="+92 300 1234567" /></div>
            </div>
          </section>

          {/* Shipping */}
          <section>
            <div className="mb-6 flex items-center gap-4"><span className="flex h-7 w-7 items-center justify-center bg-ink text-[10px] text-cream">2</span><h2 className="display text-2xl">Delivery address</h2></div>
            {addresses.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {addresses.map((a) => (
                  <button type="button" key={a.id} onClick={() => fillAddress(a)} className="chip hover:border-clay hover:text-clay">{a.label} · {a.city}</button>
                ))}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label">Full name</label><input required value={form.shippingName} onChange={(e) => update("shippingName", e.target.value)} className="field" /></div>
              <div className="sm:col-span-2"><label className="label">Address line 1</label><input required value={form.line1} onChange={(e) => update("line1", e.target.value)} className="field" /></div>
              <div className="sm:col-span-2"><label className="label">Address line 2 (optional)</label><input value={form.line2} onChange={(e) => update("line2", e.target.value)} className="field" /></div>
              <div><label className="label">City</label><input required value={form.city} onChange={(e) => update("city", e.target.value)} className="field" /></div>
              <div><label className="label">State / Province</label><input value={form.state} onChange={(e) => update("state", e.target.value)} className="field" /></div>
              <div><label className="label">Postal code</label><input required value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} className="field" /></div>
              <div><label className="label">Country</label><select value={form.country} onChange={(e) => update("country", e.target.value)} className="field"><option>Pakistan</option><option>India</option><option>United Arab Emirates</option><option>United States</option><option>United Kingdom</option></select></div>
            </div>
          </section>

          {/* Payment */}
          <section>
            <div className="mb-6 flex items-center gap-4"><span className="flex h-7 w-7 items-center justify-center bg-ink text-[10px] text-cream">3</span><h2 className="display text-2xl">Payment method</h2></div>
            <div className="grid gap-3 sm:grid-cols-2">
              {methods.map(({ value, label, icon: Icon, enabled, detail }) => (
                <button
                  type="button"
                  key={value}
                  disabled={!enabled}
                  onClick={() => setPayment(value)}
                  className={cn(
                    "flex items-start gap-3 border p-4 text-left transition",
                    payment === value ? "border-clay bg-clay/5" : "border-line hover:border-ink",
                    !enabled && "cursor-not-allowed opacity-45"
                  )}
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-clay" strokeWidth={1.4} />
                  <span className="flex-1"><span className="block text-xs font-semibold">{label}</span><span className="mt-1 block text-[10px] leading-relaxed text-muted">{detail}</span></span>
                  <span className={cn("mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-4", payment === value ? "border-clay" : "border-line")} />
                </button>
              ))}
            </div>

            {payment === "bank_transfer" && (
              <div className="animate-fade-in mt-4 border border-line bg-[var(--bg-alt)] p-5">
                <p className="text-xs font-semibold">Bank transfer details</p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{settings?.bankTransferInstructions || "Transfer the total to our official account."}</p>
                <div className="mt-4"><label className="label">Transaction reference</label><input value={form.paymentReference} onChange={(e) => update("paymentReference", e.target.value)} className="field" placeholder="e.g. 6219-8840" required /></div>
              </div>
            )}
            {payment === "card" && (
              <div className="animate-fade-in mt-4 border border-gold/40 bg-gold/5 p-5 text-xs leading-relaxed text-muted">
                Card checkout is in test mode. A secure payment element will appear here once the live Stripe keys and webhook are configured. Your order is created with a pending payment until verified.
              </div>
            )}
            {payment === "wallet" && (
              <div className="animate-fade-in mt-4 border border-line bg-[var(--bg-alt)] p-5 text-xs leading-relaxed text-muted">
                You'll receive our JazzCash / Easypaisa details with your confirmation email. Your order stays pending until the transfer is verified.
              </div>
            )}
            {payment === "cod" && (
              <div className="animate-fade-in mt-4 flex items-start gap-3 border border-line bg-[var(--bg-alt)] p-5 text-xs leading-relaxed text-muted">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-clay" /> Keep the exact amount ready when the courier arrives. A small delivery confirmation fee may apply for remote areas.
              </div>
            )}
          </section>

          {/* Notes */}
          <section>
            <div className="mb-6 flex items-center gap-4"><span className="flex h-7 w-7 items-center justify-center bg-ink text-[10px] text-cream">4</span><h2 className="display text-2xl">Anything else?</h2></div>
            <textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} rows={3} placeholder="Delivery instructions or a note for the team…" className="field" />
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6">
            <h2 className="display text-2xl">Your order</h2>
            <div className="mt-5 space-y-4 border-y border-line py-5">
              {lines.map((line) => (
                <div key={line.id} className="flex gap-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={line.product.image ?? "/images/placeholder-model.svg"} alt="" className="h-full w-full object-cover" />
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[9px] text-cream">{line.quantity}</span>
                  </div>
                  <div className="flex-1"><p className="truncate text-xs font-medium">{line.product.name}</p><p className="mt-0.5 text-[10px] text-muted">{line.variant ? `Size ${line.variant.size}` : "One size"}</p></div>
                  <span className="text-xs font-semibold">{money(line.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center border border-line">
              <Tag className="ml-3 h-4 w-4 text-muted" />
              <input value={coupon} onChange={(e) => setCoupon(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCoupon(e); } }} placeholder="Promo code" className="w-full bg-transparent px-3 py-3 text-xs outline-none" />
              <button type="button" onClick={applyCoupon} className="px-4 text-[10px] font-bold uppercase tracking-wider text-clay">Apply</button>
            </div>
            {applied && <p className="mt-2 text-[10px] text-sage">{applied} applied</p>}

            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{shipping === 0 ? "Complimentary" : money(shipping)}</span></div>
              {discount > 0 && <div className="flex justify-between text-sage"><span>Discount</span><span>-{money(discount)}</span></div>}
              <div className="divider my-3" />
              <div className="flex justify-between text-base font-semibold"><span>Total</span><span className="display text-2xl">{money(total)}</span></div>
            </div>

            {error && <p className="mt-4 border border-clay/30 bg-clay/5 p-3 text-xs text-clay">{error}</p>}

            <button type="submit" disabled={busy || lines.length === 0} className="btn-primary mt-6 w-full">
              {busy ? "Placing order…" : <>Place order <LockKeyhole className="h-3.5 w-3.5" /></>}
            </button>
            <p className="mt-3 text-center text-[10px] leading-relaxed text-muted">By placing this order you agree to our Terms and Returns Policy.</p>
            {settings?.returnsPolicy && <p className="mt-4 border-t border-line pt-4 text-[10px] leading-relaxed text-muted">{settings.returnsPolicy}</p>}
          </div>
        </aside>
      </form>
    </div>
  );
}
