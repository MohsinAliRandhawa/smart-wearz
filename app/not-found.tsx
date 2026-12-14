import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-5 sm:py-24 text-center">
      <p className="font-display text-5xl font-extrabold sm:text-6xl text-accent">404</p>
      <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">This page wandered off</h1>
      <p className="mt-3 text-muted">The hoodie you are looking for is not here.</p>
      <Link href="/shop" className="btn btn-ac mt-6">Back to the shop</Link>
    </div>
  );
}
