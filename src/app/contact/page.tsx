"use client";

import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // No mail provider is configured in this build; show a clear local confirmation.
    setSent(true);
  }

  return (
    <>
      <PageHero eyebrow="Get in touch" title="We're" italic="here." description="Questions about sizing, an order, or a piece you love? Write to us and we'll get back to you within one working day." />
      <div className="shell grid gap-14 py-16 lg:grid-cols-[1fr_320px] lg:py-24">
        {sent ? (
          <div className="card flex min-h-[380px] flex-col items-center justify-center p-10 text-center">
            <CheckCircle2 className="h-12 w-12 text-sage" strokeWidth={1.2} />
            <h2 className="display mt-6 text-3xl">Message received</h2>
            <p className="mt-3 max-w-sm text-sm text-muted">Thanks for writing. Our team will reply to your email shortly.</p>
            <button onClick={() => { setSent(false); setForm({ name: "", email: "", subject: "", message: "" }); }} className="btn-outline mt-7">Send another</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div><label className="label">Your name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" /></div>
              <div><label className="label">Email address</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field" /></div>
            </div>
            <div><label className="label">Subject</label><input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="field" /></div>
            <div><label className="label">Message</label><textarea required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="field" /></div>
            <button className="btn-primary">Send message</button>
          </form>
        )}
        <aside className="space-y-8">
          <div><Mail className="h-5 w-5 text-clay" strokeWidth={1.4} /><p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Email</p><p className="mt-1 text-sm text-muted">hello@mehraya.pk</p></div>
          <div><Phone className="h-5 w-5 text-clay" strokeWidth={1.4} /><p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Phone / WhatsApp</p><p className="mt-1 text-sm text-muted">+92 300 1234567<br /><span className="text-xs">Mon–Sat, 10am–7pm PKT</span></p></div>
          <div><MapPin className="h-5 w-5 text-clay" strokeWidth={1.4} /><p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Studio</p><p className="mt-1 text-sm text-muted">Gulberg III, Lahore<br />Punjab, Pakistan</p></div>
        </aside>
      </div>
    </>
  );
}
