"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthShell } from "@/components/auth/auth-shell";

function ResetForm() {
  const sp = useSearchParams();
  const router = useRouter();
  const token = sp.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not reset password"); return; }
      router.push("/login?reset=1");
    } finally { setBusy(false); }
  }

  return (
    <AuthShell title="New password" subtitle="Choose something strong and memorable." footer={<Link href="/login" className="font-semibold text-clay hover:underline">Back to sign in</Link>}>
      {!token ? <p className="border border-clay/30 bg-clay/5 p-4 text-xs text-clay">This reset link is missing its token. Please request a fresh one.</p> : (
        <form onSubmit={submit} className="space-y-5">
          {error && <p className="border border-clay/30 bg-clay/5 p-3 text-xs text-clay">{error}</p>}
          <div><label className="label">New password</label><input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="field" /></div>
          <div><label className="label">Confirm new password</label><input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field" /></div>
          <button disabled={busy} className="btn-primary w-full">{busy ? "Updating…" : "Set new password"}</button>
        </form>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="p-20 text-center text-sm text-muted">Loading…</div>}><ResetForm /></Suspense>;
}
