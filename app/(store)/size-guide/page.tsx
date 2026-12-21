import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Size Guide",
  description: "Smart Wearz hoodie size chart in inches — chest, length and sleeve for S to XXL.",
  alternates: { canonical: "/size-guide" },
};

const ROWS = [
  ["S", "38–40", "26", "24.5"],
  ["M", "40–42", "27", "25"],
  ["L", "42–44", "28", "25.5"],
  ["XL", "44–46", "29", "26"],
  ["XXL", "46–48", "30", "26.5"],
];

export default function SizeGuidePage() {
  return (
    <section className="mx-auto max-w-[900px] px-4 py-10 sm:px-5 sm:py-16">
      <h1 className="text-[28px] sm:text-[clamp(32px,4.5vw,48px)] font-extrabold">Size guide</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-lg">
        Measure around the fullest part of your chest, keeping the tape level. Between
        sizes? Size up for a relaxed fit — our oversized styles already run roomy.
      </p>

      <div className="mt-8 overflow-x-auto rounded-2xl sm:mt-10 sm:rounded-3xl border border-line bg-card">
        <table className="w-full min-w-[480px] text-sm sm:text-base border-collapse text-left">
          <caption className="sr-only">Hoodie measurements in inches by size</caption>
          <thead>
            <tr className="border-b border-line text-sm uppercase tracking-wide text-muted">
              <th className="px-4 py-3 sm:px-6 sm:py-4">Size</th>
              <th className="px-4 py-3 sm:px-6 sm:py-4">Chest (in)</th>
              <th className="px-4 py-3 sm:px-6 sm:py-4">Length (in)</th>
              <th className="px-4 py-3 sm:px-6 sm:py-4">Sleeve (in)</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([size, chest, length, sleeve]) => (
              <tr key={size} className="border-b border-line last:border-0">
                <th className="font-display px-4 py-3 sm:px-6 sm:py-4 font-bold">{size}</th>
                <td className="px-4 py-3 sm:px-6 sm:py-4">{chest}</td>
                <td className="px-4 py-3 sm:px-6 sm:py-4">{length}</td>
                <td className="px-4 py-3 sm:px-6 sm:py-4">{sleeve}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-3 sm:mt-8 sm:gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-6">
          <h2 className="font-bold">Regular fit</h2>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Pullover, zip-up and essential styles follow the chart above. Pick your
            usual t-shirt size.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4 sm:rounded-3xl sm:p-6">
          <h2 className="font-bold">Oversized fit</h2>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Oversized styles have dropped shoulders and a roomier body. Size down if
            you prefer a regular look.
          </p>
        </div>
      </div>

      <p className="mt-6 text-[15px] text-muted sm:mt-8 sm:text-base">
        Still unsure? <Link href="/contact" className="font-semibold text-accent hover:underline">Ask us on WhatsApp</Link>{" "}
        — and remember, size exchange is free within 7 days.
      </p>
    </section>
  );
}
