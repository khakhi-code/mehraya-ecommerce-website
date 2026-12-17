"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useStore } from "@/components/providers/store-provider";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const { refreshCart } = useStore();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not create account"); return; }
      await refresh(); await refreshCart(); router.push("/account");
    } finally { setBusy(false); }
  }

  return (
    <AuthShell title="Join the house" subtitle="An account keeps your favourites, orders and addresses in one place." footer={<>Already a member? <Link href="/login" className="font-semibold text-clay hover:underline">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-5">
        {error && <p className="border border-clay/30 bg-clay/5 p-3 text-xs text-clay">{error}</p>}
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label">First name</label><input required value={form.firstName} onChange={(e) => set("firstName", e.target.value)} className="field" /></div>
          <div><label className="label">Last name</label><input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} className="field" /></div>
        </div>
        <div><label className="label">Email address</label><input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className="field" /></div>
        <div><label className="label">Phone (optional)</label><input value={form.phone} onChange={(e) => set("phone", e.target.value)} className="field" /></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label">Password</label><input type="password" required minLength={8} value={form.password} onChange={(e) => set("password", e.target.value)} className="field" /></div>
          <div><label className="label">Confirm password</label><input type="password" required value={form.confirm} onChange={(e) => set("confirm", e.target.value)} className="field" /></div>
        </div>
        <button disabled={busy} className="btn-primary w-full">{busy ? "Creating account…" : <>Create account <ArrowRight className="h-4 w-4" /></>}</button>
        <p className="text-center text-[10px] leading-relaxed text-muted">By joining, you agree to our Terms and Privacy Policy.</p>
      </form>
    </AuthShell>
  );
}
