import MarqueeForm from "@/components/admin/marquee-form";
import { requireAdmin } from "@/lib/auth";
import { getMarqueeLines } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const marqueeLines = await getMarqueeLines();

  return (
    <>
      <h1 className="text-2xl font-extrabold sm:text-3xl">Settings</h1>
      <p className="mt-1 text-muted">
        Store-wide options you can change without touching code.
      </p>

      <section className="mt-6 max-w-2xl rounded-2xl border border-line bg-card p-4 sm:mt-8 sm:rounded-3xl sm:p-6">
        <h2 className="text-lg font-bold">Home page scrolling headline</h2>
        <p className="mb-5 mt-1 text-sm text-muted">
          These lines scroll across the dark strip on the home page, under the
          main banner. Edit a line, add a new one, or remove one, then save —
          the home page updates right away.
        </p>
        <MarqueeForm initialLines={marqueeLines} />
      </section>
    </>
  );
}
