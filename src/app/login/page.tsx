"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useStore } from "@/components/providers/store-provider";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const { refresh } = useAuth();
  const { refreshCart } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not sign in"); return; }
      await refresh(); await refreshCart();
      router.push(sp.get("next") || "/account");
    } finally { setBusy(false); }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to see your orders, saved pieces and a faster checkout." footer={<>New here? <Link href="/register" className="font-semibold text-clay hover:underline">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-5">
        {error && <p className="border border-clay/30 bg-clay/5 p-3 text-xs text-clay">{error}</p>}
        <div><label className="label">Email address</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="you@example.com" /></div>
        <div>
          <div className="flex items-center justify-between"><label className="label">Password</label><Link href="/forgot-password" className="mb-2 text-[10px] text-clay hover:underline">Forgot password?</Link></div>
          <div className="relative"><input type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="field pr-12" placeholder="••••••••" /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Toggle password">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
        </div>
        <button disabled={busy} className="btn-primary w-full">{busy ? "Signing in…" : <>Sign in <ArrowRight className="h-4 w-4" /></>}</button>
        <p className="text-center text-[10px] text-muted">Demo: ayesha@example.com / Password123!</p>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="p-20 text-center text-sm text-muted">Loading…</div>}><LoginForm /></Suspense>;
}
