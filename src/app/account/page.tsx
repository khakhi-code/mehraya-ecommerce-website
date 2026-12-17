"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, MapPin, Package, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useStore } from "@/components/providers/store-provider";
import { cn } from "@/lib/utils";

type Address = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string; city: string; state: string; postalCode: string; country: string; isDefault: boolean };

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, refresh, logout } = useAuth();
  const { toast } = useStore();
  const [tab, setTab] = useState("profile");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [profile, setProfile] = useState({ firstName: "", lastName: "", phone: "", city: "", country: "" });
  const [password, setPassword] = useState({ current: "", next: "" });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({ label: "Home", fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "Pakistan", isDefault: true });

  useEffect(() => {
    if (!loading && !user) router.push("/login?next=/account");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    setProfile({ firstName: user.firstName, lastName: user.lastName, phone: user.phone, city: user.city, country: user.country });
    setAddressForm((f) => ({ ...f, fullName: `${user.firstName} ${user.lastName}`.trim(), phone: user.phone }));
    fetch("/api/addresses", { cache: "no-store" }).then((r) => r.json()).then((d) => setAddresses(d.addresses ?? [])).catch(() => {});
  }, [user]);

  if (loading || !user) return <div className="shell py-24 text-center text-sm text-muted">Loading your account…</div>;

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...profile, addressLine1: "" }) });
    toast(res.ok ? "Profile updated" : "Could not update profile", res.ok ? "success" : "error");
    if (res.ok) await refresh();
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current: password.current, next: password.next }) });
    const d = await res.json().catch(() => ({}));
    toast(res.ok ? "Password updated" : d.error || "Could not update password", res.ok ? "success" : "error");
    if (res.ok) setPassword({ current: "", next: "" });
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/addresses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(addressForm) });
    const d = await res.json().catch(() => ({}));
    toast(res.ok ? "Address saved" : d.error || "Could not save address", res.ok ? "success" : "error");
    if (res.ok) {
      setShowAddressForm(false);
      const data = await fetch("/api/addresses", { cache: "no-store" }).then((r) => r.json());
      setAddresses(data.addresses ?? []);
    }
  }

  async function deleteAddress(id: string) {
    await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    const data = await fetch("/api/addresses", { cache: "no-store" }).then((r) => r.json());
    setAddresses(data.addresses ?? []);
    toast("Address removed", "info");
  }

  const tabs = [
    { key: "profile", label: "Profile", icon: UserRound },
    { key: "addresses", label: "Addresses", icon: MapPin },
    { key: "orders", label: "Orders", icon: Package },
    { key: "security", label: "Security", icon: ShieldCheck },
  ];

  return (
    <div className="shell py-12 lg:py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Your space</p>
          <h1 className="display mt-3 text-5xl sm:text-6xl">Hello, <em className="text-clay">{user.firstName || "friend"}</em></h1>
          <p className="mt-3 text-sm text-muted">{user.email}</p>
        </div>
        <button onClick={logout} className="btn-outline !px-5 !py-3"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>

      <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-16">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)} className={cn("flex shrink-0 items-center gap-3 border px-4 py-3 text-xs font-semibold transition lg:border-0 lg:border-l-2 lg:px-4", tab === key ? "border-ink bg-ink text-cream dark:border-clay dark:bg-transparent dark:text-clay" : "border-line text-muted hover:text-clay")}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>

        <div className="min-h-[400px]">
          {tab === "profile" && (
            <form onSubmit={saveProfile} className="max-w-xl space-y-5">
              <h2 className="display text-3xl">Personal details</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label className="label">First name</label><input value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} className="field" /></div>
                <div><label className="label">Last name</label><input value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} className="field" /></div>
              </div>
              <div><label className="label">Email</label><input value={user.email} disabled className="field opacity-60" /></div>
              <div><label className="label">Phone</label><input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="field" /></div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label className="label">City</label><input value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="field" /></div>
                <div><label className="label">Country</label><input value={profile.country} onChange={(e) => setProfile({ ...profile, country: e.target.value })} className="field" /></div>
              </div>
              <button className="btn-primary">Save changes</button>
            </form>
          )}

          {tab === "addresses" && (
            <div className="max-w-2xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="display text-3xl">Saved addresses</h2>
                <button onClick={() => setShowAddressForm(!showAddressForm)} className="btn-outline !px-5 !py-2.5">Add new</button>
              </div>
              {showAddressForm && (
                <form onSubmit={addAddress} className="card mb-6 space-y-4 p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div><label className="label">Label</label><input value={addressForm.label} onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })} className="field" /></div>
                    <div><label className="label">Full name</label><input required value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} className="field" /></div>
                  </div>
                  <div><label className="label">Phone</label><input required value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} className="field" /></div>
                  <div><label className="label">Address</label><input required value={addressForm.line1} onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })} className="field" /></div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div><label className="label">City</label><input required value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} className="field" /></div>
                    <div><label className="label">State</label><input value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} className="field" /></div>
                    <div><label className="label">Postal code</label><input required value={addressForm.postalCode} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })} className="field" /></div>
                  </div>
                  <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} className="accent-clay" /> Set as default</label>
                  <button className="btn-primary">Save address</button>
                </form>
              )}
              {addresses.length ? <div className="space-y-3">
                {addresses.map((a) => (
                  <div key={a.id} className="card flex items-start justify-between gap-4 p-5">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold">{a.label} {a.isDefault && <span className="chip !py-0.5 text-[8px] text-clay">Default</span>}</p>
                      <p className="mt-2 text-xs leading-relaxed text-muted">{a.fullName} · {a.phone}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city} {a.state} {a.postalCode}, {a.country}</p>
                    </div>
                    <button onClick={() => deleteAddress(a.id)} className="text-[10px] uppercase tracking-wider text-muted hover:text-clay">Remove</button>
                  </div>
                ))}
              </div> : <p className="border border-line p-8 text-center text-sm text-muted">No saved addresses yet.</p>}
            </div>
          )}

          {tab === "orders" && (
            <div>
              <h2 className="display text-3xl">Recent orders</h2>
              <p className="mt-3 text-sm text-muted">Your complete order history lives in the orders section.</p>
              <Link href="/orders" className="btn-primary mt-6">View all orders</Link>
            </div>
          )}

          {tab === "security" && (
            <form onSubmit={savePassword} className="max-w-md space-y-5">
              <h2 className="display text-3xl">Change password</h2>
              <div><label className="label">Current password</label><input type="password" required value={password.current} onChange={(e) => setPassword({ ...password, current: e.target.value })} className="field" /></div>
              <div><label className="label">New password</label><input type="password" required minLength={8} value={password.next} onChange={(e) => setPassword({ ...password, next: e.target.value })} className="field" /></div>
              <button className="btn-primary">Update password</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
