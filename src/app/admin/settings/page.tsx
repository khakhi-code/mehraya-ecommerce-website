"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

type Settings = {
  standardShippingFee: number; freeShippingThreshold: number | null; deliveryMinDays: number; deliveryMaxDays: number;
  returnsWindowDays: number; returnsPolicy: string; codEnabled: boolean; cardEnabled: boolean;
  bankTransferEnabled: boolean; walletEnabled: boolean; bankTransferInstructions: string; currencyCode: string; pkrRate: number;
};

export default function AdminSettingsPage() {
  const { toast } = useStore();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch("/api/admin/settings", { cache: "no-store" }).then((r) => r.json()).then((d) => setSettings(d.settings)).catch(() => {}); }, []);
  if (!settings) return <p className="py-20 text-center text-sm text-muted">Loading settings…</p>;

  const set = (k: keyof Settings, v: string | number | boolean | null) => setSettings({ ...settings, [k]: v });

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const res = await fetch("/api/admin/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
    const d = await res.json().catch(() => ({}));
    toast(res.ok ? "Settings saved" : d.error || "Could not save", res.ok ? "success" : "error");
    if (res.ok) setSettings(d.settings);
    setBusy(false);
  }

  return (
    <div>
      <div className="mb-8"><p className="eyebrow">Configuration</p><h1 className="display mt-2 text-4xl sm:text-5xl">Store settings</h1></div>
      <form onSubmit={save} className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-5 p-6">
          <h2 className="display text-2xl">Shipping & delivery</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Standard shipping ($)</label><input type="number" step="0.01" value={settings.standardShippingFee} onChange={(e) => set("standardShippingFee", Number(e.target.value))} className="field" /></div>
            <div><label className="label">Free shipping over ($)</label><input type="number" step="0.01" value={settings.freeShippingThreshold ?? ""} onChange={(e) => set("freeShippingThreshold", e.target.value === "" ? null : Number(e.target.value))} className="field" /></div>
            <div><label className="label">Min delivery days</label><input type="number" value={settings.deliveryMinDays} onChange={(e) => set("deliveryMinDays", Number(e.target.value))} className="field" /></div>
            <div><label className="label">Max delivery days</label><input type="number" value={settings.deliveryMaxDays} onChange={(e) => set("deliveryMaxDays", Number(e.target.value))} className="field" /></div>
          </div>
          <h2 className="display pt-3 text-2xl">Returns</h2>
          <div><label className="label">Return window (days)</label><input type="number" value={settings.returnsWindowDays} onChange={(e) => set("returnsWindowDays", Number(e.target.value))} className="field" /></div>
          <div><label className="label">Returns policy</label><textarea rows={4} value={settings.returnsPolicy} onChange={(e) => set("returnsPolicy", e.target.value)} className="field" /></div>
        </div>

        <div className="card space-y-5 p-6">
          <h2 className="display text-2xl">Payments & currency</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Currency</label><select value={settings.currencyCode} onChange={(e) => set("currencyCode", e.target.value)} className="field"><option value="USD">USD</option><option value="PKR">PKR</option></select></div>
            <div><label className="label">PKR rate</label><input type="number" step="0.01" value={settings.pkrRate} onChange={(e) => set("pkrRate", Number(e.target.value))} className="field" /></div>
          </div>
          <div className="space-y-3 border-y border-line py-5">
            {[
              ["codEnabled", "Cash on Delivery"], ["cardEnabled", "Credit / Debit Card"],
              ["bankTransferEnabled", "Bank Transfer"], ["walletEnabled", "JazzCash / Easypaisa"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between text-xs"><span>{label}</span><input type="checkbox" checked={Boolean(settings[key as keyof Settings])} onChange={(e) => set(key as keyof Settings, e.target.checked)} className="h-4 w-4 accent-clay" /></label>
            ))}
          </div>
          <div><label className="label">Bank transfer instructions</label><textarea rows={4} value={settings.bankTransferInstructions} onChange={(e) => set("bankTransferInstructions", e.target.value)} className="field" /></div>
          <button disabled={busy} className="btn-primary w-full"><Save className="h-4 w-4" /> {busy ? "Saving…" : "Save settings"}</button>
          <p className="text-[10px] leading-relaxed text-muted">Card payments require a live gateway key and webhook before they can be enabled safely.</p>
        </div>
      </form>
    </div>
  );
}
