import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Admin Login" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/madminh");
  return (
    <section className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10 sm:px-5 sm:py-16">
      <div className="rounded-3xl border border-line bg-card p-5 sm:rounded-[28px] sm:p-8 shadow-[0_30px_70px_rgb(20_20_26/.08)]">
        <span className="grid h-11 w-11 place-items-center rounded-xl sm:h-14 sm:w-14 sm:rounded-2xl bg-sel text-accent">
          <ShieldCheck size={28} className="h-[22px] w-[22px] sm:h-7 sm:w-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold sm:mt-5 sm:text-3xl">Admin login</h1>
        <p className="mt-2 text-muted">
          Store owner only. Manage products, stock and orders from here.
        </p>
        <LoginForm />
      </div>
      <Link href="/" className="mt-6 text-center font-semibold text-accent hover:underline">
        ← Back to store
      </Link>
    </section>
  );
}
