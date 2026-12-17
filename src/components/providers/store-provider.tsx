"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  id: string;
  quantity: number;
  price: number;
  subtotal: number;
  product: { id: string; name: string; slug: string; price: number; image: string | null; shortDescription: string };
  variant: { id: string; size: string; color: string; stock: number } | null;
};

export type Toast = { id: number; message: string; type: "success" | "error" | "info" };

type StoreContextValue = {
  currency: "USD" | "PKR";
  setCurrency: (c: "USD" | "PKR") => void;
  rate: number;
  money: (amount: number) => string;
  theme: "light" | "dark";
  toggleTheme: () => void;
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartLoading: boolean;
  addToCart: (productId: string, variantId?: string | null, quantity?: number) => Promise<void>;
  updateLine: (id: string, quantity: number) => Promise<void>;
  removeLine: (id: string) => Promise<void>;
  refreshCart: () => Promise<void>;
  wishlist: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  toasts: Toast[];
  toast: (message: string, type?: Toast["type"]) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<"USD" | "PKR">("USD");
  const [rate, setRate] = useState(278);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [lines, setLines] = useState<CartLine[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3600);
  }, []);

  const money = useCallback(
    (amount: number) => {
      const value = currency === "PKR" ? amount * rate : amount;
      try {
        return new Intl.NumberFormat(currency === "PKR" ? "ur-PK" : "en-US", {
          style: "currency",
          currency,
          maximumFractionDigits: currency === "PKR" ? 0 : 2,
        }).format(value);
      } catch {
        return `${currency} ${value.toFixed(2)}`;
      }
    },
    [currency, rate]
  );

  const setCurrency = useCallback((c: "USD" | "PKR") => {
    setCurrencyState(c);
    localStorage.setItem("mehraya_currency", c);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("mehraya_theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      setCartLoading(true);
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setLines(data.items ?? []);
      setSubtotal(data.subtotal ?? 0);
      setShipping(data.shipping ?? 0);
    } catch {
      // Offline / transient failures keep the previous cart visible.
    } finally {
      setCartLoading(false);
    }
  }, []);

  const addToCart = useCallback(
    async (productId: string, variantId?: string | null, quantity = 1) => {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, variantId: variantId ?? null, quantity }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(data.error || "Could not add to bag", "error");
        return;
      }
      await refreshCart();
      toast("Added to your bag");
      setCartOpen(true);
    },
    [refreshCart, toast]
  );

  const updateLine = useCallback(
    async (id: string, quantity: number) => {
      const res = await fetch(`/api/cart/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) toast(data.error || "Could not update bag", "error");
      await refreshCart();
    },
    [refreshCart, toast]
  );

  const removeLine = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/cart/${id}`, { method: "DELETE" });
      if (!res.ok) toast("Could not remove item", "error");
      await refreshCart();
      toast("Removed from bag", "info");
    },
    [refreshCart, toast]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const wasSaved = wishlist.includes(productId);
      setWishlist((prev) => (wasSaved ? prev.filter((id) => id !== productId) : [...prev, productId]));
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (!res.ok) {
        setWishlist((prev) => (wasSaved ? [...prev, productId] : prev.filter((id) => id !== productId)));
        toast("Please sign in to save favourites", "error");
      } else {
        toast(wasSaved ? "Removed from favourites" : "Saved to favourites");
      }
    },
    [wishlist, toast]
  );

  useEffect(() => {
    const storedTheme = localStorage.getItem("mehraya_theme") as "light" | "dark" | null;
    const next = storedTheme ?? "light";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    const storedCurrency = localStorage.getItem("mehraya_currency") as "USD" | "PKR" | null;
    if (storedCurrency) setCurrencyState(storedCurrency);
    refreshCart();
    fetch("/api/wishlist", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setWishlist(d.ids ?? []))
      .catch(() => {});
    fetch("/api/store", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setRate(d.pkrRate ?? 278))
      .catch(() => {});
  }, [refreshCart]);

  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  const value = useMemo<StoreContextValue>(
    () => ({
      currency,
      setCurrency,
      rate,
      money,
      theme,
      toggleTheme,
      lines,
      itemCount,
      subtotal,
      shipping,
      cartOpen,
      setCartOpen,
      cartLoading,
      addToCart,
      updateLine,
      removeLine,
      refreshCart,
      wishlist,
      toggleWishlist,
      toasts,
      toast,
    }),
    [currency, setCurrency, rate, money, theme, toggleTheme, lines, itemCount, subtotal, shipping, cartOpen, cartLoading, addToCart, updateLine, removeLine, refreshCart, wishlist, toggleWishlist, toasts, toast]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
