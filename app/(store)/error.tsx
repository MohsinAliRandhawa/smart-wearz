"use client";

export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-5 sm:py-24 text-center">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Something went wrong</h1>
      <p className="mt-3 text-muted">
        The store hit a problem loading this page. Please try again in a moment.
      </p>
      <button type="button" className="btn btn-ac mt-6" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
