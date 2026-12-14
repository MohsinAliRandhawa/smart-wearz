export default function Loading() {
  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-5 sm:py-16" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-48 sm:h-10 sm:w-64 animate-pulse rounded-2xl bg-line" />
      <div className="mt-6 grid grid-cols-2 sm:mt-8 gap-3 sm:gap-5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-line bg-card p-2.5 sm:rounded-3xl sm:p-4">
            <div className="aspect-square animate-pulse rounded-xl sm:rounded-[18px] bg-line" />
            <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-line" />
            <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-line" />
          </div>
        ))}
      </div>
    </div>
  );
}
