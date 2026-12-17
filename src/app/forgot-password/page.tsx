"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const res = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setSent(true); setDevLink(data.devLink || ""); }
    } finally { setBusy(false); }
  }

  return (
    <AuthShell title="Reset password" subtitle="Enter your email and we'll send you a link to choose a new password." footer={<Link href="/login" className="font-semibold text-clay hover:underline">Back to sign in</Link>}>
      {sent ? (
        <div className="border border-line bg-[var(--bg-alt)] p-6 text-center">
          <MailCheck className="mx-auto h-8 w-8 text-sage" strokeWidth={1.3} />
          <p className="mt-4 text-sm font-medium">Check your inbox</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">If an account exists for that email, a reset link is on its way.</p>
          {devLink && <Link href={devLink} className="btn-outline mt-5 !py-2.5 text-[10px]">Open reset link (dev mode)</Link>}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div><label className="label">Email address</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" /></div>
          <button disabled={busy} className="btn-primary w-full">{busy ? "Sending…" : <>Send reset link <ArrowRight className="h-4 w-4" /></>}</button>
        </form>
      )}
    </AuthShell>
  );
}
