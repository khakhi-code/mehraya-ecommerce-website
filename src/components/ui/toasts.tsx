"use client";

import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

export function Toasts() {
  const { toasts } = useStore();
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex w-[calc(100%-3rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-in flex items-center gap-3 border border-line bg-[var(--card)] px-4 py-3.5 text-sm shadow-lift"
        >
          {t.type === "success" && <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" />}
          {t.type === "error" && <XCircle className="h-4 w-4 shrink-0 text-clay" />}
          {t.type === "info" && <Info className="h-4 w-4 shrink-0 text-gold" />}
          <span className="flex-1">{t.message}</span>
        </div>
      ))}
    </div>
  );
}
