"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="display mt-4 text-5xl">A stitch came loose.</h1>
      <p className="mt-3 max-w-sm text-sm text-muted">We hit an unexpected error. Try again, or head back to the store.</p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn-primary">Try again</button>
        <a href="/" className="btn-outline">Go home</a>
      </div>
    </div>
  );
}
