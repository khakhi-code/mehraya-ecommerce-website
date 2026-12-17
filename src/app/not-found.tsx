import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="display text-[8rem] leading-none text-clay">404</p>
      <h1 className="display mt-4 text-4xl">This page wandered off.</h1>
      <p className="mt-3 max-w-sm text-sm text-muted">The piece you're looking for may have moved. Let's get you back to something good.</p>
      <div className="mt-8 flex gap-3"><Link href="/" className="btn-primary">Go home</Link><Link href="/shop" className="btn-outline">Shop the collection</Link></div>
    </div>
  );
}
