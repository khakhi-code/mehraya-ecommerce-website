"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Boxes, LayoutGrid, LogOut, Menu, Package, RotateCcw, Settings, Star, Tag, Users, X } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: LayoutGrid },
  { href: "/admin/orders", label: "Orders", icon: Boxes },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/returns", label: "Returns", icon: RotateCcw },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !user.isAdmin)) router.push(user ? "/" : "/login?next=/admin");
  }, [loading, user, router]);

  if (loading || !user?.isAdmin) return <div className="shell py-24 text-center text-sm text-muted">Checking access…</div>;

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--bg-alt)]">
      <div className="flex items-center justify-between border-b border-line bg-[var(--bg)] px-5 py-4 lg:hidden">
        <span className="display text-xl">Admin <span className="text-clay">Panel</span></span>
        <button onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      <div className="flex">
        <aside className={cn("fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto border-r border-line bg-[var(--bg)] p-6 pt-24 transition-transform lg:sticky lg:top-[72px] lg:z-0 lg:h-[calc(100vh-72px)] lg:shrink-0 lg:translate-x-0 lg:pt-8", open ? "translate-x-0" : "-translate-x-full")}>
          <p className="display mb-8 hidden text-2xl lg:block">Admin <span className="text-clay">Panel</span></p>
          <nav className="space-y-1">
            {LINKS.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={cn("flex items-center gap-3 rounded-sm px-3 py-2.5 text-xs font-semibold transition", pathname === href ? "bg-ink text-cream dark:bg-cream dark:text-ink" : "text-muted hover:bg-[var(--bg-alt)] hover:text-clay")}>
                <Icon className="h-4 w-4" /> {label}
              </Link>
            ))}
          </nav>
          <div className="mt-10 space-y-2 border-t border-line pt-6">
            <Link href="/" className="flex items-center gap-3 px-3 py-2 text-xs text-muted hover:text-clay"><Users className="h-4 w-4" /> View store</Link>
            <button onClick={logout} className="flex w-full items-center gap-3 px-3 py-2 text-xs text-muted hover:text-clay"><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
